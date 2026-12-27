"use server";

import {
  archivoCesantiasFondoAction,
  archivoTransferenciaAction,
  borrarBorradoresTransferenciaAction,
  cerrarCesantiasFondoAction,
  cerrarTransferenciaAction,
  consultarCesantiasFondoAction,
  consultarTransferenciaAction,
  encabezadosTransferenciaMesAction,
  generarCesantiasFondoAction,
  generarTransferenciaAction,
  monitorTransferenciaAction,
} from "@/server/domains/archivos/transferencias";

export async function consultarTransferenciaServerAction(a: number, m: number, p: number, u: number) {
  return consultarTransferenciaAction(a, m, p, u);
}
export async function generarTransferenciaServerAction(a: number, m: number, p: number, u: number) {
  return generarTransferenciaAction(a, m, p, u);
}
export async function archivoTransferenciaServerAction(a: number, m: number, p: number, u: number) {
  return archivoTransferenciaAction(a, m, p, u);
}
export async function cerrarTransferenciaServerAction(a: number, m: number, p: number, u: number) {
  return cerrarTransferenciaAction(a, m, p, u);
}
export async function borrarBorradoresTransferenciaServerAction(a: number, m: number, p: number) {
  return borrarBorradoresTransferenciaAction(a, m, p);
}
export async function encabezadosTransferenciaMesServerAction(a: number, m: number) {
  return encabezadosTransferenciaMesAction(a, m);
}
export async function monitorTransferenciaServerAction(a: number, m: number, p: number, u: number) {
  return monitorTransferenciaAction(a, m, p, u);
}
export async function consultarCesantiasFondoServerAction(a: number, u: number) {
  return consultarCesantiasFondoAction(a, u);
}
export async function generarCesantiasFondoServerAction(a: number, m: number, u: number) {
  return generarCesantiasFondoAction(a, m, u);
}
export async function archivoCesantiasFondoServerAction(a: number, u: number) {
  return archivoCesantiasFondoAction(a, u);
}
export async function cerrarCesantiasFondoServerAction(a: number) {
  return cerrarCesantiasFondoAction(a);
}
