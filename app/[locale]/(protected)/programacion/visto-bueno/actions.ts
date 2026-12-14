"use server";

import { darVoBoAction } from "@/server/domains/programacion/visto-bueno";
import type { ITotalVoBo } from "@/server/domains/programacion/visto-bueno";

export async function darVoBoServerAction(empleadoIds: number[]) {
  return darVoBoAction(empleadoIds);
}
