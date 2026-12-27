import "server-only";

import { ACTIVOS, UNIDADES } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { contablePerseo as api } from "./perseo";
import type { IEncabezadoContable, ILineaContable, IMigracionSiesa, IResultadoContable, ITablaReporte } from "./types";

/**
 * Contabilización de la nómina y paso a Siesa (ArchivosPlanosContabilidad del PHP).
 * PERSEO_DEMO=true: estructura de ejemplo por unidad; si no, perseo.ts.
 */
const FUENTES = ["RESUNOMINA", "CAUSACION", "CAUSACIONSYSPARA"] as const;
const generadas = new Set<string>(["2026-11-1"]);
const enSiesa = new Set<number>();
const clave = (a: number, m: number, u: number) => `${a}-${m}-${u}`;

function resultadoDemo(a: number, m: number, u: number): IResultadoContable {
  if (!generadas.has(clave(a, m, u))) return { cerrado: false, encabezados: [], lineas: [], agrupado: [], advertencias: [] };
  const fecha = `${a}${String(m).padStart(2, "0")}30`;
  const encabezados: IEncabezadoContable[] = FUENTES.map((f, i) => ({ id: u * 100 + i + 1, origen: "NOMINA", fuente: f, consecutivo: i + 1, unidadId: u, centro: "100", codigoDocumento: "CNG", numeroDocumento: String(i + 1), fechaDocumento: fecha, tercero: "8900003810", estadoDocumento: 0, descripcion: `${f} ${a}-${m}`, documentoSiesa: enSiesa.has(u * 100 + i + 1) ? 5000 + i : null }));
  const emp = ACTIVOS.filter((e) => e.unidad === UNIDADES[u - 1]).slice(0, 25);
  const lineas: ILineaContable[] = encabezados.flatMap((h) =>
    emp.flatMap((e, j) => [
      { id: h.id * 1000 + j * 2, fuente: h.fuente, encabezadoId: h.id, empleadoId: e.id, conceptoId: 1, cuenta: h.fuente === "RESUNOMINA" ? "51050601" : "25050501", unidadNegocio: "01", centro: e.centro.split(" ")[0] ?? "", subcentro: e.subcentro, tercero: e.cedula, naturaleza: "D", valor: e.salario, descripcion: "Sueldos", estado: "P" },
      { id: h.id * 1000 + j * 2 + 1, fuente: h.fuente, encabezadoId: h.id, empleadoId: e.id, conceptoId: 1, cuenta: "25050101", unidadNegocio: "01", centro: e.centro.split(" ")[0] ?? "", subcentro: e.subcentro, tercero: e.cedula, naturaleza: "C", valor: e.salario, descripcion: "Salarios por pagar", estado: "P" },
    ]),
  );
  const agrupado = Object.values(
    lineas.reduce<Record<string, ILineaContable>>((acc, l) => {
      const k = `${l.fuente}-${l.cuenta}-${l.naturaleza}`;
      acc[k] = acc[k] ? { ...acc[k]!, valor: acc[k]!.valor + l.valor } : { ...l, empleadoId: null, tercero: "", id: null };
      return acc;
    }, {}),
  );
  return { cerrado: false, encabezados, lineas, agrupado, advertencias: u === 2 ? ["Concepto 1270 sin cuenta contable configurada para la unidad"] : [] };
}

export const contableRepository = {
  async consultar(a: number, m: number, u: number): Promise<IResultadoContable> {
    if (!modoDemo()) return api.consultar(a, m, u);
    return resultadoDemo(a, m, u);
  },
  async generar(a: number, m: number, u: number): Promise<IResultadoContable> {
    if (!modoDemo()) return api.generar(a, m, u);
    generadas.add(clave(a, m, u));
    return resultadoDemo(a, m, u);
  },
  async monitor(a: number, m: number, u: number): Promise<ITablaReporte[]> {
    if (!modoDemo()) return api.monitor(a, m, u);
    const r = resultadoDemo(a, m, u);
    return [
      { clave: "p1", titulo: "Total causación vs nómina", columnas: ["FUENTE", "DEBITOS", "CREDITOS", "NOMINA"], filas: FUENTES.map((f) => { const xs = r.lineas.filter((l) => l.fuente === f); const d = xs.filter((l) => l.naturaleza === "D").reduce((s, l) => s + l.valor, 0); return { FUENTE: f, DEBITOS: d, CREDITOS: xs.filter((l) => l.naturaleza === "C").reduce((s, l) => s + l.valor, 0), NOMINA: d }; }) },
      { clave: "p2", titulo: "Conceptos sin cuenta contable", columnas: ["CONCEPTO", "NOMBRE"], filas: u === 2 ? [{ CONCEPTO: 1270, NOMBRE: "Auxilio de conectividad" }] : [] },
    ];
  },
  async pasarASiesa(u: number): Promise<IMigracionSiesa[]> {
    if (!modoDemo()) return api.pasarASiesa(u);
    const pendientes = [...generadas].filter((k) => k.endsWith(`-${u}`));
    if (!pendientes.length) throw new ServerApiError({ message: "No hay documentos contables pendientes para pasar a Siesa", status: 409 });
    return pendientes.flatMap((k) => {
      const [a, m] = k.split("-").map(Number) as [number, number];
      return resultadoDemo(a, m, u).encabezados.map((h, i) => {
        const omitido = enSiesa.has(h.id);
        enSiesa.add(h.id);
        return { encabezadoId: h.id, fuente: h.fuente, anio: a, mes: m, documentoSiesa: 5000 + i, omitido };
      });
    });
  },
};
