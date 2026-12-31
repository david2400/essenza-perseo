"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { certificadoRepository } from "./repository";
import type { ICertificado220, ICertificadoAnio, IClasificacionCertificado } from "./types";

export async function certificado220Action(empleadoId: number, anio: number): Promise<ActionResult<ICertificado220>> {
  try {
    return { success: true, data: await certificadoRepository.obtener(empleadoId, anio) };
  } catch (error) {
    return handleError(error);
  }
}

export async function certificadoAnioAction(anio: number): Promise<ActionResult<ICertificadoAnio>> {
  try {
    return { success: true, data: await certificadoRepository.anio(anio) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarClasificacionCertificadoAction(c: IClasificacionCertificado): Promise<ActionResult<IClasificacionCertificado>> {
  try {
    return { success: true, data: await certificadoRepository.guardarClasificacion(c) };
  } catch (error) {
    return handleError(error);
  }
}

export async function aprobarCertificadoAction(anio: number): Promise<ActionResult<ICertificadoAnio>> {
  try {
    await certificadoRepository.aprobar(anio);
    return { success: true, data: await certificadoRepository.anio(anio) };
  } catch (error) {
    return handleError(error);
  }
}

export async function quitarAprobacionCertificadoAction(anio: number): Promise<ActionResult<ICertificadoAnio>> {
  try {
    await certificadoRepository.quitarAprobacion(anio);
    return { success: true, data: await certificadoRepository.anio(anio) };
  } catch (error) {
    return handleError(error);
  }
}
