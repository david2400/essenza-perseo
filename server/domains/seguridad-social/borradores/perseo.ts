import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { IBorradorAporte, IEmpleadoPila, ILineaPila, IRevisionBorradores } from "./types";

/**
 * Ajustes manuales de la planilla PILA y su visto bueno (AjusteSeguridadSocial / VistoBuenoSeguridadSocial del PHP)
 * contra `/api/payroll/outputs/pila`. Las llaves de `valores` son las columnas de EstructuraAportes sin conversión.
 */
const P = "/payroll/outputs/pila";

function aLinea(l: Dto | null | undefined): ILineaPila | null {
  if (!l) return null;
  return {
    id: (l.id as number | null) ?? null,
    empleadoId: l.employee_id as number,
    clasificacion: txt(l.classification).trim(),
    valores: (l.values ?? {}) as Record<string, string | null>,
  };
}

function aBorrador(d: Dto): IBorradorAporte {
  return {
    id: d.id as number,
    anio: d.year as number,
    mes: d.month as number,
    unidadId: (d.unit_id as number | null) ?? null,
    abierto: txt(d.status) === "P",
    aprobado: txt(d.draft_status) === "A",
    aprobadoPor: txt(d.approved_by),
    generadoPor: txt(d.generated_by),
    generadoEn: txt(d.generated_at),
    linea: aLinea(d.line as Dto | null),
  };
}

const ok = (r: boolean | number, mensaje: string) => {
  if (!r) throw new ServerApiError({ message: mensaje, status: 409 });
};

export const borradoresPerseo = {
  async empleados(anio: number, mes: number, variosContratos = false): Promise<IEmpleadoPila[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/${anio}/${mes}/employees`, { params: { severalContracts: variosContratos } });
    return r.map((e) => ({ id: e.employee_id as number, cedula: txt(e.document).trim(), nombre: txt(e.name).trim() }));
  },
  async lineas(anio: number, mes: number, empleadoId: number): Promise<ILineaPila[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/${anio}/${mes}/employees/${empleadoId}/lines`);
    return r.map((l) => aLinea(l)!);
  },
  async borradores(anio: number, mes: number, empleadoId: number): Promise<IBorradorAporte[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/drafts`, { params: { year: anio, month: mes, employeeId: empleadoId } })).map(aBorrador);
  },
  async guardarDesdeLinea(lineaId: number, campos: Record<string, string>): Promise<void> {
    ok(await perseoFetch.put<boolean>(`${P}/lines/${lineaId}/draft`, { fields: campos }), "No se pudo guardar el borrador de la línea.");
  },
  async crear(anio: number, mes: number, empleadoId: number, campos: Record<string, string>): Promise<void> {
    ok(await perseoFetch.post<boolean>(`${P}/drafts`, { year: anio, month: mes, employee_id: empleadoId, fields: campos }), "No se pudo crear la línea del borrador.");
  },
  async copiar(lineaId: number): Promise<void> {
    ok(await perseoFetch.post<boolean>(`${P}/lines/${lineaId}/copy`), "No se pudo copiar la línea al borrador.");
  },
  async eliminar(id: number): Promise<void> {
    ok(await perseoFetch.delete<number>(`${P}/drafts/${id}`), "El borrador no existe o ya no se puede eliminar.");
  },
  async revision(): Promise<IRevisionBorradores> {
    const r = await perseoFetch.get<Dto>(`${P}/drafts/review`);
    return { pendientes: ((r.pending ?? []) as Dto[]).map(aBorrador), aprobados: ((r.approved ?? []) as Dto[]).map(aBorrador) };
  },
  async aprobar(id: number): Promise<void> {
    ok(await perseoFetch.post<number>(`${P}/drafts/${id}/approve`), "El borrador no está pendiente de visto bueno.");
  },
  async desaprobar(id: number): Promise<void> {
    ok(await perseoFetch.post<number>(`${P}/drafts/${id}/unapprove`), "El borrador no tiene visto bueno.");
  },
};
