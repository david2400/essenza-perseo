"use server";

import { handleError } from "@/server/lib/handlers";
import { ServerApiError } from "@/server/lib/types";
import type { ActionResult } from "@/server/lib/types/action.type";
import { inhabilidadRepository } from "./repository";
import type { IFiltroInhabilidades, IInhabilidad } from "./types";

export async function listarInhabilidadesAction(f: IFiltroInhabilidades): Promise<ActionResult<IInhabilidad[]>> {
  try {
    return { success: true, data: await inhabilidadRepository.list(f) };
  } catch (error) {
    return handleError(error);
  }
}

/** Carga del certificado: FormData con cedula, mes, anio, fechaIngreso (opcional) y archivo. */
export async function cargarInhabilidadAction(datos: FormData): Promise<ActionResult<IInhabilidad>> {
  try {
    const archivo = datos.get("archivo");
    const cedula = String(datos.get("cedula") ?? "").trim();
    if (!cedula) throw new ServerApiError({ message: "La identificación es obligatoria.", status: 400 });
    if (!(archivo instanceof File) || archivo.size === 0) throw new ServerApiError({ message: "Adjunte el certificado de la consulta.", status: 400 });
    const fechaIngreso = String(datos.get("fechaIngreso") ?? "") || null;
    return {
      success: true,
      data: await inhabilidadRepository.cargar(cedula, Number(datos.get("mes") ?? 0), Number(datos.get("anio")), fechaIngreso, archivo),
    };
  } catch (error) {
    return handleError(error);
  }
}

export async function urlInhabilidadAction(r: Pick<IInhabilidad, "id" | "empleadoId">): Promise<ActionResult<string | null>> {
  try {
    return { success: true, data: await inhabilidadRepository.urlDescarga(r) };
  } catch (error) {
    return handleError(error);
  }
}

export async function eliminarInhabilidadAction(r: Pick<IInhabilidad, "id" | "empleadoId">): Promise<ActionResult<boolean>> {
  try {
    await inhabilidadRepository.eliminar(r);
    return { success: true, data: true };
  } catch (error) {
    return handleError(error);
  }
}
