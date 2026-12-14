"use server";

import { saldoCesantiasAction, registrarAnticipoAction } from "@/server/domains/prestaciones/anticipos";
import type { IAnticipo, IAnticipoForm, ISaldoCesantias } from "@/server/domains/prestaciones/anticipos";

export async function saldoCesantiasServerAction(empleadoId: number) {
  return saldoCesantiasAction(empleadoId);
}

export async function registrarAnticipoServerAction(f: IAnticipoForm) {
  return registrarAnticipoAction(f);
}
