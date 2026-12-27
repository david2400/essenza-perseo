import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { nominaElectronicaPerseo as api } from "./perseo";
import type { IMonitorNel, IResultadoGeneracionNel, IResumenDocumentoNel, TipoNotaNel } from "./types";

/**
 * Nómina electrónica (NominaElectronica del PHP).
 * PERSEO_DEMO=true: documentos calculados sobre los empleados de ejemplo; si no, perseo.ts.
 */
const generadas = new Map<string, { enviados: boolean }>([["2026-11-0", { enviados: true }]]);
let envioActivo = false;
const clave = (a: number, m: number, t: number) => `${a}-${m}-${t}`;
const numero = (a: number, m: number, id: number, t: number) => `NE${a}${String(m).padStart(2, "0")}${id}${t ? `-${t}` : ""}`;

function documentosDemo(a: number, m: number, t: TipoNotaNel): IResumenDocumentoNel[] {
  const g = generadas.get(clave(a, m, t));
  if (!g) return [];
  return ACTIVOS.slice(0, 40).map((e) => {
    const devengados = e.salario;
    const deducidos = Math.round(e.salario * 0.08);
    return { numeroNomina: numero(a, m, e.id, t), empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, devengados, deducidos, comprobante: devengados - deducidos, enStaging: g.enviados };
  });
}

export const nominaElectronicaRepository = {
  async monitor(a: number, m: number, t: TipoNotaNel): Promise<IMonitorNel> {
    if (!modoDemo()) return api.monitor(a, m, t);
    const documentos = documentosDemo(a, m, t);
    const enviados = generadas.get(clave(a, m, t))?.enviados ?? false;
    return {
      documentos,
      respuestas: enviados ? documentos.map((d, i) => ({ numeroNomina: d.numeroNomina, codigo: i % 17 === 5 ? 400 : 200, mensaje: i % 17 === 5 ? "Regla NIE024: el valor del salario no corresponde." : "Procesado correctamente", cune: i % 17 === 5 ? "" : `${d.numeroNomina.toLowerCase()}a8f3c2e1b9d7`, fecha: `${a}-${String(m + 1 > 12 ? 1 : m + 1).padStart(2, "0")}-05` })) : [],
      inconsistencias: documentos.filter((_, i) => i % 13 === 4).map((d) => ({ empleadoId: d.empleadoId, numeroNomina: d.numeroNomina, devengadosNel: d.devengados, devengadosNomina: d.devengados + 15000, deducidosNel: d.deducidos, deducidosNomina: d.deducidos })),
      tablas: documentos.length ? { nel_informaciongeneral: documentos.length, nel_devengados: documentos.length, nel_deducciones: documentos.length, nel_trabajador: documentos.length } : {},
      envioActivo,
    };
  },
  async generar(a: number, m: number, t: TipoNotaNel): Promise<IResultadoGeneracionNel> {
    if (!modoDemo()) return api.generar(a, m, t);
    if (generadas.has(clave(a, m, t))) throw new ServerApiError({ message: "La nomina electronica del periodo ya esta generada", status: 409 });
    generadas.set(clave(a, m, t), { enviados: false });
    return { generados: documentosDemo(a, m, t).length, enviadosStaging: 0, stagingActivo: false, errores: [] };
  },
  async eliminar(a: number, m: number, t: TipoNotaNel): Promise<number> {
    if (!modoDemo()) return api.eliminar(a, m, t);
    const g = generadas.get(clave(a, m, t));
    if (g?.enviados) throw new ServerApiError({ message: "No se puede eliminar: la nomina electronica del periodo ya tiene respuestas de envio", status: 409 });
    const n = documentosDemo(a, m, t).length;
    generadas.delete(clave(a, m, t));
    return n;
  },
  async enviarPendientes(a: number, m: number, t: TipoNotaNel): Promise<IResultadoGeneracionNel> {
    if (!modoDemo()) return api.enviarPendientes(a, m, t);
    const g = generadas.get(clave(a, m, t));
    if (!g) throw new ServerApiError({ message: "No hay nómina electrónica generada en el periodo", status: 409 });
    const n = g.enviados ? 0 : documentosDemo(a, m, t).length;
    generadas.set(clave(a, m, t), { enviados: true });
    return { generados: 0, enviadosStaging: n, stagingActivo: true, errores: [] };
  },
  async documento(numeroNomina: string): Promise<Record<string, unknown>> {
    if (!modoDemo()) return api.documento(numeroNomina);
    const e = ACTIVOS.find((x) => numeroNomina.includes(String(x.id))) ?? ACTIVOS[0]!;
    return {
      payroll_number: numeroNomina,
      employee_id: e.id,
      general: { generated_date: "2026-12-05", payroll_period: 4, currency: "COP", prefix: "NE" },
      worker: { worker_type: "01", document_number: e.cedula, first_name: e.nombres, surname: e.apellidos, salary: e.salario },
      payment: { form: 1, method: 42, bank: e.banco, account_type: "Ahorros", account_number: e.cuenta },
      accrued: { basic: { worked_days: 30, worked_salary: e.salario }, transport: { transport_allowance: 0 } },
      deductions: { health: { percentage: 4, deduction: Math.round(e.salario * 0.04) }, pension: { percentage: 4, deduction: Math.round(e.salario * 0.04) } },
    };
  },
  async cambiarEnvio(activo: boolean): Promise<void> {
    if (!modoDemo()) return api.cambiarEnvio(activo);
    envioActivo = activo;
  },
};
