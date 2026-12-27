import "server-only";

import { PERIODOS } from "@/server/demo/nomina";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { periodoPerseo } from "./perseo";
import { ACTIVOS } from "@/server/demo/base";
import { FLUJO_PERIODO, type IPeriodo, type IResultadoCalculo } from "./types";

/** Periodos de nómina. PERSEO_DEMO=true: datos de ejemplo; si no, perseo.ts (/api/payroll/periods). */
let periodos: IPeriodo[] = [...PERIODOS];

export const periodoRepository = {
  async vistaPrevia(id: number): Promise<IResultadoCalculo[]> {
    if (!modoDemo()) return periodoPerseo.vistaPrevia(id);
    return ACTIVOS.slice(0, 25).map((e) => {
      const sueldo = Math.round(e.salario / 2);
      const salud = Math.round(sueldo * 0.04);
      const pension = Math.round(sueldo * 0.04);
      const lineas = [
        { conceptoId: 1, concepto: "SUELDO", tipo: "DEVENGADO", fase: "DEVENGOS", cantidad: 15, base: e.salario, tasa: null, valor: sueldo, referencia: "" },
        { conceptoId: 2, concepto: "SALUD", tipo: "DEDUCCION", fase: "DEDUCCIONES", cantidad: null, base: sueldo, tasa: 0.04, valor: salud, referencia: "" },
        { conceptoId: 3, concepto: "PENSION", tipo: "DEDUCCION", fase: "DEDUCCIONES", cantidad: null, base: sueldo, tasa: 0.04, valor: pension, referencia: "" },
        { conceptoId: 4, concepto: "CESANTIAS", tipo: "PROVISION", fase: "PROVISIONES", cantidad: null, base: sueldo, tasa: 0.0833, valor: Math.round(sueldo * 0.0833), referencia: "" },
      ];
      return { contratoId: e.id, empleadoId: e.id, devengado: sueldo, deducciones: salud + pension, aportesEmpresa: Math.round(sueldo * 0.205), provisiones: Math.round(sueldo * 0.0833), neto: sueldo - salud - pension, lineas };
    });
  },
  async list(): Promise<IPeriodo[]> {
    if (!modoDemo()) return periodoPerseo.list();
    return periodos;
  },
  async actual(): Promise<IPeriodo> {
    if (!modoDemo()) return periodoPerseo.actual();
    return periodos.find((p) => !["Cerrado", "Anulado"].includes(p.estado)) ?? periodos[0]!;
  },
  /** Avanza al siguiente estado del flujo (Abierto → … → Cerrado). */
  async avanzar(id: number): Promise<IPeriodo> {
    if (!modoDemo()) return periodoPerseo.avanzar(id);
    const p = periodos.find((x) => x.id === id);
    if (!p) throw new ServerApiError({ message: "El periodo no existe.", status: 404 });
    const i = FLUJO_PERIODO.indexOf(p.estado);
    if (i < 0 || i === FLUJO_PERIODO.length - 1) throw new ServerApiError({ message: `El periodo está ${p.estado.toLowerCase()} y no admite más cambios.`, status: 409 });
    const nuevo = { ...p, estado: FLUJO_PERIODO[i + 1]! };
    periodos = periodos.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
  async anular(id: number): Promise<IPeriodo> {
    if (!modoDemo()) return periodoPerseo.anular(id);
    const p = periodos.find((x) => x.id === id);
    if (!p) throw new ServerApiError({ message: "El periodo no existe.", status: 404 });
    if (["Aprobado", "Pagado", "Cerrado", "Anulado"].includes(p.estado)) throw new ServerApiError({ message: `No se puede anular un periodo ${p.estado.toLowerCase()}.`, status: 409 });
    const nuevo = { ...p, estado: "Anulado" as const };
    periodos = periodos.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
};
