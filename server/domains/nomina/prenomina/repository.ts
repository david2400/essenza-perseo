import "server-only";

import { ACTIVOS, CENTROS } from "@/server/demo/base";
import { NOVEDADES } from "@/server/demo/nomina";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { prenominaPerseo } from "./perseo";
import type { IDetalleNomina, IFiltroPrenomina, IPrenominaFila, IResultadoPrenomina } from "./types";

/** Prenómina de un periodo. PERSEO_DEMO=true: datos de ejemplo; si no, perseo.ts (runs). */
const SALUD = 0.04;
const PENSION = 0.04;
/** Empleados de ejemplo ya asentados. */
const asentados = new Set<number>();

function filas(f: IFiltroPrenomina): IPrenominaFila[] {
  return ACTIVOS.filter(
    (e) =>
      asentados.has(e.id) === (f.origen === "asentada") &&
      (!f.empleadoId || e.id === f.empleadoId) &&
      (!f.area || e.area === f.area) &&
      (!f.cargo || e.cargo === f.cargo),
  ).map((e) => {
    const nov = NOVEDADES.filter((n) => n.empleadoId === e.id && n.estado !== "Anulada");
    const basico = Math.round(e.salario / 2);
    const extras = nov.filter((n) => n.tipo === "Devengo").reduce((s, n) => s + n.valor, 0);
    const devengado = basico + extras;
    const deducido = Math.round(devengado * (SALUD + PENSION)) + nov.filter((n) => n.tipo === "Deducción").reduce((s, n) => s + n.valor, 0);
    return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, cargo: e.cargo, area: e.area, salario: e.salario, devengado, deducido, neto: devengado - deducido, novedades: nov.length, contratoId: e.id, tipoContrato: "" };
  });
}

export const prenominaRepository = {
  async frecuencias(): Promise<string[]> {
    return modoDemo() ? ["Quincenal", "Mensual"] : prenominaPerseo.frecuencias();
  },
  async filas(f: IFiltroPrenomina): Promise<IPrenominaFila[]> {
    return modoDemo() ? filas(f) : prenominaPerseo.filas(f);
  },
  async detalle(f: IFiltroPrenomina, empleadoId: number, contratoId: number): Promise<IDetalleNomina[]> {
    if (!modoDemo()) return prenominaPerseo.detalle(f, empleadoId, contratoId);
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no está en la prenómina.", status: 404 });
    const cc = e.centro.split(" · ")[0] ?? CENTROS[0].codigo;
    const basico = Math.round(e.salario / 2);
    const nov = NOVEDADES.filter((n) => n.empleadoId === e.id && n.estado !== "Anulada");
    const devengos: IDetalleNomina[] = [
      { concepto: "001 · Sueldo básico", tipo: "Devengo", horas: 115, cantidad: 15, porcentaje: 100, salarioAplica: e.salario, devengado: basico, deducido: 0, idNovedad: null, cuota: "", base: e.salario, centroCosto: cc },
      ...nov.filter((n) => n.tipo === "Devengo").map((n): IDetalleNomina => ({ concepto: n.concepto, tipo: "Devengo", horas: /Hora|Recargo/.test(n.concepto) ? n.cantidad : 0, cantidad: n.cantidad, porcentaje: /extra/.test(n.concepto) ? 125 : 100, salarioAplica: e.salario, devengado: n.valor, deducido: 0, idNovedad: n.id, cuota: "", base: e.salario, centroCosto: cc })),
    ];
    const total = devengos.reduce((s, d) => s + d.devengado, 0);
    return [
      ...devengos,
      { concepto: "100 · Aporte salud empleado", tipo: "Deducción", horas: 0, cantidad: 1, porcentaje: 4, salarioAplica: e.salario, devengado: 0, deducido: Math.round(total * SALUD), idNovedad: null, cuota: "", base: total, centroCosto: cc },
      { concepto: "101 · Aporte pensión empleado", tipo: "Deducción", horas: 0, cantidad: 1, porcentaje: 4, salarioAplica: e.salario, devengado: 0, deducido: Math.round(total * PENSION), idNovedad: null, cuota: "", base: total, centroCosto: cc },
      ...nov.filter((n) => n.tipo === "Deducción").map((n): IDetalleNomina => ({ concepto: n.concepto, tipo: "Deducción", horas: 0, cantidad: 1, porcentaje: 0, salarioAplica: e.salario, devengado: 0, deducido: n.valor, idNovedad: n.id, cuota: "1/1", base: 0, centroCosto: cc })),
    ];
  },
  async generar(f: IFiltroPrenomina): Promise<IResultadoPrenomina> {
    if (!modoDemo()) return prenominaPerseo.generar(f);
    const r = filas(f);
    return { filas: r, procesados: r.length, excluidos: [] };
  },
  async asentar(f: IFiltroPrenomina, empleadoId: number): Promise<IPrenominaFila[]> {
    if (!modoDemo()) return prenominaPerseo.asentar(f, empleadoId);
    asentados.add(empleadoId);
    return filas(f);
  },
  async desasentar(f: IFiltroPrenomina, empleadoId: number, contratoId: number): Promise<IPrenominaFila[]> {
    if (!modoDemo()) return prenominaPerseo.desasentar(f, empleadoId, contratoId);
    asentados.delete(empleadoId);
    return filas(f);
  },
};
