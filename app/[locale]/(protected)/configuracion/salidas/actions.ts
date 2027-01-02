"use server";

import { guardarPerfilEmpresaAction, guardarPerfilUnidadAction, type IPerfilEmpresa, type IPerfilUnidad } from "@/server/domains/configuracion/salidas";

export async function guardarPerfilEmpresaServerAction(perfil: IPerfilEmpresa) {
  return guardarPerfilEmpresaAction(perfil);
}

export async function guardarPerfilUnidadServerAction(id: number, perfil: IPerfilUnidad) {
  return guardarPerfilUnidadAction(id, perfil);
}
