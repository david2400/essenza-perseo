"use server";

import { calcularPorcentajeFijoAction, guardarPerfilRetencionAction, perfilRetencionAction, type IGuardarPerfilRetencion } from "@/server/domains/retencion/deducciones";

export async function perfilRetencionServerAction(empleadoId: number, anio?: number, periodo?: number) {
  return perfilRetencionAction(empleadoId, anio, periodo);
}
export async function calcularPorcentajeFijoServerAction(empleadoId: number, anio: number, periodo: number) {
  return calcularPorcentajeFijoAction(empleadoId, anio, periodo);
}
export async function guardarPerfilRetencionServerAction(f: IGuardarPerfilRetencion) {
  return guardarPerfilRetencionAction(f);
}
