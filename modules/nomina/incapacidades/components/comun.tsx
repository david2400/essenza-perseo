"use client";

import * as React from "react";
import type { Tono } from "@/components/perseo";
import type { IAdministradora, IEmpleadoIc } from "../models/incapacidad.interface";

export interface ContextoIc {
  empleados: IEmpleadoIc[];
  administradoras: IAdministradora[];
  nombre: (empleadoId: number, cedula?: string) => string;
}
export const CtxIc = React.createContext<ContextoIc>({ empleados: [], administradoras: [], nombre: (_, c) => c ?? "" });
export const useIc = () => React.useContext(CtxIc);

/** Semáforo del PHP (bg-green / bg-yellow / bg-red) en los tonos del kit. */
export const tonoSemaforo = (color: string | null): Tono => (color === "bg-green" ? "exito" : color === "bg-yellow" ? "advertencia" : color === "bg-red" ? "peligro" : "neutro");
/** Estado de la IC: códigos PA/AB/AC de la cartera o los textos del reporte (Pagado, Con Abonos, Sin abonos). */
export const tonoEstadoIc = (e: string): Tono =>
  e === "PA" || e === "Pagado" ? "exito" : e === "AB" || e === "Con Abonos" ? "advertencia" : e === "AC" || e === "Sin abonos" ? "peligro" : "neutro";
export const ESTADO_PAGO: Record<string, string> = { G: "Grabado", C: "Cruzado", CC: "Cruzado y confirmado", I: "Anulado" };
export const opcionesAdmin = (xs: IAdministradora[]) => xs.map((a) => ({ valor: String(a.id), texto: a.nombre }));
