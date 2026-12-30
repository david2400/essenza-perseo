import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { calcularViatico } from "./calculo";
import { viaticoPerseo } from "./perseo";
import type { IJerarquiaViatico, IParametroViatico, IResumenViatico, ISolicitudViatico, ISolicitudViaticoForm, IUbicacion, TipoVoBoViatico } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Solicitudes de viáticos, VoBo de jefe de área, jefe de unidad y nómina, y tarifas por jerarquía.
 * PERSEO_DEMO=true: datos en memoria con las mismas reglas; si no, perseo.ts.
 */
const DEPARTAMENTOS: IUbicacion[] = [
  { id: 63, nombre: "Quindío" }, { id: 66, nombre: "Risaralda" }, { id: 17, nombre: "Caldas" }, { id: 5, nombre: "Antioquia" }, { id: 11, nombre: "Bogotá D.C." }, { id: 76, nombre: "Valle del Cauca" },
];
const MUNICIPIOS: Record<number, IUbicacion[]> = {
  63: [{ id: 1, nombre: "Armenia" }, { id: 130, nombre: "Calarcá" }, { id: 401, nombre: "La Tebaida" }],
  66: [{ id: 1, nombre: "Pereira" }, { id: 170, nombre: "Dosquebradas" }],
  17: [{ id: 1, nombre: "Manizales" }],
  5: [{ id: 1, nombre: "Medellín" }, { id: 360, nombre: "Itagüí" }],
  11: [{ id: 1, nombre: "Bogotá D.C." }],
  76: [{ id: 1, nombre: "Cali" }, { id: 111, nombre: "Buga" }],
};

let parametros: IParametroViatico[] = [1, 2, 3, 4].map((j) => {
  const f = [1.6, 1.3, 1.1, 1][j - 1]!;
  return {
    id: j, jerarquia: j, alojamiento: Math.round(180_000 * f), representacion: Math.round(35_000 * f), transporteTerminal: 25_000, transporteAereo: 60_000,
    recorridoPromedio: 45_000, desayuno: Math.round(18_000 * f), almuerzo: Math.round(28_000 * f), cena: Math.round(26_000 * f),
    tarifasRuta: [{ departamento: "05", ciudad: "001", valor: 120_000 }, { departamento: "11", ciudad: "001", valor: 150_000 }],
  };
});
const jerarquiaDe = (cargo: string) => (/director|gerente/i.test(cargo) ? 1 : /jefe|coordinador/i.test(cargo) ? 2 : /profesional|médic|contador|analista|psic/i.test(cargo) ? 3 : 4);
const ETIQUETAS = ["", "Directivo", "Jefatura", "Profesional", "Técnico / operativo"];
const jefes = [ACTIVOS[0]!, ACTIVOS[1]!] as const;

function jerarquiaDemo(empleadoId: number): IJerarquiaViatico {
  const e = ACTIVOS.find((x) => x.id === empleadoId);
  if (!e) throw new ServerApiError({ message: "El funcionario no está activo.", status: 404 });
  const j = jerarquiaDe(e.cargo);
  return { empleadoId, jerarquia: j, etiqueta: ETIQUETAS[j]!, jefeAreaId: jefes[0].id, jefeArea: jefes[0].nombre, jefeUnidadId: jefes[1].id, jefeUnidad: jefes[1].nombre, parametros: parametros.find((p) => p.jerarquia === j) ?? null };
}

