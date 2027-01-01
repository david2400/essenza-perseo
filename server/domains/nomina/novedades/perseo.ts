import "server-only";

import { cache } from "react";
import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import { lineasPlano } from "./plano";
import type { IConceptoNovedad, IEmbargo, IFrecuencia, INovedadDatos, INovedadDetalle, INovedadNomina, IPlanoDatos, IPlanoFila, TipoNovedad } from "./types";

/**
 * Novedades contra `/api/payroll/employee-novelties` (tabla employee_novelty), la misma que lee Prenómina.
 * Las reglas del PHP están en perseo_java; aquí solo se traducen nombres.
 */
const BASE = "/payroll/employee-novelties";
const ESTADO: Record<string, INovedadNomina["estado"]> = { P: "Pendiente", A: "Activa", T: "Terminada", C: "Anulada" };
const CONCEPTO_CON_FACTURA = 53;

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const dia = (v: unknown) => (v ? txt(v).slice(0, 10) : null);

const opciones = cache(() => perseoFetch.get<{ concepts: Dto[]; frequencies: Dto[] }>(`${BASE}/options`));

function aNovedad(n: Dto, ident: Awaited<ReturnType<typeof identidadEmpleados>>): INovedadNomina {
  return {
    id: n.id as number,
    empleadoId: n.employee_id as number,
    cedula: txt(n.employee_document),
    nombre: ident.get(n.employee_id as number)?.nombre ?? "",
    conceptoId: n.concept_id as number,
    concepto: txt(n.concept_name),
    clase: (n.kind as TipoNovedad | null) ?? null,
    tipo: n.deduction ? "Deducción" : "Devengo",
    fechaInicial: dia(n.start_date) ?? "",
    fechaFinal: dia(n.end_date),
    valor: num(n.amount),
    porcentaje: num(n.percentage),
    cuota: num(n.installment_amount),
    cuotas: num(n.installment_count),
    saldo: num(n.balance),
    documento: txt(n.document_number),
    observacion: txt(n.observation),
    usuario: txt(n.created_by),
    estado: ESTADO[txt(n.status)] ?? "Pendiente",
    editable: n.editable === true,
    anulable: n.cancellable === true,
    terminable: n.finishable === true,
  };
}

function aEmbargo(g: Dto): IEmbargo {
  return {
    tipoIdDemandante: txt(g.third_party_id_type),
    idDemandante: txt(g.third_party_tax_id),
    nombresDemandante: txt(g.third_party_first_name),
    apellidosDemandante: txt(g.third_party_last_name),
    cuentaJudicial: txt(g.court_account),
    cuentaAhorros: txt(g.savings_account),
    oficinaOrigen: txt(g.origin_office),
    oficinaDestino: txt(g.destination_office),
    expediente: txt(g.file_number),
    proceso: txt(g.process_number),
    tipo: Number(g.kind ?? 1),
    descuentaSalario: g.deduct_salary === true,
    incluyePrestaciones: g.include_benefits === true,
    afectaPrima: g.affects_premium === true,
    afectaCesantias: g.affects_severance === true,
    afectaVacaciones: g.affects_vacation === true,
    soloPrima: g.only_premium === true,
    soloCesantias: g.only_severance === true,
    afectaPrimaSemestral: g.affects_semester_bonus === true,
    afectaPrimaVacaciones: g.affects_vacation_bonus === true,
    afectaPrimaAntiguedad: g.affects_seniority_bonus === true,
  };
}

function cuerpo(f: INovedadDatos) {
  const g = f.embargo;
  return {
    employee_id: f.empleadoId,
    concept_id: f.conceptoId,
    start_date: f.fechaInicial || null,
    end_date: f.fechaFinal || null,
    amount: f.valor ?? null,
    percentage: f.porcentaje ?? null,
    installment_amount: f.cuota ?? null,
    installment_count: f.cuotas ?? null,
    indefinite: f.indefinido ?? false,
    payment_mode: f.modalidad || null,
    frequency: f.frecuencia ?? null,
    discount_mode: f.formaDescuento || null,
    applies_in: f.afectaEn || null,
    max_amount: f.tope ?? null,
    document_number: f.documento || null,
    observation: f.observacion || null,
    incapacity_type: f.tipoIncapacidad ?? null,
    start_time: f.horaInicial || null,
    diagnosis_code: f.diagnostico || null,
    professional_card: f.tarjetaProfesional || null,
    traffic_accident: f.accidenteTransito ?? false,
    accident_date: f.fechaAccidente || null,
    extension_of_id: f.prorrogaDe ?? null,
    garnishment: g
      ? {
          third_party_id_type: g.tipoIdDemandante,
          third_party_tax_id: g.idDemandante,
          third_party_first_name: g.nombresDemandante,
          third_party_last_name: g.apellidosDemandante,
          court_account: g.cuentaJudicial,
          savings_account: g.cuentaAhorros,
          origin_office: g.oficinaOrigen,
          destination_office: g.oficinaDestino,
          file_number: g.expediente,
          process_number: g.proceso,
          kind: g.tipo,
          deduct_salary: g.descuentaSalario,
          include_benefits: g.incluyePrestaciones,
          affects_premium: g.afectaPrima,
          affects_severance: g.afectaCesantias,
          affects_vacation: g.afectaVacaciones,
          only_premium: g.soloPrima,
          only_severance: g.soloCesantias,
          affects_semester_bonus: g.afectaPrimaSemestral,
          affects_vacation_bonus: g.afectaPrimaVacaciones,
          affects_seniority_bonus: g.afectaPrimaAntiguedad,
        }
      : null,
  };
}

