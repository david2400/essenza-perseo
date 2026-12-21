import "server-only";

import { ACTIVOS, UNIDADES } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { pilaPerseo } from "./perseo";
import type { IAporteEmpleado, IArchivoPila, IPlanillaPila, IUnidadPila } from "./types";

/**
 * Planilla PILA por año, mes y unidad de negocio (EstructuraAportes del PHP).
 * PERSEO_DEMO=true: planilla calculada sobre los empleados de ejemplo; si no, perseo.ts.
 */
const generadas = new Map<string, { cerrada: boolean }>([["2026-11-1", { cerrada: true }]]);
const clave = (a: number, m: number, u: number | null) => `${a}-${m}-${u ?? "P"}`;
const unidadesDemo = (): IUnidadPila[] => UNIDADES.map((nombre, i) => ({ id: i + 1, nombre, generada: [...generadas.keys()].some((k) => k.endsWith(`-${i + 1}`)) }));

function planillaDemo(anio: number, mes: number, unidadId: number | null): IPlanillaPila {
  const g = generadas.get(clave(anio, mes, unidadId));
  const unidad = unidadId === null ? null : UNIDADES[unidadId - 1];
  const empleados: IAporteEmpleado[] = g || unidadId === null
    ? ACTIVOS.filter((e) => (unidadId === null ? e.tipoEmpleado === "Aprendiz" : e.unidad === unidad)).map((e) => {
        const ibc = e.salario;
        return {
          empleadoId: e.id,
          cedula: e.cedula,
          nombre: e.nombre,
          tipoCotizante: e.tipoEmpleado === "Aprendiz" ? "19" : "01",
          eps: e.eps,
          afp: e.tipoEmpleado === "Aprendiz" ? "" : e.afp,
          arl: e.arl,
          pension: e.tipoEmpleado === "Aprendiz" ? 0 : Math.round(ibc * 0.16),
          salud: Math.round(ibc * (e.tipoEmpleado === "Aprendiz" ? 0.125 : 0.04)),
          riesgos: Math.round(ibc * 0.00522),
          caja: e.tipoEmpleado === "Aprendiz" ? 0 : Math.round(ibc * 0.04),
          sena: 0,
          icbf: 0,
          solidaridad: ibc >= 4 * 1_750_905 ? Math.round(ibc * 0.005) : 0,
          subsistencia: ibc >= 4 * 1_750_905 ? Math.round(ibc * 0.005) : 0,
        };
      })
    : [];
  const total = empleados.reduce((s, x) => s + (ACTIVOS.find((e) => e.id === x.empleadoId)?.salario ?? 0), 0);
  return {
    anio,
    mes,
    unidadId,
    generada: !!g || (unidadId === null && empleados.length > 0),
    cerrada: g?.cerrada ?? false,
    encabezado: empleados.length
      ? { razon_social: "CAJA DE COMPENSACION FAMILIAR COMFENALCO QUINDIO", tipo_planilla: unidadId === null ? "K" : "E", nom_sucursal: unidad ?? "PASANTES", periodo_pago_otros: `${anio}-${String(mes).padStart(2, "0")}`, nro_total_empleados: String(empleados.length), valor_total_nomina: String(total) }
      : {},
    advertencias: [],
    empleados,
  };
}

export const pilaRepository = {
  async periodosAbiertos(): Promise<{ anio: number; mes: number }[]> {
    if (!modoDemo()) return pilaPerseo.periodosAbiertos();
    return [{ anio: 2026, mes: 12 }, { anio: 2026, mes: 11 }];
  },
  async unidades(): Promise<IUnidadPila[]> {
    if (!modoDemo()) return pilaPerseo.unidades();
    return unidadesDemo();
  },
  async consultar(anio: number, mes: number, unidadId: number | null): Promise<IPlanillaPila> {
    if (!modoDemo()) return pilaPerseo.consultar(anio, mes, unidadId);
    return planillaDemo(anio, mes, unidadId);
  },
  async generar(anio: number, mes: number, unidadId: number): Promise<IPlanillaPila> {
    if (!modoDemo()) return pilaPerseo.generar(anio, mes, unidadId);
    if (generadas.get(clave(anio, mes, unidadId))?.cerrada) return planillaDemo(anio, mes, unidadId);
    generadas.set(clave(anio, mes, unidadId), { cerrada: false });
    return planillaDemo(anio, mes, unidadId);
  },
  async cerrar(anio: number, mes: number, unidadId: number): Promise<IPlanillaPila> {
    if (!modoDemo()) return pilaPerseo.cerrar(anio, mes, unidadId);
    const g = generadas.get(clave(anio, mes, unidadId));
    if (!g || g.cerrada) throw new ServerApiError({ message: "No había filas abiertas para cerrar en la planilla de la unidad.", status: 409 });
    g.cerrada = true;
    return planillaDemo(anio, mes, unidadId);
  },
  async archivo(anio: number, mes: number, unidadId: number | null): Promise<IArchivoPila> {
    if (!modoDemo()) return pilaPerseo.archivo(anio, mes, unidadId);
    const p = planillaDemo(anio, mes, unidadId);
    const lineas = p.empleados.map((e, i) => ["02", String(i + 1).padStart(5, "0"), "CC", e.cedula.padEnd(16), e.tipoCotizante, String(e.salud).padStart(9, "0"), String(e.pension).padStart(9, "0")].join(""));
    return { nombre: `PILA_${anio}${String(mes).padStart(2, "0")}_${unidadId ?? "PASANTES"}.txt`, base64: Buffer.from(lineas.join("\r\n"), "latin1").toString("base64") };
  },
};
