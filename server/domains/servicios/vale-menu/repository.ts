import "server-only";

import { ACTIVOS, CENTROS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen } from "@/server/domains/gestion-humana/empleados";
import { ServerApiError } from "@/server/lib/types";
import { novedadesMenuPerseo, valeMenuPerseo } from "./perseo";
import type {
  ICategoriaMenu,
  IConsultaNovedadesMenu,
  IFilaNovedadMenu,
  IFiltroNovedadesMenu,
  IResultadoNovedadesMenu,
  ICentroMenu,
  IEmpleadoMenu,
  IParametroContableMenu,
  IReporteEntregasMenu,
  IReporteExternosMenu,
  IResultadoCausacionMenu,
  IValeMenu,
} from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Vale menú: autorización por días, entrega en el restaurante, contabilización y reportes.
 * PERSEO_DEMO=true: datos en memoria con las mismas reglas del PHP; si no, perseo.ts.
 */
const SMLV = 1_750_905;
const MENU_1 = 6_500;
const MENU_2 = 9_800;
const hoy = hoyColombia;
const centrosDemo: ICentroMenu[] = CENTROS.map((c) => ({ codigo: c.codigo, nombre: c.nombre, subcentros: c.subcentros.map((s, i) => ({ codigo: `${c.codigo}${String(i + 1).padStart(3, "0")}`, nombre: s })) }));

let secuencia = 1000;
let vales: IValeMenu[] = ACTIVOS.slice(0, 12).flatMap((e, i) =>
  [1, 2, 3, 4, 5, 9, 10, 11].map((d) => {
    const fecha = `2026-12-${String(d + (i % 3)).padStart(2, "0")}`;
    const entregado = fecha < hoy();
    return {
      id: ++secuencia, empleadoId: e.id, cedula: e.cedula, centro: centrosDemo[i % centrosDemo.length]!.codigo, subcentro: centrosDemo[i % centrosDemo.length]!.subcentros[0]!.codigo,
      valor: entregado ? (e.salario / SMLV <= 2 ? MENU_1 : MENU_2) : 0, observacion: "", estado: entregado ? "E" : "A", fecha,
      entregadoPor: entregado ? "restaurante.caja1" : "", entregadoEn: entregado ? `${fecha}T12:15:00` : "", novedadId: null, causado: false,
      tipoEmpleado: "E", creadoPor: "gh.autoriza",
    } satisfies IValeMenu;
  }),
);
let parametros: IParametroContableMenu[] = centrosDemo.map((c, i) => ({ id: i + 1, cuenta: "51053001", contrapartida: "13809501", centro: c.codigo, subcentro: "", descripcion: `Vale menú ${c.nombre}`, activo: true }));

const empleado = (id: number) => {
  const e = ACTIVOS.find((x) => x.id === id);
  if (!e) throw new ServerApiError({ message: "Verificar con nómina. El funcionario no está activo.", status: 404 });
  return e;
};
const categoriaDemo = (id: number): ICategoriaMenu => {
  const e = empleado(id);
  const salariosMinimos = Math.round((e.salario / SMLV) * 100) / 100;
  return { valor: salariosMinimos <= 2 ? MENU_1 : MENU_2, salariosMinimos, salario: e.salario, valorAlmuerzo: 14_000 };
};