async function plano(p: IPlanoDatos, cargar: boolean): Promise<IPlanoFila[]> {
  const filas = await perseoFetch.post<Dto[]>(`${BASE}/discount-file?apply=${cargar}`, {
    concept_id: p.conceptoId,
    start_date: p.fechaInicial || null,
    applies_in: p.afectaEn,
    key: p.llave,
    monthly: p.mensual,
    lines: lineasPlano(p.contenido, p.separador).map((l) => ({ line: l.fila, key: l.llave, amount: l.valor, document_number: l.factura || null })),
  });
  const ident = await identidadEmpleados();
  return filas.map((f) => ({
    fila: f.line as number,
    llave: txt(f.key),
    nombre: ident.get(f.employee_id as number)?.nombre ?? "",
    valor: Number(f.amount ?? 0),
    cuota: num(f.installment_amount),
    cuotas: num(f.installment_count),
    error: (f.error as string | null) ?? null,
    aviso: (f.warning as string | null) ?? null,
  }));
}

export const novedadPerseo = {
  async list(): Promise<INovedadNomina[]> {
    const [filas, ident] = await Promise.all([perseoFetch.get<Dto[]>(BASE), identidadEmpleados()]);
    return filas.map((n) => aNovedad(n, ident));
  },
  /** Incluye las terminadas. */
  async deEmpleado(empleadoId: number): Promise<INovedadNomina[]> {
    const [filas, ident] = await Promise.all([perseoFetch.get<Dto[]>(BASE, { params: { employee_id: empleadoId, include_finished: true } }), identidadEmpleados()]);
    return filas.map((n) => aNovedad(n, ident));
  },
  async conceptos(): Promise<IConceptoNovedad[]> {
    return (await opciones()).concepts.map((c) => ({
      id: c.id as number,
      codigo: txt(c.code),
      nombre: txt(c.name),
      tipo: c.deduction ? "Deducción" : "Devengo",
      clase: c.kind as TipoNovedad,
      conFactura: c.legacy_id === CONCEPTO_CON_FACTURA,
    }));
  },
  async frecuencias(): Promise<IFrecuencia[]> {
    return (await opciones()).frequencies.map((f) => ({ id: f.id as number, nombre: txt(f.name) }));
  },
  async detalle(id: number): Promise<INovedadDetalle> {
    const [d, ident] = await Promise.all([perseoFetch.get<Dto>(`${BASE}/${id}`), identidadEmpleados()]);
    const n = aNovedad(d.novelty as Dto, ident);
    return {
      novedad: n,
      datos: {
        empleadoId: n.empleadoId,
        conceptoId: n.conceptoId,
        fechaInicial: n.fechaInicial,
        fechaFinal: n.fechaFinal,
        valor: n.valor,
        porcentaje: n.porcentaje,
        cuota: n.cuota,
        cuotas: n.cuotas === -999 ? null : n.cuotas,
        indefinido: n.cuotas === -999,
        modalidad: n.cuotas === -999 ? "I" : n.cuotas === null ? "DF" : n.cuotas === 1 ? "U" : "DC",
        frecuencia: num(d.frequency),
        formaDescuento: txt(d.discount_mode),
        afectaEn: txt(d.applies_in),
        tope: num(d.max_amount),
        documento: n.documento,
        observacion: n.observacion,
        embargo: d.garnishment ? aEmbargo(d.garnishment as Dto) : null,
      },
    };
  },
  previsualizar: (f: INovedadDatos, id: number | null) => perseoFetch.post<string[]>(`${BASE}/preview${id ? `?novelty_id=${id}` : ""}`, cuerpo(f)),
  async guardar(f: INovedadDatos, id: number | null): Promise<string[]> {
    const r = id ? await perseoFetch.put<Dto>(`${BASE}/${id}`, cuerpo(f)) : await perseoFetch.post<Dto>(BASE, cuerpo(f));
    return (r.notices as string[]) ?? [];
  },
  anular: (id: number) => perseoFetch.post<void>(`${BASE}/${id}/cancel`),
  terminar: (id: number) => perseoFetch.post<void>(`${BASE}/${id}/finish`),
  async prorrogables(empleadoId: number, fecha: string): Promise<INovedadNomina[]> {
    const [filas, ident] = await Promise.all([perseoFetch.get<Dto[]>(`${BASE}/extension-candidates`, { params: { employee_id: empleadoId, date: fecha } }), identidadEmpleados()]);
    return filas.map((n) => aNovedad(n, ident));
  },
  async finLicencia(empleadoId: number, inicio: string): Promise<string> {
    return txt((await perseoFetch.get<Dto>(`${BASE}/parental-leave`, { params: { employee_id: empleadoId, start: inicio } })).end_date);
  },
  validarPlano: (p: IPlanoDatos) => plano(p, false),
  cargarPlano: (p: IPlanoDatos) => plano(p, true),
};
