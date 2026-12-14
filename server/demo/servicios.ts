/** @format */

import "server-only";
import type { IAutorizadoMenu, ICreditoPuntoVenta, IEntregaMenu, IPagoTesoreria, IParametroViatico, IPuntoVenta, ISolicitudViatico, TipoFuncionarioViatico } from "@/server/domains/servicios/types";
import { ACTIVOS, azar, elegir, entre, redondear } from "./base";

const r = azar(6402);
const pad = (n: number) => String(n).padStart(2, "0");
const dia = (d: number, m = 12) => `2026-${pad(m)}-${pad(d)}`;

const TIPOS: TipoFuncionarioViatico[] = ["Directivo", "Profesional", "Técnico / operativo"];
const DESTINOS = ["Bogotá", "Medellín", "Cali", "Pereira", "Manizales", "Barranquilla"];

export const tipoFuncionarioDe = (cargo: string): TipoFuncionarioViatico =>
  /director|gerente|jefe|coordinador/i.test(cargo) ? "Directivo" : /profesional|médic|enfermer|contador|analista|psic/i.test(cargo) ? "Profesional" : "Técnico / operativo";

export const PARAMETROS_VIATICOS: IParametroViatico[] = TIPOS.flatMap((t, ti) =>
  DESTINOS.map((ciudad, ci) => {
    const f = [1.4, 1.15, 1][ti]!;
    const g = ciudad === "Bogotá" || ciudad === "Medellín" ? 1.2 : 1;
    return {
      id: ti * 10 + ci + 1,
      tipoFuncionario: t,
      ciudad,
      desayuno: redondear(18000 * f * g, 1000),
      almuerzo: redondear(28000 * f * g, 1000),
      cena: redondear(25000 * f * g, 1000),
      alojamiento: redondear(190000 * f * g, 1000),
      trAeropuerto: ciudad === "Pereira" || ciudad === "Manizales" ? 0 : redondear(45000 * g, 1000),
      trTerminal: 15000,
      recorrido: redondear(30000 * g, 1000),
      representacion: ti === 0 ? 80000 : 0,
      estado: "A" as const,
    };
  }),
);

const JEFES = ["Ana María Restrepo (Dirección administrativa)", "Carlos Mario Giraldo (Subdirección de salud)", "Liliana Osorio (Talento humano)"];

export const SOLICITUDES_VIATICOS: ISolicitudViatico[] = Array.from({ length: 16 }, (_, i) => {
  const e = ACTIVOS[(i * 7 + 3) % ACTIVOS.length]!;
  const tipo = tipoFuncionarioDe(e.cargo);
  const destino = elegir(r, DESTINOS);
  const p = PARAMETROS_VIATICOS.find((x) => x.tipoFuncionario === tipo && x.ciudad === destino)!;
  const salida = entre(r, 2, 24);
  const noches = entre(r, 0, 3);
  const dias = noches + 1;
  const transporte = destino === "Pereira" || destino === "Manizales" ? "Intermunicipal" : "Aéreo";
  const aereo = transporte === "Aéreo";
  const conceptos = {
    desayuno: p.desayuno * dias,
    almuerzo: p.almuerzo * dias,
    cena: p.cena * dias,
    alojamiento: p.alojamiento * noches,
    casaAeropuerto: aereo ? p.trAeropuerto : 0,
    aeropuertoCasa: aereo ? p.trAeropuerto : 0,
    casaTerminal: aereo ? 0 : p.trTerminal,
    terminalCasa: aereo ? 0 : p.trTerminal,
    transporteLocal: p.recorrido * dias,
    imprevistos: 0,
    otros: 0,
  };
  const estado = i < 6 ? "Pendiente" : i < 14 ? "Confirmada" : "Rechazada";
  return {
    id: 410 + i,
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    cargo: e.cargo,
    tipoFuncionario: tipo,
    origen: "Armenia",
    destino,
    destinoFinal: destino,
    transporte,
    aerolinea: aereo ? elegir(r, ["Avianca", "LATAM", "Clic"]) : "",
    fecSalida: dia(salida),
    fecIngreso: dia(Math.min(salida + noches, 31)),
    motivo: elegir(r, ["Capacitación Superintendencia de Subsidio Familiar", "Asamblea Asocajas", "Auditoría de calidad IPS", "Comité regional de salud", "Visita técnica a proveedor"]),
    observaciones: "",
    jefe1: JEFES[i % 3]!,
    jefe2: JEFES[(i + 1) % 3]!,
    conceptos,
    total: Object.values(conceptos).reduce((s, v) => s + v, 0),
    estado,
    fechaSolicitud: dia(Math.max(1, salida - 5)),
    aprobo: estado === "Pendiente" ? null : JEFES[i % 3]!.split(" (")[0]!,
    fechaAutorizacion: estado === "Pendiente" ? null : dia(Math.max(1, salida - 3)),
  } satisfies ISolicitudViatico;
});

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

export const DIAS_MENU: string[] = Array.from({ length: 31 }, (_, i) => dia(i + 1)).filter((d) => {
  const w = new Date(`${d}T12:00:00`).getDay();
  return w > 0 && w < 6 && d !== dia(8) && d !== dia(25);
});

export const AUTORIZADOS_MENU: IAutorizadoMenu[] = ACTIVOS.filter((_, i) => i % 6 === 0)
  .slice(0, 18)
  .map((e, i) => ({ id: 300 + i, empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, centro: e.centro, subcentro: e.subcentro, vlrEmpleado: 6500 }));

export const ENTREGAS_MENU: IEntregaMenu[] = DIAS_MENU.filter((d) => d <= dia(14)).flatMap((d, di) =>
  AUTORIZADOS_MENU.filter((_, i) => (i + di) % 3 !== 0).map((a, i) => ({
    id: di * 100 + i + 1,
    cedula: a.cedula,
    nombre: a.nombre,
    centro: a.centro,
    fecEntrega: d,
    usrEntrega: "restaurante.caja1",
    vlrEmpleado: a.vlrEmpleado,
    estado: d <= dia(7) ? ("Novedad grabada" as const) : ("Entregado" as const),
  })),
);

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
