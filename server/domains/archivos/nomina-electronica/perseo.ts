import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IInconsistenciaNel, IMonitorNel, IResultadoGeneracionNel, IRespuestaEnvioNel, IResumenDocumentoNel, TipoNotaNel } from "./types";

/** Nómina electrónica contra `/payroll/outputs/electronic` (NominaElectronica del PHP). */
const E = "/payroll/outputs/electronic";
const n = (v: unknown) => Number(v ?? 0);
const q = (t: TipoNotaNel) => `?noteType=${t}`;

const aGeneracion = (r: Dto): IResultadoGeneracionNel => ({
  generados: n(r.generated),
  enviadosStaging: n(r.staged),
  stagingActivo: r.staging_enabled === true,
  errores: ((r.errors ?? []) as unknown[]).map(txt),
});

const aDocumento = (r: Dto): IResumenDocumentoNel => ({
  numeroNomina: txt(r.payroll_number),
  empleadoId: (r.employee_id as number | null) ?? null,
  cedula: txt(r.document_number),
  nombre: txt(r.name),
  devengados: n(r.accrued_total),
  deducidos: n(r.deducted_total),
  comprobante: n(r.voucher_total),
  enStaging: r.staged === true,
});

const aInconsistencia = (r: Dto): IInconsistenciaNel => ({
  empleadoId: (r.employee_id as number | null) ?? null,
  numeroNomina: txt(r.payroll_number),
  devengadosNel: n(r.electronic_accrued),
  devengadosNomina: n(r.payroll_accrued),
  deducidosNel: n(r.electronic_deducted),
  deducidosNomina: n(r.payroll_deducted),
});

const aRespuesta = (r: Dto): IRespuestaEnvioNel => ({
  numeroNomina: txt(r.payroll_number),
  codigo: (r.code as number | null) ?? null,
  mensaje: txt(r.message),
  cune: txt(r.cune),
  fecha: txt(r.date),
});

export const nominaElectronicaPerseo = {
  async monitor(anio: number, mes: number, tipo: TipoNotaNel): Promise<IMonitorNel> {
    const [documentos, respuestas, inconsistencias, tablas, flag] = await Promise.all([
      perseoFetch.get<Dto[]>(`${E}/${anio}/${mes}/documents${q(tipo)}`),
      perseoFetch.get<Dto[]>(`${E}/${anio}/${mes}/responses`),
      perseoFetch.get<Dto[]>(`${E}/${anio}/${mes}/inconsistencies${q(tipo)}`),
      perseoFetch.get<Record<string, number>>(`${E}/${anio}/${mes}/monitor${q(tipo)}`),
      perseoFetch.get<Dto>(`${E}/send-flag`),
    ]);
    const numeros = new Set(documentos.map((d) => txt(d.payroll_number)));
    return {
      documentos: documentos.map(aDocumento),
      // Las respuestas son del mes: se dejan las de los documentos del tipo de nota consultado.
      respuestas: respuestas.map(aRespuesta).filter((r) => numeros.size === 0 || numeros.has(r.numeroNomina)),
      inconsistencias: inconsistencias.map(aInconsistencia),
      tablas,
      envioActivo: flag.enabled === true,
    };
  },
  async generar(anio: number, mes: number, tipo: TipoNotaNel): Promise<IResultadoGeneracionNel> {
    return aGeneracion(await perseoFetch.post<Dto>(`${E}/${anio}/${mes}${q(tipo)}`));
  },
  async eliminar(anio: number, mes: number, tipo: TipoNotaNel): Promise<number> {
    return n(await perseoFetch.delete<number>(`${E}/${anio}/${mes}${q(tipo)}`));
  },
  async enviarPendientes(anio: number, mes: number, tipo: TipoNotaNel): Promise<IResultadoGeneracionNel> {
    return aGeneracion(await perseoFetch.post<Dto>(`${E}/${anio}/${mes}/stage${q(tipo)}`));
  },
  async documento(numeroNomina: string): Promise<Record<string, unknown>> {
    return perseoFetch.get<Record<string, unknown>>(`${E}/documents/${encodeURIComponent(numeroNomina)}`);
  },
  async cambiarEnvio(activo: boolean): Promise<void> {
    await perseoFetch.put(`${E}/send-flag`, { enabled: activo });
  },
};
