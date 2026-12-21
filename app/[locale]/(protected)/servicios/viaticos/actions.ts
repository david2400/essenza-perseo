"use server";

import {
  municipiosAction,
  jerarquiaViaticoAction,
  listarViaticosAction,
  obtenerViaticoAction,
  guardarViaticoAction,
  voboViaticoAction,
  guardarParametroViaticoAction,
} from "@/server/domains/servicios/viaticos";
import type { IParametroViatico, ISolicitudViaticoForm, TipoVoBoViatico } from "@/server/domains/servicios/viaticos";

export async function municipiosServerAction(departamento: number) {
  return municipiosAction(departamento);
}
export async function jerarquiaViaticoServerAction(empleadoId: number) {
  return jerarquiaViaticoAction(empleadoId);
}
export async function listarViaticosServerAction(estado: "P" | "A" | "T", desde: string | null) {
  return listarViaticosAction(estado, desde);
}
export async function obtenerViaticoServerAction(id: number) {
  return obtenerViaticoAction(id);
}
export async function guardarViaticoServerAction(id: number | null, f: ISolicitudViaticoForm) {
  return guardarViaticoAction(id, f);
}
export async function voboViaticoServerAction(id: number, tipo: TipoVoBoViatico, dar: boolean) {
  return voboViaticoAction(id, tipo, dar);
}
export async function guardarParametroViaticoServerAction(p: IParametroViatico) {
  return guardarParametroViaticoAction(p);
}
