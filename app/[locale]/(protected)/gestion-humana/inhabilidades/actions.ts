"use server";

import { registrarInhabilidadAction } from "@/server/domains/gestion-humana/inhabilidades";
import type { IInhabilidadForm } from "@/server/domains/gestion-humana/inhabilidades";

export async function registrarInhabilidadServerAction(form: IInhabilidadForm) {
  return registrarInhabilidadAction(form);
}
