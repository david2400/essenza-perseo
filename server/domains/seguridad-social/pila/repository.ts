import "server-only";

import { APORTES_PILA } from "@/server/demo/obligaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IResumenPila } from "./types";

/** Aportes PILA por administradora (planillas E y K). */
const estados = new Map<string, IResumenPila["estado"]>([["2026-11-E", "Pagada"], ["2026-11-K", "Pagada"]]);

export const pilaRepository = {
  async resumen(anio: number, mes: number, planilla: "E" | "K"): Promise<IResumenPila> {
    const factor = planilla === "K" ? 0.06 : 1;
    const administradoras = APORTES_PILA.filter((a) => planilla === "E" || a.subsistema === "Salud" || a.subsistema === "ARL").map((a) => ({ ...a, afiliados: Math.max(1, Math.round(a.afiliados * factor)), aporte: Math.round(a.aporte * factor) }));
    return {
      anio,
      mes,
      planilla,
      estado: estados.get(`${anio}-${mes}-${planilla}`) ?? "Sin procesar",
      administradoras,
      alertas: planilla === "E" ? [{ texto: "Sin aportes ARL", cantidad: 2 }, { texto: "Sin aportes salud", cantidad: 1 }] : [],
    };
  },
  async procesar(anio: number, mes: number, planilla: "E" | "K"): Promise<IResumenPila> {
    const k = `${anio}-${mes}-${planilla}`;
    if (estados.get(k) === "Pagada") throw new ServerApiError({ message: "La planilla del periodo ya fue pagada.", status: 409 });
    estados.set(k, "Procesada");
    return pilaRepository.resumen(anio, mes, planilla);
  },
};
