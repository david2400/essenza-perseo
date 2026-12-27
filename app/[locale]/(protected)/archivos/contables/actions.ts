"use server";

import { consultarContableAction, generarContableAction, monitorContableAction, pasarASiesaAction } from "@/server/domains/archivos/contables";

export async function consultarContableServerAction(a: number, m: number, u: number) {
  return consultarContableAction(a, m, u);
}
export async function generarContableServerAction(a: number, m: number, u: number) {
  return generarContableAction(a, m, u);
}
export async function monitorContableServerAction(a: number, m: number, u: number) {
  return monitorContableAction(a, m, u);
}
export async function pasarASiesaServerAction(u: number) {
  return pasarASiesaAction(u);
}
