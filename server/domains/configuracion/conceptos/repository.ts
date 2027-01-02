import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { ajustesConceptoPerseo } from "./perseo";
import type { IAjustesConcepto, ICampoConcepto, IPapelesConceptos } from "./types";

const si = (clave: string, grupo: string, nombre: string): ICampoConcepto => ({ clave, grupo, nombre, descripcion: "", tipo: "FLAG", maximo: null, opciones: [] });
const demo: IPapelesConceptos = {
  campos: [
    { ...si("KIND", "General", "Tipo de novedad"), tipo: "OPTION", opciones: [{ valor: "DDN", texto: "Descuento" }, { valor: "OI", texto: "Otros ingresos" }] },
    si("CONSTITUTES_SALARY", "Salario y base", "Constituye salario"),
    si("AFFECTS_PREMIUM", "Prestaciones", "Afecta la prima"),
    si("AFFECTS_SEVERANCE", "Prestaciones", "Afecta las cesantías"),
  ],
  papeles: [
    { clave: "ORDINARY_DAYS", nombre: "Días ordinarios", multiple: false, obligatorio: true, conceptos: [1] },
    { clave: "TRANSPORT_ALLOWANCE", nombre: "Auxilio de transporte", multiple: false, obligatorio: true, conceptos: [2] },
    { clave: "PREMIUM_CONCEPTS", nombre: "Conceptos de prima", multiple: true, obligatorio: false, conceptos: [40] },
  ],
  faltan: [],
};
const ajustesDemo = new Map<number, IAjustesConcepto>();
const ajusteDemo = (id: number): IAjustesConcepto =>
  ajustesDemo.get(id) ?? { id, codigo: String(id).padStart(3, "0"), nombre: "", nombreComun: null, configurado: false, reglas: {}, papeles: demo.papeles.filter((p) => p.conceptos.includes(id)).map((p) => p.clave) };

const idValido = (id: number) => {
  if (!Number.isInteger(id) || id < 1) throw new ServerApiError({ message: "Seleccione un concepto válido.", status: 400 });
};

/** Nombre, reglas y papeles de los conceptos, propios de cada empresa. */
export const ajustesConceptoRepository = {
  async papeles(): Promise<IPapelesConceptos> {
    return modoDemo() ? demo : ajustesConceptoPerseo.papeles();
  },
  async asignarPapel(clave: string, conceptos: number[]): Promise<IPapelesConceptos> {
    conceptos.forEach(idValido);
    if (!modoDemo()) return ajustesConceptoPerseo.asignarPapel(clave, conceptos);
    demo.papeles = demo.papeles.map((p) => (p.clave === clave ? { ...p, conceptos } : p));
    return { ...demo };
  },
  async ajustes(id: number): Promise<IAjustesConcepto> {
    idValido(id);
    return modoDemo() ? ajusteDemo(id) : ajustesConceptoPerseo.ajustes(id);
  },
  /** `nombre` undefined y `reglas` vacío dejan esa parte sin cambios. */
  async guardar(id: number, nombre: string | undefined, reglas: Record<string, string | null>): Promise<IAjustesConcepto> {
    idValido(id);
    if (modoDemo()) {
      const a = ajusteDemo(id);
      ajustesDemo.set(id, { ...a, configurado: true, reglas: { ...a.reglas, ...reglas } });
      return ajusteDemo(id);
    }
    // Primero las reglas: son las que el servidor puede rechazar.
    let r = Object.keys(reglas).length ? await ajustesConceptoPerseo.guardarReglas(id, reglas) : null;
    if (nombre !== undefined) r = await ajustesConceptoPerseo.renombrar(id, nombre);
    return r ?? ajustesConceptoPerseo.ajustes(id);
  },
};
