/** @format */

import "server-only";
import type { IMovimientoKardex } from "@/server/domains/dotacion/types";
import { ACTIVOS, azar, elegir, entre } from "./base";

const r = azar(7001);
const pad = (n: number) => String(n).padStart(2, "0");

export const DOTACIONES = ["Uniforme asistencial", "Uniforme administrativo", "EPP mantenimiento"] as const;
export const ARTICULOS = [
  { articulo: "Camisa antifluido", tipo: "Asistencial", tallas: ["S", "M", "L", "XL"], valor: 48000 },
  { articulo: "Pantalón antifluido", tipo: "Asistencial", tallas: ["S", "M", "L", "XL"], valor: 52000 },
  { articulo: "Zapato clínico", tipo: "Asistencial", tallas: ["35", "36", "37", "38", "39", "40", "41", "42"], valor: 98000 },
  { articulo: "Camisa manga larga", tipo: "Administrativo", tallas: ["S", "M", "L", "XL"], valor: 62000 },
  { articulo: "Pantalón drill", tipo: "Administrativo", tallas: ["6", "8", "10", "12", "14", "32", "34", "36"], valor: 58000 },
  { articulo: "Botas de seguridad", tipo: "Protección personal", tallas: ["38", "39", "40", "41", "42", "43"], valor: 119000 },
] as const;
export const PROVEEDORES = ["Confecciones El Quindío S.A.S.", "Dotaciones Médicas de Colombia", "Calzado Industrial Armenia"] as const;

export const MOVIMIENTOS_KARDEX: IMovimientoKardex[] = (() => {
  const out: IMovimientoKardex[] = [];
  let id = 1;
  ARTICULOS.forEach((a, ai) =>
    a.tallas.forEach((t) => {
      const ent = entre(r, 20, 60);
      out.push({ id: id++, fecha: `2026-${pad(3 + (ai % 3))}-${pad(entre(r, 2, 26))}`, articulo: a.articulo, talla: t, tipo: "Entrada", cantidad: ent, valorUnitario: a.valor, documento: `FC-${4100 + ai * 7}`, tercero: PROVEEDORES[ai % 3]! });
      const sal = entre(r, 5, ent - 2);
      out.push({ id: id++, fecha: `2026-${pad(8 + (ai % 4))}-${pad(entre(r, 1, 28))}`, articulo: a.articulo, talla: t, tipo: "Salida", cantidad: sal, valorUnitario: a.valor, documento: `ENT-${2600 + id}`, tercero: "Entrega a funcionarios" });
    }),
  );
  return out;
})();


