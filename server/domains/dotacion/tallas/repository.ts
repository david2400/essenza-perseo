import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { tallasPerseo } from "./perseo";
import type { IEmpleadoDotacion, IFilaCargueTallas, ITallasEmpleado, ITipoArticuloDotacion } from "./types";

/**
 * Tallas de empleados para dotación. PERSEO_DEMO=true: datos en memoria; si no, perseo.ts.
 * El cargue masivo valida cada fila (cédula inscrita y talla por tipo de artículo) y guarda empleado por empleado.
 */
const NO_APLICA = "NO-APLICA";
const TIPOS: ITipoArticuloDotacion[] = [
  { id: 1, nombre: "Camisa / blusa", claseTalla: "LETRA" },
  { id: 2, nombre: "Pantalón", claseTalla: "NUMERO" },
  { id: 3, nombre: "Calzado", claseTalla: "NUMERO" },
  { id: 4, nombre: "Bata antifluido", claseTalla: "LETRA" },
  { id: 5, nombre: "Gorro", claseTalla: NO_APLICA },
];
const tallasDemo = new Map<number, ITallasEmpleado>(
  ACTIVOS.slice(0, 60).map((e, i) => [
    e.id,
    {
      empleadoId: e.id,
      recibeDotacion: i % 5 !== 0,
      tallas: i % 7 === 3 ? [] : TIPOS.filter((t) => t.claseTalla !== NO_APLICA).map((t) => ({ tipoArticuloId: t.id, tipoArticulo: t.nombre, claseTalla: t.claseTalla, talla: t.claseTalla === "LETRA" ? ["S", "M", "L"][i % 3]! : String(t.id === 3 ? 36 + (i % 7) : 8 + 2 * (i % 6)) })),
    },
  ]),
);

export const tallasRepository = {
  async tiposArticulo(): Promise<ITipoArticuloDotacion[]> {
    if (!modoDemo()) return tallasPerseo.tiposArticulo();
    return TIPOS;
  },
  async empleados(unidadId: number | null, areaId: number | null): Promise<IEmpleadoDotacion[]> {
    if (!modoDemo()) return tallasPerseo.empleados(unidadId, areaId);
    return ACTIVOS.slice(0, 60).map((e) => ({ empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, unidad: e.unidad, area: e.area, baseSalarial: "SF", recibeDotacion: tallasDemo.get(e.id)?.recibeDotacion ?? false }));
  },
  async tallas(empleadoId: number): Promise<ITallasEmpleado> {
    if (!modoDemo()) return tallasPerseo.tallas(empleadoId);
    return tallasDemo.get(empleadoId) ?? { empleadoId, recibeDotacion: false, tallas: [] };
  },
  async guardar(empleadoId: number, recibeDotacion: boolean, tallas: { tipoArticuloId: number; talla: string }[]): Promise<ITallasEmpleado> {
    if (!modoDemo()) return tallasPerseo.guardar(empleadoId, recibeDotacion, tallas);
    const t: ITallasEmpleado = {
      empleadoId,
      recibeDotacion,
      tallas: tallas.filter((x) => x.talla.trim()).map((x) => {
        const tipo = TIPOS.find((y) => y.id === x.tipoArticuloId)!;
        return { tipoArticuloId: tipo.id, tipoArticulo: tipo.nombre, claseTalla: tipo.claseTalla, talla: x.talla.trim().toUpperCase() };
      }),
    };
    tallasDemo.set(empleadoId, t);
    return t;
  },
  async eliminar(empleadoId: number): Promise<void> {
    if (!modoDemo()) return tallasPerseo.eliminar(empleadoId);
    tallasDemo.delete(empleadoId);
  },
  async buscarPorDocumento(documento: string): Promise<{ empleadoId: number; cedula: string }[]> {
    if (!modoDemo()) return tallasPerseo.inscritos(documento);
    return ACTIVOS.filter((e) => e.cedula.startsWith(documento.trim())).slice(0, 20).map((e) => ({ empleadoId: e.id, cedula: e.cedula }));
  },
  async validarCargue(contenido: string, separador: "," | ";"): Promise<IFilaCargueTallas[]> {
    const tipos = (await this.tiposArticulo()).filter((t) => t.claseTalla !== NO_APLICA);
    const lineas = contenido.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const datos = /^c[eé]dula/i.test(lineas[0] ?? "") ? lineas.slice(1) : lineas;
    if (!datos.length) throw new ServerApiError({ message: "El archivo no tiene filas.", status: 400 });
    const porCedula = modoDemo() ? new Map(ACTIVOS.map((e) => [e.cedula, e.id])) : await tallasPerseo.porCedula();
    return datos.map((l, i) => {
      const c = l.split(separador).map((x) => x.trim());
      const cedula = c[0] ?? "";
      const empleadoId = porCedula.get(cedula) ?? null;
      const error = c.length !== tipos.length + 1 ? `Se esperaban ${tipos.length + 1} columnas y hay ${c.length}` : empleadoId == null ? "Cédula no encontrada" : null;
      return { fila: i + 1, cedula, empleadoId, tallas: tipos.map((t, j) => ({ tipoArticuloId: t.id, talla: c[j + 1] ?? "" })), error };
    });
  },
  async cargar(filas: IFilaCargueTallas[]): Promise<number> {
    const validas = filas.filter((f) => !f.error && f.empleadoId != null);
    for (const f of validas) await this.guardar(f.empleadoId!, true, f.tallas);
    return validas.length;
  },
};
