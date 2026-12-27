"use server";

import { administradorasIcAction, reporteCarteraIcAction, pendientesIcAction, registrarPagoIcAction, verificarArchivoIcAction, importarArchivoIcAction, pagosIcAction, previaCruceIcAction, cruzarPagosIcAction, confirmacionesIcAction, confirmarIcAction, gestionIcAction, detalleGestionIcAction, pagoGestionIcAction, devolverSinPagarIcAction, anularGestionIcAction } from "@/server/domains/nomina/incapacidades";
import type { IConfirmarIc, IFiltroGestionIc, IPagoGestionIc, IPagoManualIc, TipoIc } from "@/server/domains/nomina/incapacidades";

export async function administradorasIcServerAction() {
  return administradorasIcAction();
}
export async function reporteCarteraIcServerAction(desde: string, hasta: string) {
  return reporteCarteraIcAction(desde, hasta);
}
export async function pendientesIcServerAction(empleadoId: number, inicio: string, tipo: TipoIc) {
  return pendientesIcAction(empleadoId, inicio, tipo);
}
export async function registrarPagoIcServerAction(p: IPagoManualIc) {
  return registrarPagoIcAction(p);
}
export async function verificarArchivoIcServerAction(separador: string, contenido: string) {
  return verificarArchivoIcAction(separador, contenido);
}
export async function importarArchivoIcServerAction(separador: string, contenido: string) {
  return importarArchivoIcAction(separador, contenido);
}
export async function pagosIcServerAction(estado: string, administradoras: number[]) {
  return pagosIcAction(estado, administradoras);
}
export async function previaCruceIcServerAction(raizId: number) {
  return previaCruceIcAction(raizId);
}
export async function cruzarPagosIcServerAction(cruces: { carteraId: number; raizId: number }[]) {
  return cruzarPagosIcAction(cruces);
}
export async function confirmacionesIcServerAction(administradoras: number[]) {
  return confirmacionesIcAction(administradoras);
}
export async function confirmarIcServerAction(items: IConfirmarIc[]) {
  return confirmarIcAction(items);
}
export async function gestionIcServerAction(f: IFiltroGestionIc) {
  return gestionIcAction(f);
}
export async function detalleGestionIcServerAction(novedadId: number, empleadoId: number) {
  return detalleGestionIcAction(novedadId, empleadoId);
}
export async function pagoGestionIcServerAction(novedadId: number, p: IPagoGestionIc) {
  return pagoGestionIcAction(novedadId, p);
}
export async function devolverSinPagarIcServerAction(novedadId: number, empleadoId: number) {
  return devolverSinPagarIcAction(novedadId, empleadoId);
}
export async function anularGestionIcServerAction(novedadId: number, carteraId: number) {
  return anularGestionIcAction(novedadId, carteraId);
}
