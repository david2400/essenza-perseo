"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { borradorRepository } from "./repository";
import type { IBorradorAporte, IEmpleadoPila, ILineaPila, IRevisionBorradores } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export type DetalleEmpleadoPila = { lineas: ILineaPila[]; borradores: IBorradorAporte[] };

const detalle = async (anio: number, mes: number, empleadoId: number): Promise<DetalleEmpleadoPila> => {
  const [lineas, borradores] = await Promise.all([borradorRepository.lineas(anio, mes, empleadoId), borradorRepository.borradores(anio, mes, empleadoId)]);
  return { lineas, borradores };
};

export async function empleadosPilaAction(anio: number, mes: number): Promise<ActionResult<IEmpleadoPila[]>> {
  return ejecutar(() => borradorRepository.empleados(anio, mes));
}
export async function detalleEmpleadoPilaAction(anio: number, mes: number, empleadoId: number): Promise<ActionResult<DetalleEmpleadoPila>> {
  return ejecutar(() => detalle(anio, mes, empleadoId));
}
export async function guardarBorradorLineaAction(anio: number, mes: number, empleadoId: number, lineaId: number, campos: Record<string, string>): Promise<ActionResult<DetalleEmpleadoPila>> {
  return ejecutar(async () => (await borradorRepository.guardarDesdeLinea(anio, mes, empleadoId, lineaId, campos), detalle(anio, mes, empleadoId)));
}
export async function crearLineaBorradorAction(anio: number, mes: number, empleadoId: number, campos: Record<string, string>): Promise<ActionResult<DetalleEmpleadoPila>> {
  return ejecutar(async () => (await borradorRepository.crear(anio, mes, empleadoId, campos), detalle(anio, mes, empleadoId)));
}
export async function copiarLineaBorradorAction(anio: number, mes: number, empleadoId: number, lineaId: number): Promise<ActionResult<DetalleEmpleadoPila>> {
  return ejecutar(async () => (await borradorRepository.copiar(anio, mes, empleadoId, lineaId), detalle(anio, mes, empleadoId)));
}
export async function eliminarBorradorAction(id: number): Promise<ActionResult<IRevisionBorradores>> {
  return ejecutar(async () => (await borradorRepository.eliminar(id), borradorRepository.revision()));
}
export async function aprobarBorradorAction(id: number): Promise<ActionResult<IRevisionBorradores>> {
  return ejecutar(async () => (await borradorRepository.aprobar(id), borradorRepository.revision()));
}
export async function desaprobarBorradorAction(id: number): Promise<ActionResult<IRevisionBorradores>> {
  return ejecutar(async () => (await borradorRepository.desaprobar(id), borradorRepository.revision()));
}
