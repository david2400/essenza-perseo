"use server";

import { cambiarEstadoAspiranteAction, eliminarAspiranteAction, guardarAspiranteAction } from "@/server/domains/gestion-humana/aspirantes";
import type { EstadoAspirante, IAspiranteForm } from "@/server/domains/gestion-humana/aspirantes";

export async function cambiarEstadoAspiranteServerAction(id: number, estado: EstadoAspirante) {
  return cambiarEstadoAspiranteAction(id, estado);
}

export async function eliminarAspiranteServerAction(id: number) {
  return eliminarAspiranteAction(id);
}

export async function guardarAspiranteServerAction(form: IAspiranteForm) {
  return guardarAspiranteAction(form);
}
