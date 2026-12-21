import "server-only";

import { ACTIVOS, UNIDADES } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { retroactivoPerseo } from "./perseo";
import type { IConceptoRetro, IEmpleadoRetro, IEquivalenciaRetro, IResultadoRetro, IResumenConceptoRetro, ISimulacionRetro, ISolicitudRetro } from "./types";

/** Ajuste de salario y retroactivo (Retroactivo del PHP). En modo demo se simula sobre los empleados ficticios. */
const CONCEPTOS: IConceptoRetro[] = [
  { conceptoId: 1, codigo: 1, nombre: "SUELDO BÁSICO" },
  { conceptoId: 2, codigo: 5, nombre: "HORAS EXTRAS DIURNAS" },
  { conceptoId: 3, codigo: 9, nombre: "RECARGO NOCTURNO" },
  { conceptoId: 4, codigo: 240, nombre: "RETROACTIVO SUELDO" },
  { conceptoId: 5, codigo: 241, nombre: "RETROACTIVO HORAS EXTRAS" },
  { conceptoId: 6, codigo: 242, nombre: "RETROACTIVO RECARGOS" },
];
const nombre = (id: number) => CONCEPTOS.find((c) => c.conceptoId === id)?.nombre ?? String(id);
let equivalencias: IEquivalenciaRetro[] = [
  { conceptoId: 1, concepto: nombre(1), equivalenteId: 4, equivalente: nombre(4) },
  { conceptoId: 2, concepto: nombre(2), equivalenteId: 5, equivalente: nombre(5) },
];

function validar(s: ISolicitudRetro) {
  if (s.condicion === "between" && s.base2 == null) throw new ServerApiError({ message: "Debe indicar el valor final del rango de salario", status: 400 });
  if (s.mesDesde > s.mesHasta) throw new ServerApiError({ message: "El mes desde no puede ser mayor que el mes hasta", status: 400 });
}

function cumple(salario: number, s: ISolicitudRetro) {
  switch (s.condicion) {
    case "<":
      return salario < s.base1;
    case ">":
      return salario > s.base1;
    case "=":
      return salario === s.base1;
    default:
      return salario >= s.base1 && salario <= (s.base2 ?? s.base1);
  }
}

function simularDemo(s: ISolicitudRetro): ISimulacionRetro {
  validar(s);
  const periodos = (s.mesHasta - s.mesDesde + 1) * 2 - (s.periodoDesde - 1);
  const unidades = new Set(s.unidades.map((id) => UNIDADES[id - 1]));
  const lineas: IEmpleadoRetro[] = ACTIVOS.filter((e) => (unidades.size === 0 || unidades.has(e.unidad as (typeof UNIDADES)[number])) && cumple(e.salario, s))
    .filter((e) => s.empleados.length === 0 || (s.accion === "E" ? !s.empleados.includes(e.id) : s.empleados.includes(e.id)))
    .map((e) => {
      const nuevo = s.tipoAumento === "%" ? Math.round(e.salario * (1 + s.valorAumento / 100)) : s.tipoAumento === "VL" ? e.salario + s.valorAumento : s.valorAumento;
      const factor = nuevo / e.salario;
      const basico = (e.salario / 2) * periodos;
      const extras = e.id % 3 === 0 ? Math.round(e.salario * 0.08 * periodos) : 0;
      const recargo = e.id % 4 === 0 ? Math.round(e.salario * 0.05 * periodos) : 0;
      const conceptos = [
        { conceptoId: 1, pagado: basico, horas: periodos * 120 },
        { conceptoId: 2, pagado: extras, horas: Math.round(extras / ((e.salario / 240) * 1.25)) },
        { conceptoId: 3, pagado: recargo, horas: Math.round(recargo / ((e.salario / 240) * 0.35)) },
      ]
        .filter((c) => c.pagado > 0)
        .map((c) => ({ ...c, codigo: CONCEPTOS.find((x) => x.conceptoId === c.conceptoId)!.codigo, nombre: nombre(c.conceptoId), ajuste: Math.round(c.pagado * (factor - 1) * 100) / 100, equivalenteId: equivalencias.find((q) => q.conceptoId === c.conceptoId)?.equivalenteId ?? null }));
      return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, baseSalario: "SF", baseActual: e.salario, salarioNuevo: nuevo, factor: Math.round(factor * 1e6) / 1e6, total: conceptos.reduce((t, c) => t + c.ajuste, 0), conceptos };
    });
  const resumen = new Map<number, IResumenConceptoRetro>();
  for (const l of lineas)
    for (const c of l.conceptos) {
      const eq = equivalencias.find((q) => q.conceptoId === c.conceptoId);
      const r = resumen.get(c.conceptoId) ?? { conceptoId: c.conceptoId, nombre: c.nombre, ajuste: 0, equivalenteId: eq?.equivalenteId ?? null, equivalente: eq?.equivalente ?? null };
      r.ajuste += c.ajuste;
      resumen.set(c.conceptoId, r);
    }
  const res = [...resumen.values()];
  return { empleados: lineas.length, lineas, resumen: res, equivalenciasCompletas: res.every((r) => r.equivalenteId != null), omitidos: [] };
}

