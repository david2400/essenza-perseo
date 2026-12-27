"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { incapacidadRepository as r } from "./repository";
import type {
  IAdministradora,
  IConfirmacionIc,
  IConfirmarIc,
  IFiltroGestionIc,
  IGestionIc,
  IIcPendiente,
  IPagoGestionIc,
  IPagoIc,
  IPagoManualIc,
  IReporteCarteraIc,
  IResultadoConfirmacionIc,
  IResultadoPagoIc,
  IVerificacionArchivoIc,
  TipoIc,
} from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function administradorasIcAction(): Promise<ActionResult<IAdministradora[]>> {
  return ejecutar(() => r.administradoras());
}
export async function reporteCarteraIcAction(desde: string, hasta: string): Promise<ActionResult<IReporteCarteraIc>> {
  return ejecutar(() => r.reporte(desde, hasta));
}
export async function pendientesIcAction(empleadoId: number, inicio: string, tipo: TipoIc): Promise<ActionResult<IIcPendiente[]>> {
  return ejecutar(() => r.pendientes(empleadoId, inicio, tipo));
}
export async function registrarPagoIcAction(p: IPagoManualIc): Promise<ActionResult<IResultadoPagoIc>> {
  return ejecutar(() => r.registrarPago(p));
}
export async function verificarArchivoIcAction(separador: string, contenido: string): Promise<ActionResult<IVerificacionArchivoIc>> {
  return ejecutar(() => r.verificarArchivo(separador, contenido));
}
export async function importarArchivoIcAction(separador: string, contenido: string): Promise<ActionResult<IResultadoPagoIc[]>> {
  return ejecutar(() => r.importarArchivo(separador, contenido));
}
export async function pagosIcAction(estado: string, administradoras: number[]): Promise<ActionResult<IPagoIc[]>> {
  return ejecutar(() => r.pagos(estado, administradoras));
}
export async function previaCruceIcAction(raizId: number): Promise<ActionResult<IIcPendiente>> {
  return ejecutar(() => r.previaCruce(raizId));
}
export async function cruzarPagosIcAction(cruces: { carteraId: number; raizId: number }[]): Promise<ActionResult<IResultadoPagoIc[]>> {
  return ejecutar(() => r.cruzar(cruces));
}
export async function confirmacionesIcAction(administradoras: number[]): Promise<ActionResult<IConfirmacionIc[]>> {
  return ejecutar(() => r.confirmaciones(administradoras));
}
export async function confirmarIcAction(items: IConfirmarIc[]): Promise<ActionResult<IResultadoConfirmacionIc[]>> {
  return ejecutar(() => r.confirmar(items));
}
export async function gestionIcAction(f: IFiltroGestionIc): Promise<ActionResult<IGestionIc[]>> {
  return ejecutar(() => r.gestion(f));
}
export async function detalleGestionIcAction(novedadId: number, empleadoId: number): Promise<ActionResult<IPagoIc[]>> {
  return ejecutar(() => r.detalleGestion(novedadId, empleadoId));
}
export async function pagoGestionIcAction(novedadId: number, p: IPagoGestionIc): Promise<ActionResult<IResultadoPagoIc>> {
  return ejecutar(() => r.pagoGestion(novedadId, p));
}
export async function devolverSinPagarIcAction(novedadId: number, empleadoId: number): Promise<ActionResult<number>> {
  return ejecutar(() => r.devolverSinPagar(novedadId, empleadoId));
}
export async function anularGestionIcAction(novedadId: number, carteraId: number): Promise<ActionResult<true>> {
  return ejecutar(async () => (await r.anularGestion(novedadId, carteraId), true as const));
}
