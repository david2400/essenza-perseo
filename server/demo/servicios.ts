/** @format */

import "server-only";
import type { ICreditoPuntoVenta, IPagoTesoreria, IPuntoVenta } from "@/server/domains/servicios/types";
import { ACTIVOS, azar, elegir, entre, redondear } from "./base";

const r = azar(6402);
const pad = (n: number) => String(n).padStart(2, "0");
const dia = (d: number, m = 12) => `2026-${pad(m)}-${pad(d)}`;

export const PAGOS_TESORERIA: IPagoTesoreria[] = Array.from({ length: 14 }, (_, i) => {
  const e = ACTIVOS[(i * 11 + 5) % ACTIVOS.length]!;
  const liq = (["Nómina", "Nómina", "Vacaciones", "Prima", "Liquidación definitiva"] as const)[i % 5]!;
  return {
    id: 1200 + i,
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    anio: 2026,
    mes: i < 9 ? 12 : 11,
    periodo: i % 2 ? "Q2" : "Q1",
    liquidacion: liq,
    valorTesoreria: redondear(entre(r, 300, 2800) * 1000, 1000),
    valorAjuste: i % 4 === 0 ? -redondear(entre(r, 10, 90) * 1000, 1000) : 0,
    observacion: elegir(r, ["Cuenta bancaria inactiva", "Pago por cheque solicitado", "Ajuste por novedad tardía", "Embargo pendiente de oficio"]),
    estado: i === 13 ? "I" : "A",
    usrCrea: "tesoreria.lmontoya",
    fecCrea: dia(entre(r, 1, 14)),
  };
});

export const PUNTOS_VENTA: IPuntoVenta[] = [
  ["Punto de venta Centro", "CAJA-01", "10.20.1.21", "pv.centro"],
  ["Punto de venta IPS Norte", "CAJA-02", "10.20.4.15", "pv.ipsnorte"],
  ["Punto de venta Calarcá", "CAJA-03", "10.21.0.30", "pv.calarca"],
  ["Punto de venta La Tebaida", "CAJA-04", "10.22.0.12", "pv.tebaida"],
  ["Punto de venta Parque Los Arrieros", "CAJA-05", "10.23.2.40", "pv.arrieros"],
  ["Punto de venta Montenegro", "CAJA-06", "10.24.0.18", "pv.montenegro"],
].map(([nombre, caja, ip, usuario], i) => ({
  id: i + 1,
  nombre: nombre!,
  caja: caja!,
  ip: ip!,
  usuario: usuario!,
  estado: i === 5 ? ("I" as const) : ("A" as const),
  ultimoPing: i === 5 ? null : `2026-12-14T${pad(i === 3 ? 6 : 10)}:${pad(10 + i * 7)}:00`,
  enLinea: i !== 3 && i !== 5,
  ultimoCredito: i === 5 ? null : `2026-12-${pad(14 - (i % 3))}T${pad(8 + i)}:${pad(5 + i * 4)}:00`,
  cntCreditos: i === 5 ? 0 : entre(r, 4, 40),
  vlrCreditos: i === 5 ? 0 : redondear(entre(r, 300, 4200) * 1000, 1000),
}));

export const CREDITOS_PUNTOS_VENTA: ICreditoPuntoVenta[] = Array.from({ length: 22 }, (_, i) => {
  const e = ACTIVOS[(i * 5 + 2) % ACTIVOS.length]!;
  return {
    id: 9000 + i,
    puntoVenta: PUNTOS_VENTA[i % 5]!.nombre,
    nroCredito: `CR-${String(52100 + i * 3)}`,
    nroFactura: `FV-${String(880400 + i * 17)}`,
    cedula: e.cedula,
    nombre: e.nombre,
    fecha: dia(entre(r, 1, 14)),
    valor: redondear(entre(r, 18, 260) * 1000, 100),
    estado: "Pendiente" as const,
  };
});
