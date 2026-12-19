import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, nombreDe, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import { periodoPerseo } from "@/server/domains/nomina/periodos/perseo";
import type { IDetalleNomina, IPrenominaFila } from "./types";

/**
 * Prenómina del periodo en curso contra perseo_java:
 * - Filas: `/api/payroll/settlements?payrollPeriodId=` (una liquidación por empleado).
 * - Detalle: `/api/payroll/settlements/{id}/details` (líneas por concepto).
 * - Generar: `POST /api/payroll/runs` (corrida de nómina del año, mes y quincena del periodo).
 */
const n = (v: unknown) => Number(v ?? 0);

async function liquidaciones(): Promise<{ periodoId: number; filas: Dto[] }> {
  const p = await periodoPerseo.actual();
  return { periodoId: p.id, filas: (await perseoFetch.get<Dto[]>("/payroll/settlements", { params: { payrollPeriodId: p.id } })).filter((s) => s.status !== "ANULADA") };
}

export const prenominaPerseo = {
  async filas(): Promise<IPrenominaFila[]> {
    const [{ periodoId, filas }, ident, contratos, novedades] = await Promise.all([
      liquidaciones(),
      identidadEmpleados(),
      perseoFetch.get<Dto[]>("/payroll/contracts"),
      perseoFetch.get<Dto[]>("/payroll/novelties").catch(() => [] as Dto[]),
    ]);
    const novPeriodo = novedades.filter((x) => x.payroll_period_id === periodoId && x.status !== "RECHAZADA" && x.status !== "ANULADA");
    return Promise.all(
      filas.map(async (s) => {
        const c = contratos.find((x) => x.id === s.contract_id);
        const quien = ident.get(s.employee_id as number);
        return {
          empleadoId: s.employee_id as number,
          cedula: quien?.cedula ?? "",
          nombre: quien?.nombre ?? "",
          cargo: c ? (await nombreDe("/catalogs/job-positions", c.job_position_id)) || txt(c.position) : "",
          area: c ? await nombreDe("/catalogs/areas", c.area_id) : "",
          salario: n(c?.salary),
          // Días y horas salen del detalle por concepto; el resumen de la liquidación no los trae.
          dias: 0,
          horasExtras: 0,
          devengado: n(s.gross_earnings),
          deducido: n(s.total_deductions),
          neto: n(s.net_pay),
          novedades: novPeriodo.filter((x) => x.contract_id === s.contract_id).length,
        };
      }),
    );
  },
  async detalle(empleadoId: number): Promise<IDetalleNomina[]> {
    const { filas } = await liquidaciones();
    const s = filas.find((x) => x.employee_id === empleadoId);
    if (!s) throw new ServerApiError({ message: "El empleado no está en la prenómina.", status: 404 });
    const [lineas, conceptos] = await Promise.all([perseoFetch.get<Dto[]>(`/payroll/settlements/${s.id}/details`), listaCruda("/payroll/concepts")]);
    return lineas
      .filter((l) => l.type === "DEVENGADO" || l.type === "DEDUCCION")
      .map((l) => {
        const c = conceptos.find((x) => x.id === l.concept_id);
        const deduccion = l.type === "DEDUCCION";
        return {
          concepto: c ? `${txt(c.code)} · ${txt(c.name)}` : txt(l.concept_id),
          tipo: deduccion ? "Deducción" : "Devengo",
          horas: c?.calculation_type === "FORMULA_HORAS" ? n(l.quantity) : 0,
          cantidad: n(l.quantity),
          porcentaje: n(l.rate),
          salarioAplica: n(l.base),
          devengado: deduccion ? 0 : n(l.value),
          deducido: deduccion ? n(l.value) : 0,
          idNovedad: null,
          cuota: "",
          base: n(l.base),
          centroCosto: txt(l.calculation_reference),
        };
      });
  },
  async generar(): Promise<IPrenominaFila[]> {
    const p = await periodoPerseo.actual();
    await perseoFetch.post("/payroll/runs", { year: p.anio, month: p.mes, period: p.quincena });
    return prenominaPerseo.filas();
  },
};
