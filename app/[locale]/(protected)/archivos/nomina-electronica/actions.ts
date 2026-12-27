"use server";

import { cambiarEnvioNelAction, documentoNelAction, eliminarNelAction, enviarPendientesNelAction, generarNelAction, monitorNelAction, type TipoNotaNel } from "@/server/domains/archivos/nomina-electronica";

export async function monitorNelServerAction(a: number, m: number, t: TipoNotaNel) {
  return monitorNelAction(a, m, t);
}
export async function generarNelServerAction(a: number, m: number, t: TipoNotaNel) {
  return generarNelAction(a, m, t);
}
export async function eliminarNelServerAction(a: number, m: number, t: TipoNotaNel) {
  return eliminarNelAction(a, m, t);
}
export async function enviarPendientesNelServerAction(a: number, m: number, t: TipoNotaNel) {
  return enviarPendientesNelAction(a, m, t);
}
export async function documentoNelServerAction(numeroNomina: string) {
  return documentoNelAction(numeroNomina);
}
export async function cambiarEnvioNelServerAction(activo: boolean) {
  return cambiarEnvioNelAction(activo);
}
