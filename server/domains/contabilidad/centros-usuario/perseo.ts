import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IPermisoCentro } from "./types";

const P = "/payroll/accounting-center-permissions";
const aPermiso = (x: Dto): IPermisoCentro => ({
  id: Number(x.id),
  empleadoId: Number(x.employee_id),
  cedula: txt(x.document_number).trim(),
  usuarioId: x.access_user_id === null || x.access_user_id === undefined ? null : Number(x.access_user_id),
  centro: Number(x.center_code ?? 0),
  subcentro: Number(x.sub_center_code ?? 0),
  activo: x.active !== false,
});

/** UsuariosCentrosContables_controller: listar, crear (reemplaza los subcentros del centro) e inactivar (borra). */
export const permisoCentroPerseo = {
  async list(): Promise<IPermisoCentro[]> {
    return (await perseoFetch.get<Dto[]>(P)).map(aPermiso);
  },
  async asignar(empleadoId: number, centro: number, subcentros: number[]): Promise<void> {
    await perseoFetch.put(`${P}/employees/${empleadoId}/centers/${centro}`, { sub_center_codes: subcentros });
  },
  async eliminar(id: number): Promise<void> {
    await perseoFetch.delete(`${P}/${id}`);
  },
  /** comboIdSubCentro del PHP: subcentros con permiso (de cualquier usuario) en el centro. */
  async subcentrosConPermiso(centro: number): Promise<number[]> {
    return (await perseoFetch.get<unknown[]>(`${P}/centers/${centro}/sub-centers`)).map(Number);
  },
};
