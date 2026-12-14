"use server";

import { ingresarInventarioAction, movimientosKardexAction, saldosDotacionAction } from "@/server/domains/dotacion/inventario";
import type { IIngresoInventarioForm, IMovimientoKardex, ISaldoArticulo } from "@/server/domains/dotacion/inventario";

export async function ingresarInventarioServerAction(f: IIngresoInventarioForm) {
  return ingresarInventarioAction(f);
}

export async function movimientosKardexServerAction(articulo: string, talla: string) {
  return movimientosKardexAction(articulo, talla);
}

export async function saldosDotacionServerAction() {
  return saldosDotacionAction();
}
