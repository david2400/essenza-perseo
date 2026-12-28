"use server";

import { crearVinculacionAction, listarVinculacionesAction } from "@/server/domains/gestion-humana/vinculaciones";
import type { INuevaVinculacion } from "@/server/domains/gestion-humana/vinculaciones";

export async function crearVinculacionServerAction(v: INuevaVinculacion) {
  return crearVinculacionAction(v);
}
export async function listarVinculacionesServerAction(propias: boolean) {
  return listarVinculacionesAction(propias);
}
