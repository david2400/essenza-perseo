"use server";

import { asignarPermisoCentroAction, eliminarPermisoCentroAction, subcentrosConPermisoAction } from "@/server/domains/contabilidad/centros-usuario";

export async function asignarPermisoCentroServerAction(empleadoId: number, centro: number, subcentros: number[]) {
  return asignarPermisoCentroAction(empleadoId, centro, subcentros);
}
export async function eliminarPermisoCentroServerAction(id: number) {
  return eliminarPermisoCentroAction(id);
}
export async function subcentrosConPermisoServerAction(centro: number) {
  return subcentrosConPermisoAction(centro);
}