function ejecutarDemo(s: ISolicitudRetro, conNovedades: boolean): IResultadoRetro {
  if (!s.fechaCambio) throw new ServerApiError({ message: "Debe indicar la fecha de aplicación del cambio de salario", status: 400 });
  const sim = simularDemo(s);
  if (conNovedades && !sim.equivalenciasCompletas) throw new ServerApiError({ message: "Debe revisar las conceptos equivalentes", status: 400 });
  let id = 90_000;
  return {
    mensaje: "Valor agregado correctamente",
    cambiosSalario: sim.lineas.map((l) => ({ empleadoId: l.empleadoId, salarioAnterior: l.baseActual, salarioNuevo: l.salarioNuevo, horaAnterior: Math.round(l.baseActual / 240), horaNueva: Math.round(l.salarioNuevo / 240) })),
    novedades: conNovedades ? sim.lineas.flatMap((l) => l.conceptos.map((c) => ({ empleadoId: l.empleadoId, novedadId: id++, conceptoId: c.equivalenteId!, fecha: s.fechaCambio, valor: Math.round(c.ajuste) }))) : [],
  };
}

export const retroactivoRepository = {
  async conceptos(): Promise<IConceptoRetro[]> {
    if (!modoDemo()) return retroactivoPerseo.conceptos();
    return CONCEPTOS;
  },
  async equivalencias(): Promise<IEquivalenciaRetro[]> {
    if (!modoDemo()) return retroactivoPerseo.equivalencias();
    return equivalencias;
  },
  async guardarEquivalencias(eqs: IEquivalenciaRetro[]): Promise<IEquivalenciaRetro[]> {
    if (!modoDemo()) return retroactivoPerseo.guardarEquivalencias(eqs);
    const ids = new Set<number>();
    for (const e of eqs) {
      if (!e.conceptoId || !e.equivalenteId) throw new ServerApiError({ message: "Cada equivalencia necesita concepto y concepto equivalente", status: 400 });
      if (ids.has(e.conceptoId)) throw new ServerApiError({ message: `El concepto ${e.conceptoId} está repetido en las equivalencias`, status: 400 });
      ids.add(e.conceptoId);
    }
    equivalencias = eqs.map((e) => ({ ...e, concepto: nombre(e.conceptoId), equivalente: nombre(e.equivalenteId) }));
    return equivalencias;
  },
  async simular(s: ISolicitudRetro): Promise<ISimulacionRetro> {
    if (!modoDemo()) return retroactivoPerseo.simular(s);
    return simularDemo(s);
  },
  async ajustarSalario(s: ISolicitudRetro): Promise<IResultadoRetro> {
    if (!modoDemo()) return retroactivoPerseo.ajustarSalario(s);
    return ejecutarDemo(s, false);
  },
  async grabar(s: ISolicitudRetro): Promise<IResultadoRetro> {
    if (!modoDemo()) return retroactivoPerseo.grabar(s);
    return ejecutarDemo(s, true);
  },
};
