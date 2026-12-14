"use server";

import { guardarPagoTesoreriaAction, estadoPagoTesoreriaAction } from "@/server/domains/servicios/tesoreria";
import type { IPagoTesoreria, IPagoTesoreriaForm } from "@/server/domains/servicios/tesoreria";

export async function guardarPagoTesoreriaServerAction(f: IPagoTesoreriaForm) {
  return guardarPagoTesoreriaAction(f);
}

export async function estadoPagoTesoreriaServerAction(id: number, estado: "A" | "I") {
  return estadoPagoTesoreriaAction(id, estado);
}