export const valeMenuRepository = {
  async empleados(): Promise<IEmpleadoMenu[]> {
    // La lista sale de empleados activos; en perseo_java la autorización valida que el empleado esté activo.
    return (await getEmpleadosResumen()).filter((e) => e.estado === "Activo").map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  },
  async centros(): Promise<ICentroMenu[]> {
    if (!modoDemo()) return valeMenuPerseo.centros();
    return centrosDemo;
  },
  async vales(empleadoId: number, anio: number, mes: number): Promise<IValeMenu[]> {
    if (!modoDemo()) return valeMenuPerseo.vales(empleadoId, anio, mes);
    const prefijo = `${anio}-${String(mes).padStart(2, "0")}`;
    return vales.filter((v) => v.empleadoId === empleadoId && v.estado !== "I" && v.fecha.startsWith(prefijo));
  },
  async categoria(empleadoId: number): Promise<ICategoriaMenu> {
    if (!modoDemo()) return valeMenuPerseo.categoria(empleadoId);
    return categoriaDemo(empleadoId);
  },
  async autorizar(empleadoId: number, fechas: string[], centro: string, subcentro: string, observacion: string): Promise<number> {
    if (!modoDemo()) return valeMenuPerseo.autorizar(empleadoId, fechas, centro, subcentro, observacion);
    const e = empleado(empleadoId);
    if (!fechas.length) throw new ServerApiError({ message: "Debe marcar mínimo una fecha", status: 400 });
    if (vales.some((v) => v.empleadoId === empleadoId && v.estado !== "I" && fechas.includes(v.fecha)))
      throw new ServerApiError({ message: "El funcionario ya se encuentra con un vale de menú autorizado para este día", status: 409 });
    for (const fecha of new Set(fechas))
      vales.push({ id: ++secuencia, empleadoId, cedula: e.cedula, centro, subcentro, valor: 0, observacion, estado: "A", fecha, entregadoPor: "", entregadoEn: "", novedadId: null, causado: false, tipoEmpleado: "E", creadoPor: "demo" });
    return new Set(fechas).size;
  },
  async anular(id: number): Promise<void> {
    if (!modoDemo()) return valeMenuPerseo.anular(id);
    const v = vales.find((x) => x.id === id);
    if (!v || v.estado !== "A") throw new ServerApiError({ message: "Solo se pueden anular vales autorizados sin entregar.", status: 409 });
    vales = vales.map((x) => (x.id === id ? { ...x, estado: "I" } : x));
  },
  async entregar(empleadoId: number, fecha: string | null): Promise<IValeMenu> {
    if (!modoDemo()) return valeMenuPerseo.entregar(empleadoId, fecha);
    const dia = fecha || hoy();
    const disponibles = vales.filter((v) => v.empleadoId === empleadoId && v.estado === "A" && v.fecha === dia);
    if (disponibles.length !== 1) throw new ServerApiError({ message: "No hay vales disponibles", status: 409 });
    const v: IValeMenu = { ...disponibles[0]!, estado: "E", valor: categoriaDemo(empleadoId).valor, entregadoPor: "demo", entregadoEn: new Date().toISOString() };
    vales = vales.map((x) => (x.id === v.id ? v : x));
    return v;
  },
  async cancelarEntrega(id: number): Promise<void> {
    if (!modoDemo()) return valeMenuPerseo.cancelarEntrega(id);
    vales = vales.map((x) => (x.id === id ? { ...x, estado: "I", novedadId: 0, causado: false } : x));
  },
  async entregasHoy(): Promise<IValeMenu[]> {
    if (!modoDemo()) return valeMenuPerseo.entregasHoy();
    return vales.filter((v) => v.estado === "E" && v.fecha === hoy());
  },
  async parametros(): Promise<IParametroContableMenu[]> {
    if (!modoDemo()) return valeMenuPerseo.parametros();
    return parametros;
  },
  async guardarParametro(p: IParametroContableMenu): Promise<IParametroContableMenu> {
    if (!modoDemo()) return valeMenuPerseo.guardarParametro(p);
    if (!p.cuenta.trim()) throw new ServerApiError({ message: "La cuenta es obligatoria.", status: 400 });
    const nuevo = { ...p, id: p.id ?? Math.max(0, ...parametros.map((x) => x.id ?? 0)) + 1 };
    parametros = p.id == null ? [...parametros, nuevo] : parametros.map((x) => (x.id === p.id ? nuevo : x));
    return nuevo;
  },
  async inactivarParametro(id: number): Promise<void> {
    if (!modoDemo()) return valeMenuPerseo.inactivarParametro(id);
    parametros = parametros.map((x) => (x.id === id ? { ...x, activo: false } : x));
  },
  async causar(desde: string, hasta: string): Promise<IResultadoCausacionMenu> {
    if (!modoDemo()) return valeMenuPerseo.causar(desde, hasta);
    const sel = vales.filter((v) => v.estado === "E" && !v.causado && v.fecha >= desde && v.fecha <= hasta);
    if (!sel.length) throw new ServerApiError({ message: "No hay vales entregados sin causar en el rango.", status: 404 });
    vales = vales.map((v) => (sel.includes(v) ? { ...v, causado: true } : v));
    const total = sel.reduce((s, v) => s + v.valor, 0);
    return { encabezadoId: 1, vales: sel.length, debito: total, credito: total, sinEquivalencia: 0, resultadoSiesa: "Simulado (modo demo)" };
  },
  async externos(desde: string, hasta: string): Promise<IResultadoCausacionMenu> {
    if (!modoDemo()) return valeMenuPerseo.externos(desde, hasta);
    return { encabezadoId: null, vales: 0, debito: 0, credito: 0, sinEquivalencia: 0, resultadoSiesa: `Sin vales de externos causados entre ${desde} y ${hasta} (modo demo)` };
  },
  async reporteEntregas(meses: number[], fecha: string | null): Promise<IReporteEntregasMenu[]> {
    if (!modoDemo()) return valeMenuPerseo.reporteEntregas(meses, fecha);
    const grupos = new Map<string, IReporteEntregasMenu>();
    for (const v of vales.filter((x) => x.estado === "E" && meses.includes(Number(x.fecha.slice(5, 7))) && (!fecha || x.fecha === fecha))) {
      const categoria = v.valor === MENU_1 ? "Menú 1" : "Menú 2";
      const k = `${v.fecha}|${categoria}|${v.centro}|${v.subcentro}`;
      const g = grupos.get(k) ?? { fecha: v.fecha, categoria, centro: v.centro, subcentro: v.subcentro, valor: 0, cantidad: 0 };
      grupos.set(k, { ...g, valor: g.valor + v.valor, cantidad: g.cantidad + 1 });
    }
    return [...grupos.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
  },
  async reporteExternos(meses: number[]): Promise<IReporteExternosMenu[]> {
    if (!modoDemo()) return valeMenuPerseo.reporteExternos(meses);
    return [];
  },
};

/** Vales que entran al informe de NovedadesMenu: sin novedad y con el filtro (el rango solo si vienen las dos fechas). */
const filtrarNovedad = (f: IFiltroNovedadesMenu) =>
  vales.filter(
    (v) =>
      v.novedadId === null &&
      f.centros.includes(v.centro) &&
      (!f.subcentros.length || f.subcentros.includes(v.subcentro)) &&
      (!f.estados.length || f.estados.includes(v.estado)) &&
      (!f.desde || !f.hasta || (v.fecha >= f.desde && v.fecha <= f.hasta)),
  );
const ISO = /^\d{4}-\d{2}-\d{2}$/;
let novedadDemo = 5000;

export const novedadesMenuRepository = {
  async centros(): Promise<string[]> {
    if (!modoDemo()) return novedadesMenuPerseo.centros();
    return centrosDemo.map((c) => c.codigo);
  },
  async subcentros(centros: string[]): Promise<{ centro: string; subcentro: string }[]> {
    if (!modoDemo()) return novedadesMenuPerseo.subcentros(centros);
    return centrosDemo.filter((c) => centros.includes(c.codigo)).flatMap((c) => c.subcentros.map((s) => ({ centro: c.codigo, subcentro: s.codigo })));
  },
  async consultar(f: IFiltroNovedadesMenu): Promise<IConsultaNovedadesMenu> {
    if (!f.centros.length) throw new ServerApiError({ message: "Seleccione al menos un centro.", status: 400 });
    if (!modoDemo()) return novedadesMenuPerseo.consultar(f);
    const xs = filtrarNovedad(f);
    const fila = (v: IValeMenu): IFilaNovedadMenu => {
      const e = ACTIVOS.find((a) => a.id === v.empleadoId);
      return { cantidad: null, empleadoId: v.empleadoId, cedula: v.cedula, nombre: e?.nombre ?? "", cargo: e?.cargo ?? "", centro: v.centro, subcentro: v.subcentro, fecha: v.fecha, valor: v.valor, estado: v.estado, observacion: v.observacion, causado: v.causado, tipoEmpleado: v.tipoEmpleado };
    };
    const puedeGrabar = xs.length > 0 && f.estados.length === 1 && f.estados[0] === "E" && xs.every((v) => v.causado);
    if (!f.estados.length) return { agrupado: false, puedeGrabar: false, filas: xs.sort((a, b) => b.fecha.localeCompare(a.fecha)).map(fila) };
    const g = new Map<string, IFilaNovedadMenu>();
    for (const v of xs) {
      const k = [v.empleadoId, v.subcentro, v.valor, v.estado, v.observacion, v.causado].join("|");
      const a = g.get(k) ?? { ...fila(v), fecha: null, cantidad: 0, valor: 0 };
      g.set(k, { ...a, cantidad: (a.cantidad ?? 0) + 1, valor: a.valor + v.valor });
    }
    return { agrupado: true, puedeGrabar, filas: [...g.values()].sort((a, b) => b.nombre.localeCompare(a.nombre)) };
  },
  async grabar(f: IFiltroNovedadesMenu, fechaNovedad: string): Promise<IResultadoNovedadesMenu> {
    if (!f.centros.length) throw new ServerApiError({ message: "Seleccione al menos un centro.", status: 400 });
    if (!ISO.test(f.desde) || !ISO.test(f.hasta) || !ISO.test(fechaNovedad)) throw new ServerApiError({ message: "Las fechas inicial, final y de la novedad son obligatorias.", status: 400 });
    if (!modoDemo()) return novedadesMenuPerseo.grabar(f, fechaNovedad);
    const sel = filtrarNovedad({ ...f, estados: ["E"] }).filter((v) => v.causado && v.tipoEmpleado !== "2");
    if (!sel.length) throw new ServerApiError({ message: "No hay vales entregados y causados para grabar.", status: 404 });
    const porEmpleado = new Map<number, number>();
    sel.forEach((v) => porEmpleado.set(v.empleadoId, (porEmpleado.get(v.empleadoId) ?? 0) + v.valor));
    const novedades = [...porEmpleado.entries()].map(([empleadoId, valor]) => ({ empleadoId, cedula: sel.find((v) => v.empleadoId === empleadoId)!.cedula, novedadId: ++novedadDemo, valor: Math.trunc(valor), cuota: Math.ceil(valor / 2), cuotas: 2 }));
    // Como el PHP: marca todos los vales pendientes (E y causados) de esos empleados, no solo los del filtro.
    let marcados = 0;
    vales = vales.map((v) => {
      const nov = novedades.find((x) => x.empleadoId === v.empleadoId);
      if (nov && v.novedadId === null && v.estado === "E" && v.causado) {
        marcados++;
        return { ...v, novedadId: nov.novedadId };
      }
      return v;
    });
    const total = novedades.reduce((s, x) => s + x.valor, 0);
    return { novedades, valesMarcados: marcados, externos: 0, encabezadoId: 1, debito: total, credito: total, sinEquivalencia: 0, resultadoSiesa: "Simulado (modo demo)" };
  },
};
