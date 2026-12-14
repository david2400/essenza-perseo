/** @format */

import "server-only";
import type { IEntregaDotacion, IMovimientoKardex, ITallasEmpleado, Tallas } from "@/server/domains/dotacion/types";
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

const tallasDe = (sexo: "F" | "M"): Tallas => ({
  camisa: elegir(r, ["S", "M", "L", "XL"]),
  pantalon: sexo === "F" ? elegir(r, ["6", "8", "10", "12", "14"]) : elegir(r, ["30", "32", "34", "36"]),
  calzado: String(sexo === "F" ? entre(r, 35, 39) : entre(r, 39, 43)),
  bata: elegir(r, ["S", "M", "L", "XL"]),
  chaqueta: elegir(r, ["S", "M", "L", "XL"]),
});

export const TALLAS_EMPLEADOS: ITallasEmpleado[] = ACTIVOS.map((e, i) => ({
  empleadoId: e.id,
  cedula: e.cedula,
  nombre: e.nombre,
  area: e.area,
  unidad: e.unidad,
  tipoContrato: e.tipoContrato,
  recibeDotacion: e.salario <= 2 * 1_423_500 && e.tipoContrato !== "Prestación de servicios",
  dotacion: /IPS|Urgencias|Odont|Consulta/i.test(`${e.area} ${e.subcentro}`) ? DOTACIONES[0] : /Parque|Operación/i.test(`${e.area} ${e.subcentro}`) ? DOTACIONES[2] : DOTACIONES[1],
  tallas: i % 9 === 4 ? { camisa: "", pantalon: "", calzado: "", bata: "", chaqueta: "" } : tallasDe(e.sexo),
}));

export const ENTREGAS_DOTACION: IEntregaDotacion[] = TALLAS_EMPLEADOS.filter((t) => t.recibeDotacion)
  .slice(0, 36)
  .map((t, i) => {
    const estado = i % 4 === 0 ? "Pendiente" : i % 7 === 0 ? "Parcial" : "Entregada";
    const cantidad = 3;
    return {
      id: 500 + i,
      empleadoId: t.empleadoId,
      cedula: t.cedula,
      nombre: t.nombre,
      area: t.area,
      dotacion: t.dotacion,
      cantidad,
      entregado: estado === "Entregada" ? cantidad : estado === "Parcial" ? 1 : 0,
      fechaEntrega: estado === "Pendiente" ? null : `2026-${i % 3 ? "12" : "11"}-${pad(entre(r, 1, 12))}`,
      estado,
    };
  });
