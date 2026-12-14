"use server";

import { guardarPuntoVentaAction, estadoPuntoVentaAction, creditosPuntosVentaAction, registrarCreditosAction, rechazarCreditoAction } from "@/server/domains/servicios/puntos-venta";
import type { ICreditoPuntoVenta, IPuntoVenta, IPuntoVentaForm } from "@/server/domains/servicios/puntos-venta";

export async function guardarPuntoVentaServerAction(f: IPuntoVentaForm) {
  return guardarPuntoVentaAction(f);
}

export async function estadoPuntoVentaServerAction(id: number, estado: "A" | "I") {
  return estadoPuntoVentaAction(id, estado);
}

export async function creditosPuntosVentaServerAction(desde: string, hasta: string) {
  return creditosPuntosVentaAction(desde, hasta);
}

export async function registrarCreditosServerAction(ids: number[]) {
  return registrarCreditosAction(ids);
}

export async function rechazarCreditoServerAction(id: number) {
  return rechazarCreditoAction(id);
}
