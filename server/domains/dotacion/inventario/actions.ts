"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { inventarioDotacionRepository } from "./repository";
import type { IIngresoInventarioForm, IMovimientoKardex, ISaldoArticulo } from "./types";

export async function ingresarInventarioAction(f: IIngresoInventarioForm): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await inventarioDotacionRepository.ingresar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function movimientosKardexAction(articulo: string, talla: string): Promise<ActionResult<IMovimientoKardex[]>> {
  try {
    return { success: true, data: await inventarioDotacionRepository.movimientos(articulo, talla) };
  } catch (error) {
    return handleError(error);
  }
}

export async function saldosDotacionAction(): Promise<ActionResult<ISaldoArticulo[]>> {
  try {
    return { success: true, data: await inventarioDotacionRepository.saldos() };
  } catch (error) {
    return handleError(error);
  }
}