function construir(id: number, f: ISolicitudViaticoForm, previa?: ISolicitudViatico): ISolicitudViatico {
  const h = jerarquiaDemo(f.empleadoId);
  if (!h.parametros) throw new ServerApiError({ message: `No hay parámetros de viáticos para la jerarquía ${h.jerarquia}`, status: 400 });
  if (f.fechaRegreso < f.fechaSalida) throw new ServerApiError({ message: "La fecha de regreso no puede ser anterior a la de salida", status: 400 });
  const c = calcularViatico(f, h.parametros);
  const e = ACTIVOS.find((x) => x.id === f.empleadoId)!;
  return {
    ...f, id, cedula: e.cedula, nombre: e.nombre, jerarquia: h.jerarquia, jefeAreaId: h.jefeAreaId, jefeUnidadId: h.jefeUnidadId, detalles: c.detalles,
    valorTransporte1: c.valorTransporte1, valorTransporte2: c.valorTransporte2, valorDesayunos: c.valorDesayunos, valorAlmuerzos: c.valorAlmuerzos, valorCenas: c.valorCenas,
    imprevistos: c.dias, valorImprevistos: c.valorImprevistos, totalNomina: c.totalNomina, total: c.total, estado: previa?.estado ?? "P",
    vobos: previa?.vobos ?? { jefeArea: null, jefeUnidad: null, nomina: null }, creadoPor: previa?.creadoPor ?? "demo",
  };
}

let solicitudes: ISolicitudViatico[] = ACTIVOS.slice(4, 10).map((e, i) => {
  const s = construir(i + 1, {
    empleadoId: e.id, motivo: ["Capacitación Supersubsidio", "Comité regional de cajas", "Auditoría sede Pereira", "Feria de servicios", "Visita a proveedor", "Congreso de salud"][i]!,
    observaciones: "", fechaSalida: `2026-12-${String(8 + i * 2).padStart(2, "0")}`, horaSalida: "06:00", fechaRegreso: `2026-12-${String(9 + i * 2).padStart(2, "0")}`, horaRegreso: "19:00",
    destinoDepartamento: [11, 5, 66, 76, 17, 11][i]!, destinoCiudad: [1, 1, 1, 1, 1, 1][i]!,
    necesidades: i % 2 ? ["intermunicipal", "alimentacion"] : ["aereo", "alojamiento", "alimentacion"], desayunos: 1, almuerzos: 2, cenas: 1,
    transporte1: i % 2 ? "c-t" : "c-a", transporte2: i % 2 ? "t-c" : "a-c",
    detalles: i % 2
      ? [{ tipo: "intermunicipal", origenDepartamento: 63, origenCiudad: 1, destinoDepartamento: 66, destinoCiudad: 1, origen: "", destino: "", dias: null, noches: null, valor: 32_000 }]
      : [{ tipo: "aereo", origenDepartamento: 63, origenCiudad: 1, destinoDepartamento: 11, destinoCiudad: 1, origen: "", destino: "", dias: null, noches: null, valor: 420_000 }, { tipo: "alojamiento", origenDepartamento: null, origenCiudad: null, destinoDepartamento: null, destinoCiudad: null, origen: "", destino: "", dias: 2, noches: 1, valor: 210_000 }],
  });
  const vobos = { jefeArea: i < 4 ? "jefe.area 2026-12-05" : null, jefeUnidad: i < 2 ? "jefe.unidad 2026-12-06" : null, nomina: i < 1 ? "nomina 2026-12-07" : null };
  return { ...s, vobos, estado: vobos.nomina ? "A" : "P" };
});

const resumen = (s: ISolicitudViatico): IResumenViatico => {
  const suma = (t: string) => s.detalles.filter((d) => d.tipo === t).reduce((x, d) => x + d.valor, 0);
  return {
    id: s.id, empleadoId: s.empleadoId, cedula: s.cedula, nombre: s.nombre, destinoDepartamento: s.destinoDepartamento, destinoCiudad: s.destinoCiudad, fechaSalida: s.fechaSalida, fechaRegreso: s.fechaRegreso,
    aereo: suma("aereo"), intermunicipal: suma("intermunicipal"), municipal: suma("municipal"), recorrido: suma("recorrido"), alojamiento: suma("alojamiento"), otros: suma("otros"),
    transporteLocal: s.valorTransporte1 + s.valorTransporte2, alimentacion: s.valorDesayunos + s.valorAlmuerzos + s.valorCenas, imprevistos: s.valorImprevistos,
    total: s.total, totalNomina: s.totalNomina, estado: s.estado, vobos: s.vobos, jefeAreaId: s.jefeAreaId, jefeUnidadId: s.jefeUnidadId,
  };
};
const buscar = (id: number) => {
  const s = solicitudes.find((x) => x.id === id);
  if (!s) throw new ServerApiError({ message: "La solicitud no existe.", status: 404 });
  return s;
};
const reemplazar = (s: ISolicitudViatico) => ((solicitudes = solicitudes.map((x) => (x.id === s.id ? s : x))), s);

