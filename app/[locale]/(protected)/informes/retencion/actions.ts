"use server";

import {
  aprobarCertificadoAction,
  certificado220Action,
  certificadoAnioAction,
  guardarClasificacionCertificadoAction,
  quitarAprobacionCertificadoAction,
  type IClasificacionCertificado,
} from "@/server/domains/informes/retencion";

export async function certificado220ServerAction(empleadoId: number, anio: number) {
  return certificado220Action(empleadoId, anio);
}
export async function certificadoAnioServerAction(anio: number) {
  return certificadoAnioAction(anio);
}
export async function guardarClasificacionCertificadoServerAction(c: IClasificacionCertificado) {
  return guardarClasificacionCertificadoAction(c);
}
export async function aprobarCertificadoServerAction(anio: number) {
  return aprobarCertificadoAction(anio);
}
export async function quitarAprobacionCertificadoServerAction(anio: number) {
  return quitarAprobacionCertificadoAction(anio);
}
