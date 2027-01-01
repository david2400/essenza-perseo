import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { idDe, listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type { IDetalleNomina, IExcluidoPrenomina, IFiltroPrenomina, IPrenominaFila, IResultadoPrenomina } from "./types";

/**
 * Prenómina contra perseo_java (Prenomina_controller.php):
 * - Lista: `/api/payroll/runs/entries` (lo generado o lo asentado del periodo, por empleado).
 * - Detalle: `/api/payroll/runs/entries/lines` (líneas por concepto).
 * - Generar: `POST /api/payroll/runs`; asentar: `/runs/post`; desasentar: `/runs/unpost`.
 */
const n = (v: unknown) => Number(v ?? 0);

const MOTIVO: Record<string, string> = {
  EXPIRED_CONTRACT: "Contrato vencido.",
  NO_PREVIOUS_PAYROLL: "No tiene nómina anterior.",
};

const periodo = (f: IFiltroPrenomina) => ({ year: f.anio, month: f.mes, period: f.quincena });
const origen = (f: IFiltroPrenomina) => (f.origen === "asentada" ? "POSTED" : "DRAFT");

/** Id del catálogo a partir del nombre elegido; falla si ya no existe, para no consultar ni generar de más. */
async function idFiltro(ruta: string, nombre: string, etiqueta: string): Promise<number | undefined> {
  if (!nombre) return undefined;
  const id = await idDe(ruta, nombre);
  if (id === null) throw new ServerApiError({ message: `${etiqueta} "${nombre}" ya no está en el catálogo. Recargue la página.`, status: 409 });
  return id;
}

async function filtros(f: IFiltroPrenomina) {
  const [unidad, area, cargo, frecuencia] = await Promise.all([
    idFiltro("/catalogs/business-units", f.unidad, "La unidad"),
    idFiltro("/catalogs/areas", f.area, "El área"),
    idFiltro("/catalogs/job-positions", f.cargo, "El cargo"),
    idFiltro("/catalogs/payment-frequencies", f.frecuencia, "La frecuencia"),
  ]);
  return { unidad, area, cargo, frecuencia };
}

export const prenominaPerseo = {
  async frecuencias(): Promise<string[]> {
    return (await listaCruda("/catalogs/payment-frequencies")).filter((x) => x.active !== false).map((x) => txt(x.name));
  },
  async filas(f: IFiltroPrenomina): Promise<IPrenominaFila[]> {
    const x = await filtros(f);
    const [filas, ident] = await Promise.all([
      perseoFetch.get<Dto[]>("/payroll/runs/entries", {
        params: { ...periodo(f), status: origen(f), employeeId: f.empleadoId ?? undefined, businessUnitId: x.unidad, areaId: x.area, jobPositionId: x.cargo, paymentFrequencyId: x.frecuencia },
      }),
      identidadEmpleados(),
    ]);
    return filas.map((r) => ({
      empleadoId: r.employee_id as number,
      contratoId: n(r.contract_id),
      cedula: txt(r.document_number),
      nombre: ident.get(r.employee_id as number)?.nombre ?? "",
      cargo: txt(r.job_position),
      area: txt(r.area),
      tipoContrato: txt(r.contract_type),
      salario: n(r.salary),
      devengado: n(r.earned_amount),
      deducido: n(r.deducted_amount),
      neto: n(r.net_amount),
      novedades: n(r.novelty_count),
    }));
  },
  async detalle(f: IFiltroPrenomina, empleadoId: number, contratoId: number): Promise<IDetalleNomina[]> {
    const lineas = await perseoFetch.get<Dto[]>("/payroll/runs/entries/lines", {
      params: { ...periodo(f), status: origen(f), employeeId: empleadoId, contractId: contratoId || undefined },
    });
    return lineas.map((l) => ({
      concepto: `${txt(l.concept_code)} · ${txt(l.concept_name)}`,
      tipo: n(l.deducted_amount) > 0 ? "Deducción" : "Devengo",
      horas: n(l.base_hour),
      cantidad: n(l.quantity),
      porcentaje: 0,
      salarioAplica: n(l.base_salary),
      devengado: n(l.earned_amount),
      deducido: n(l.deducted_amount),
      idNovedad: (l.novelty_id as number) ?? null,
      cuota: txt(l.installment),
      base: n(l.base_salary),
      centroCosto: txt(l.cost_center_code),
    }));
  },
  async generar(f: IFiltroPrenomina): Promise<IResultadoPrenomina> {
    const x = await filtros(f);
    // Con empleado, el PHP no usa los demás filtros.
    const alcance = f.empleadoId
      ? { employee_id: f.empleadoId }
      : { business_unit_id: x.unidad, area_id: x.area, job_position_id: x.cargo, payment_frequency_id: x.frecuencia };
    const corrida = await perseoFetch.post<Dto>("/payroll/runs", { ...periodo(f), ...alcance });
    const [errores, excluidos, ident] = await Promise.all([
      n(corrida.failed_count) ? perseoFetch.get<Dto[]>(`/payroll/runs/${corrida.id}/errors`) : [],
      f.empleadoId
        ? []
        : perseoFetch.get<Dto[]>("/payroll/runs/exclusions", {
            params: { ...periodo(f), businessUnitId: x.unidad, areaId: x.area, jobPositionId: x.cargo, paymentFrequencyId: x.frecuencia },
          }),
      identidadEmpleados(),
    ]);
    const nombre = (id: unknown) => ident.get(id as number)?.nombre ?? `Empleado ${txt(id)}`;
    const fuera: IExcluidoPrenomina[] = [
      ...errores.map((e) => ({ nombre: nombre(e.employee_id), motivo: txt(e.message) })),
      ...excluidos.map((e) => ({ nombre: txt(e.full_name) || nombre(e.employee_id), motivo: MOTIVO[txt(e.reason)] ?? txt(e.reason) })),
    ];
    return { filas: await prenominaPerseo.filas(f), procesados: n(corrida.processed_count), excluidos: fuera };
  },
  async asentar(f: IFiltroPrenomina, empleadoId: number): Promise<IPrenominaFila[]> {
    const r = await perseoFetch.post<Dto>("/payroll/runs/post", { ...periodo(f), employee_id: empleadoId });
    const error = (r.errors as Dto[] | undefined)?.[0];
    if (error) throw new ServerApiError({ message: txt(error.message), status: 409 });
    if (!n(r.posted)) throw new ServerApiError({ message: "No hay prenómina para asentar de este empleado.", status: 409 });
    return prenominaPerseo.filas(f);
  },
  async desasentar(f: IFiltroPrenomina, empleadoId: number, contratoId: number): Promise<IPrenominaFila[]> {
    await perseoFetch.post<Dto>(`/payroll/runs/unpost?employeeId=${empleadoId}&contractId=${contratoId}`, {});
    return prenominaPerseo.filas(f);
  },
};