export const viaticoRepository = {
  async departamentos(): Promise<IUbicacion[]> {
    if (!modoDemo()) return viaticoPerseo.departamentos();
    return DEPARTAMENTOS;
  },
  async municipios(departamento: number): Promise<IUbicacion[]> {
    if (!modoDemo()) return viaticoPerseo.municipios(departamento);
    return MUNICIPIOS[departamento] ?? [];
  },
  async jerarquia(empleadoId: number): Promise<IJerarquiaViatico> {
    if (!modoDemo()) return viaticoPerseo.jerarquia(empleadoId);
    return jerarquiaDemo(empleadoId);
  },
  async listar(estado: "P" | "A" | "T", desde: string | null): Promise<IResumenViatico[]> {
    if (!modoDemo()) return viaticoPerseo.listar(estado, desde);
    return solicitudes.filter((s) => (estado === "T" || s.estado === estado) && (!desde || s.fechaSalida >= desde)).map(resumen).sort((a, b) => b.id - a.id);
  },
  async obtener(id: number): Promise<ISolicitudViatico> {
    if (!modoDemo()) return viaticoPerseo.obtener(id);
    return buscar(id);
  },
  async crear(f: ISolicitudViaticoForm): Promise<ISolicitudViatico> {
    if (!modoDemo()) return viaticoPerseo.crear(f);
    const s = construir(Math.max(0, ...solicitudes.map((x) => x.id)) + 1, f);
    solicitudes = [...solicitudes, s];
    return s;
  },
  async actualizar(id: number, f: ISolicitudViaticoForm): Promise<ISolicitudViatico> {
    if (!modoDemo()) return viaticoPerseo.actualizar(id, f);
    const previa = buscar(id);
    if (previa.vobos.jefeArea || previa.vobos.jefeUnidad || previa.vobos.nomina) throw new ServerApiError({ message: "La solicitud ya tiene VoBo y no se puede modificar.", status: 409 });
    return reemplazar(construir(id, f, previa));
  },
  async vobo(id: number, tipo: TipoVoBoViatico, dar: boolean): Promise<ISolicitudViatico> {
    if (!modoDemo()) return viaticoPerseo.vobo(id, tipo, dar);
    const s = buscar(id);
    const campo = ({ A: "jefeArea", U: "jefeUnidad", N: "nomina" } as const)[tipo];
    if (dar && tipo === "N" && !s.vobos.jefeArea) throw new ServerApiError({ message: "Falta el VoBo del jefe del área", status: 409 });
    if (dar && s.vobos[campo]) throw new ServerApiError({ message: "Ese VoBo ya fue dado.", status: 409 });
    const vobos = { ...s.vobos, [campo]: dar ? `demo ${hoyColombia()}` : null };
    return reemplazar({ ...s, vobos, estado: vobos.nomina ? "A" : "P" });
  },
  async parametros(): Promise<IParametroViatico[]> {
    if (!modoDemo()) return viaticoPerseo.parametros();
    return parametros;
  },
  async guardarParametro(p: IParametroViatico): Promise<IParametroViatico> {
    if (!modoDemo()) return viaticoPerseo.guardarParametro(p);
    const existente = parametros.find((x) => x.jerarquia === p.jerarquia);
    const nuevo = { ...p, id: existente?.id ?? Math.max(0, ...parametros.map((x) => x.id ?? 0)) + 1 };
    parametros = existente ? parametros.map((x) => (x.jerarquia === p.jerarquia ? nuevo : x)) : [...parametros, nuevo].sort((a, b) => a.jerarquia - b.jerarquia);
    return nuevo;
  },
};
