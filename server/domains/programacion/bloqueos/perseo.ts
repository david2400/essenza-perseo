import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IBloqueo, INuevoBloqueo } from "./types";

function aBloqueo(b: Dto): IBloqueo {
  const unidadId = b.business_unit_id === null || b.business_unit_id === undefined ? null : Number(b.business_unit_id);
  return {
    id: Number(b.id),
    anio: Number(b.year),
    mes: Number(b.month),
    unidadId,
    unidad: unidadId === null ? "Todas" : txt(b.business_unit_name) || `Unidad ${unidadId}`,
    bloqueado: b.locked === true,
    usuario: txt(b.changed_by),
    fecha: b.changed_at ? txt(b.changed_at) : null,
  };
}

/** Bloqueo de la programación: /payroll/schedule-locks (ProgramacionBloqueo del PHP). */
export const bloqueoPerseo = {
  async list(meses = 4): Promise<IBloqueo[]> {
    return (await perseoFetch.get<Dto[]>("/payroll/schedule-locks", { params: { months: meses } })).map(aBloqueo);
  },
  async guardar(b: INuevoBloqueo): Promise<IBloqueo[]> {
    const r = await perseoFetch.post<Dto[]>("/payroll/schedule-locks", { year: b.anio, month: b.mes, business_unit_id: b.todas ? null : b.unidadId, all: b.todas });
    return r.map(aBloqueo);
  },
  async alternar(id: number): Promise<IBloqueo> {
    return aBloqueo(await perseoFetch.post<Dto>(`/payroll/schedule-locks/${id}/toggle`));
  },
};
