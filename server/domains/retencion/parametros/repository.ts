import "server-only";

import { PARAMETROS_RETENCION, RANGOS_RETENCION } from "@/server/demo/obligaciones";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { parametroRetencionPerseo as api } from "./perseo";
import type { INuevoRango, IParametrosRetencion, IRangoRetencion } from "./types";

let parametros: IParametrosRetencion[] = [...PARAMETROS_RETENCION];
let rangos: IRangoRetencion[] = [...RANGOS_RETENCION];
let siguiente = 1000;

const invalido = (message: string) => new ServerApiError({ message, status: 400 });
const PCT: (keyof IParametrosRetencion)[] = ["limiteDependientePct", "limiteAfcPct", "rentaTrabajoPct", "maxDescuentoPct"];

/** Validaciones del PHP: año y UVT obligatorios; los 4 porcentajes como fracción (".25"), 0 ≤ v < 1. */
function validar(p: IParametrosRetencion) {
  if (!Number.isInteger(p.anio) || p.anio < 2000 || p.anio > 2100) throw invalido("El año no es válido.");
  if (!(p.uvt > 0)) throw invalido("El valor de la UVT es obligatorio.");
  for (const k of PCT) {
    const v = p[k] as number;
    if (!(v >= 0 && v < 1)) throw invalido("Los porcentajes deben estar entre 0 y 99,99 %.");
  }
}
function validarRangos(xs: INuevoRango[]) {
  if (!xs.length) throw invalido("No hay rangos para guardar.");
  for (const r of xs) {
    if (r.desde < 0 || r.uvtAdicionales < 0 || r.hasta < r.desde) throw invalido(`Rango inválido: desde ${r.desde} hasta ${r.hasta}.`);
    if (!(r.tarifa >= 0 && r.tarifa < 1)) throw invalido("La tarifa debe estar entre 0 y 99,99 %.");
  }
}
const ordenar = (xs: IRangoRetencion[]) => [...xs].sort((a, b) => b.anio - a.anio || a.hasta - b.hasta);

/** Parámetros de retención por año y rangos de la tarifa. PERSEO_DEMO=true: en memoria; si no, perseo.ts. */
export const parametroRetencionRepository = {
  async list(): Promise<IParametrosRetencion[]> {
    if (!modoDemo()) return (await api.list()).sort((a, b) => b.anio - a.anio);
    return [...parametros].sort((a, b) => b.anio - a.anio);
  },
  async crear(p: IParametrosRetencion): Promise<IParametrosRetencion> {
    validar(p);
    if (!modoDemo()) return api.crear(p);
    if (parametros.some((x) => x.anio === p.anio)) throw new ServerApiError({ message: `Ya existen parámetros para ${p.anio}.`, status: 409 });
    parametros = [...parametros, { ...p, maxDescuentoUvt: null }];
    return { ...p, maxDescuentoUvt: null };
  },
  async actualizar(p: IParametrosRetencion): Promise<IParametrosRetencion> {
    validar(p);
    if (!modoDemo()) return api.actualizar(p);
    const actual = parametros.find((x) => x.anio === p.anio);
    if (!actual) throw new ServerApiError({ message: `No hay parámetros para ${p.anio}.`, status: 404 });
    const nuevo = { ...p, maxDescuentoUvt: actual.maxDescuentoUvt };
    parametros = parametros.map((x) => (x.anio === p.anio ? nuevo : x));
    return nuevo;
  },
  /** Como el PHP: borra el año pero no sus rangos. */
  async eliminar(anio: number): Promise<void> {
    if (!modoDemo()) return api.eliminar(anio);
    parametros = parametros.filter((x) => x.anio !== anio);
  },
  async rangos(): Promise<IRangoRetencion[]> {
    return ordenar(modoDemo() ? rangos : await api.rangos());
  },
  /** Agrega rangos al año (no reemplaza los que hay, como guardarRangos) y devuelve los del año. */
  async agregarRangos(anio: number, nuevos: INuevoRango[]): Promise<IRangoRetencion[]> {
    validarRangos(nuevos);
    if (!modoDemo()) return ordenar(await api.agregarRangos(anio, nuevos));
    rangos = [...rangos, ...nuevos.map((r) => ({ ...r, id: siguiente++, anio }))];
    return ordenar(rangos.filter((r) => r.anio === anio));
  },
  async eliminarRango(id: number): Promise<void> {
    if (!modoDemo()) return api.eliminarRango(id);
    rangos = rangos.filter((r) => r.id !== id);
  },
  async eliminarRangosAnio(anio: number): Promise<number> {
    if (!modoDemo()) return api.eliminarRangosAnio(anio);
    const antes = rangos.length;
    rangos = rangos.filter((r) => r.anio !== anio);
    return antes - rangos.length;
  },
};
