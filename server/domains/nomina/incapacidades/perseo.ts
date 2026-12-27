import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type {
  IAdministradora,
  IConfirmacionIc,
  IConfirmarIc,
  IFiltroGestionIc,
  IFilaReporteIc,
  IGestionIc,
  IIcPendiente,
  IPagoGestionIc,
  IPagoIc,
  IPagoManualIc,
  IReporteCarteraIc,
  IResultadoConfirmacionIc,
  IResultadoPagoIc,
  IVerificacionArchivoIc,
  TipoIc,
} from "./types";

/** Cartera de incapacidades contra `/payroll/incapacity-receivables` (Incapacidad_controller del PHP). */
const P = "/payroll/incapacity-receivables";
const n = (v: unknown) => Number(v ?? 0);
const id = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const lista = (xs: number[]) => (xs.length ? xs.join(",") : undefined);
const vacio = (v: string) => (v.trim() ? v.trim() : null);

const aPendiente = (d: Dto): IIcPendiente => ({
  raizId: n(d.root_novelty_id),
  empleadoId: n(d.employee_id),
  inicio: txt(d.start),
  fin: txt(d.end),
  dias: n(d.days),
  pagado: n(d.paid),
  saldo: n(d.balance),
  estadoIc: txt(d.incapacity_status),
  observacion: txt(d.observation),
  diagnostico: txt(d.diagnosis),
});
const aResultado = (d: Dto): IResultadoPagoIc => ({
  carteraId: n(d.receivable_id),
  empleadoId: n(d.employee_id),
  estado: txt(d.status),
  raizId: id(d.root_novelty_id),
  saldo: d.balance === null || d.balance === undefined ? null : n(d.balance),
  estadoIc: d.incapacity_status ? txt(d.incapacity_status) : null,
});
const aPago = (d: Dto): IPagoIc => ({
  id: n(d.id),
  administradoraId: id(d.administrator_id),
  administradora: txt(d.administrator_name),
  tipo: n(d.type),
  empleadoId: n(d.employee_id),
  cedula: txt(d.document_number),
  inicioIc: txt(d.incapacity_start),
  dias: id(d.days),
  raizId: id(d.root_novelty_id),
  valor: n(d.amount),
  saldo: d.balance === null || d.balance === undefined ? null : n(d.balance),
  observacion: txt(d.observation),
  pagadoEn: txt(d.paid_at),
  estado: txt(d.status),
  novedadCruceId: id(d.settlement_novelty_id),
  creadoPor: txt(d.created_by),
  creadoEn: txt(d.created_at),
});
const aFila = (d: Dto): IFilaReporteIc => ({
  estado: txt(d.state),
  empleadoId: n(d.employee_id),
  cedula: txt(d.document_number),
  novedadId: n(d.novelty_id),
  novedadPrincipalId: id(d.principal_novelty_id),
  prorrogaDe: id(d.extension_of_id),
  unidad: txt(d.business_unit),
  area: txt(d.area),
  origen: txt(d.origin),
  transito: txt(d.transit),
  clase: txt(d.kind),
  inicio: txt(d.start),
  fin: txt(d.end),
  dias: n(d.days),
  inicioReal: txt(d.real_start),
  finReal: txt(d.real_end),
  diagnostico: txt(d.diagnosis_code),
  observacion: txt(d.observation),
  documentoIc: txt(d.document_number_ic),
  valor: n(d.value),
  abonado: n(d.credited),
  saldo: n(d.balance),
  estadoIc: txt(d.incapacity_status),
  creadoPor: txt(d.created_by),
  creadoEn: txt(d.created_at),
});
const pct = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export const carteraIcPerseo = {
  async administradoras(tipo?: "EPS" | "ARL"): Promise<IAdministradora[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/administrators`, { params: { type: tipo } })).map((a) => ({ id: n(a.id), tipo: txt(a.type), nombre: txt(a.name) }));
  },
  async pendientes(empleadoId: number, inicio: string, tipo: TipoIc): Promise<IIcPendiente[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/pending`, { params: { employeeId: empleadoId, start: inicio, type: tipo } })).map(aPendiente);
  },
  async registrarPago(p: IPagoManualIc): Promise<IResultadoPagoIc> {
    return aResultado(
      await perseoFetch.post<Dto>(`${P}/payments`, {
        employee_id: p.empleadoId,
        incapacity_start: p.inicioIc,
        type: p.tipo,
        administrator_id: p.administradoraId,
        amount: p.valor,
        observation: vacio(p.observacion),
      }),
    );
  },
  async verificarArchivo(separador: string, contenido: string): Promise<IVerificacionArchivoIc> {
    const r = await perseoFetch.post<Dto>(`${P}/payments/file/verify`, { separator: separador, content: contenido });
    return { lineas: n(r.lines), total: n(r.total), errores: n(r.errors), lineasError: (r.error_lines as string[]) ?? [], advertencias: (r.warnings as string[]) ?? [] };
  },
  async importarArchivo(separador: string, contenido: string): Promise<IResultadoPagoIc[]> {
    return (await perseoFetch.post<Dto[]>(`${P}/payments/file`, { separator: separador, content: contenido })).map(aResultado);
  },
  async pagos(estado: string, administradoras: number[]): Promise<IPagoIc[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/payments`, { params: { status: estado, administratorIds: lista(administradoras) } })).map(aPago);
  },
  async previaCruce(raizId: number): Promise<IIcPendiente> {
    return aPendiente(await perseoFetch.get<Dto>(`${P}/crossing/${raizId}`));
  },
  async cruzar(cruces: { carteraId: number; raizId: number }[]): Promise<IResultadoPagoIc[]> {
    return (await perseoFetch.post<Dto[]>(`${P}/crossings`, cruces.map((c) => ({ receivable_id: c.carteraId, root_novelty_id: c.raizId })))).map(aResultado);
  },
  async confirmaciones(administradoras: number[]): Promise<IConfirmacionIc[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/confirmations`, { params: { administratorIds: lista(administradoras) } })).map((c) => ({
      raizId: n(c.root_novelty_id),
      empleadoId: n(c.employee_id),
      cedula: txt(c.document_number),
      clase: txt(c.kind),
      inicio: txt(c.start),
      fin: txt(c.end),
      dias: n(c.days),
      estadoIc: txt(c.incapacity_status),
      pagadoNomina: n(c.paid_in_payroll),
      abonado: n(c.credited),
      abonos: n(c.credits),
      saldo: n(c.balance),
      fechaSugerida: txt(c.suggested_date),
    }));
  },
  async confirmar(items: IConfirmarIc[]): Promise<IResultadoConfirmacionIc[]> {
    const r = await perseoFetch.post<Dto[]>(`${P}/confirmations`, items.map((i) => ({ root_novelty_id: i.raizId, concept_id: i.conceptoId, date: i.fecha })));
    return r.map((x) => ({ raizId: n(x.root_novelty_id), novedadId: id(x.novelty_id), saldo: n(x.balance) }));
  },
  async gestion(f: IFiltroGestionIc): Promise<IGestionIc[]> {
    const r = await perseoFetch.post<Dto[]>(`${P}/management/search`, {
      incapacity_status: f.estadoIc,
      eps_ids: f.eps,
      arl_ids: f.arl,
      cost_center: vacio(f.centro),
      sub_cost_center: vacio(f.subcentro),
      type: f.tipo,
      from: vacio(f.desde),
      to: vacio(f.hasta),
    });
    return r.map((g) => ({
      empleadoId: n(g.employee_id),
      cedula: txt(g.document_number),
      novedadId: n(g.novelty_id),
      novedadPrincipalId: id(g.principal_novelty_id),
      tipoIc: id(g.incapacity_type),
      clase: txt(g.kind),
      observacion: txt(g.observation),
      inicio: txt(g.start),
      fin: txt(g.end),
      inicioReal: txt(g.real_start),
      finReal: txt(g.real_end),
      pagadoNomina: n(g.paid_in_payroll),
      total: n(g.total),
      cobrado: n(g.collected),
      eps: txt(g.eps),
      arl: txt(g.arl),
      centro: txt(g.cost_center),
      subcentro: txt(g.sub_cost_center),
      dias: id(g.days),
    }));
  },
  async detalleGestion(novedadId: number, empleadoId: number): Promise<IPagoIc[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/management/${novedadId}/receivables`, { params: { employeeId: empleadoId } })).map(aPago);
  },
  async pagoGestion(novedadId: number, p: IPagoGestionIc): Promise<IResultadoPagoIc> {
    return aResultado(
      await perseoFetch.post<Dto>(`${P}/management/${novedadId}/payments`, {
        employee_id: p.empleadoId,
        amount: p.valor,
        observation: vacio(p.observacion),
        payment_date: vacio(p.fechaPago),
        fully_paid: p.pagadaTotal,
      }),
    );
  },
  async devolverSinPagar(novedadId: number, empleadoId: number): Promise<number> {
    return n(await perseoFetch.post<number>(`${P}/management/${novedadId}/return-unpaid?employeeId=${empleadoId}`));
  },
  async anularGestion(novedadId: number, carteraId: number): Promise<void> {
    await perseoFetch.post(`${P}/management/${novedadId}/receivables/${carteraId}/cancel`);
  },
  async reporte(desde: string, hasta: string): Promise<IReporteCarteraIc> {
    const r = await perseoFetch.get<Dto>(`${P}/reports/incapacities`, { params: { from: desde, to: hasta } });
    return {
      filas: ((r.rows as Dto[]) ?? []).map(aFila),
      kpis: ((r.kpis as Dto[]) ?? []).map((k) => ({
        tipo: n(k.type),
        cantidad: n(k.count),
        valor: n(k.value),
        cantidadTotal: n(k.total_count),
        valorTotal: n(k.total_value),
        pctCantidad: pct(k.count_pct),
        pctValor: pct(k.value_pct),
        colorCantidad: k.count_color ? txt(k.count_color) : null,
        colorValor: k.value_color ? txt(k.value_color) : null,
      })),
    };
  },
};
