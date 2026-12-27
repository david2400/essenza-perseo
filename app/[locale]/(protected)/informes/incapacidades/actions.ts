"use server";

import { informeIcAction, poblacionIcAction, type AlcanceIc } from "@/server/domains/informes/incapacidades";

export async function informeIcServerAction(alcance: AlcanceIc) {
  return informeIcAction(alcance);
}
export async function poblacionIcServerAction(alcance: AlcanceIc, anio: number, mes: number) {
  return poblacionIcAction(alcance, anio, mes);
}
