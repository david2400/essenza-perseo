"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { viaticoRepository as r } from "./repository";
import type { IJerarquiaViatico, IParametroViatico, IResumenViatico, ISolicitudViatico, ISolicitudViaticoForm, IUbicacion, TipoVoBoViatico } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function municipiosAction(departamento: number): Promise<ActionResult<IUbicacion[]>> {
  return ejecutar(() => r.municipios(departamento));
}
export async function jerarquiaViaticoAction(empleadoId: number): Promise<ActionResult<IJerarquiaViatico>> {
  return ejecutar(() => r.jerarquia(empleadoId));
}
export async function listarViaticosAction(estado: "P" | "A" | "T", desde: string | null): Promise<ActionResult<IResumenViatico[]>> {
  return ejecutar(() => r.listar(estado, desde));
}
export async function obtenerViaticoAction(id: number): Promise<ActionResult<ISolicitudViatico>> {
  return ejecutar(() => r.obtener(id));
}
export async function guardarViaticoAction(id: number | null, f: ISolicitudViaticoForm): Promise<ActionResult<ISolicitudViatico>> {
  return ejecutar(() => (id == null ? r.crear(f) : r.actualizar(id, f)));
}
export async function voboViaticoAction(id: number, tipo: TipoVoBoViatico, dar: boolean): Promise<ActionResult<ISolicitudViatico>> {
  return ejecutar(() => r.vobo(id, tipo, dar));
}
export async function guardarParametroViaticoAction(p: IParametroViatico): Promise<ActionResult<IParametroViatico[]>> {
  return ejecutar(async () => (await r.guardarParametro(p), r.parametros()));
}
