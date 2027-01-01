import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { hoyColombia } from "@/components/perseo/formato";
import { anticipoRepository } from "../anticipos/repository";
import { vacacionGestionRepository } from "../vacaciones/gestion";
import { saldosPerseo as api } from "./perseo";
import { parte } from "./reglas";
import type { ISaldosPrestaciones, IIndemnizacion, IMovimientoSaldo, IPrimaLiquidada, ISaldoCesantias, ISaldosContrato, ISaldoVacaciones } from "./types";

/* Modo demo: el contrato es el id del empleado y los saldos se generan en memoria. */
const invalido = (message: string) => new ServerApiError({ message, status: 400 });
const primas = new Map<number, IPrimaLiquidada[]>();
const cesantias = new Map<number, ISaldoCesantias[]>();
const vacaciones = new Map<number, ISaldoVacaciones>();
const movs = new Map<string, IMovimientoSaldo[]>();
let sig = 900;

function demo(contratoId: number) {
  if (!cesantias.has(contratoId)) {
    const base = 1_800_000 + (contratoId % 7) * 250_000;
    cesantias.set(contratoId, [
      { id: contratoId * 10 + 1, anio: 2025, cesantias: base, intereses: Math.round(base * 0.12), estado: "CONSOLIDADO", ultimoPeriodoId: 24, liquidadoEn: "2026-02-14", cesantiasLiquidadas: base, interesesLiquidados: Math.round(base * 0.12) },
      { id: contratoId * 10 + 2, anio: 2026, cesantias: Math.round((base * 11) / 12), intereses: Math.round(base * 0.1), estado: "ABIERTO", ultimoPeriodoId: 46, liquidadoEn: "", cesantiasLiquidadas: 0, interesesLiquidados: 0 },
    ]);
    primas.set(contratoId, [{ id: contratoId * 10 + 3, anio: 2026, semestre: 1, desde: "2026-01-01", hasta: "2026-06-30", basePromedio: base, dias: 180, valor: Math.round(base / 2), referencia: "demo", liquidadaEn: "2026-06-20T10:00:00Z" }]);
    vacaciones.set(contratoId, { id: contratoId * 10 + 4, diasCausados: 13.75, ultimoPeriodoId: 46 });
    movs.set(`v${contratoId * 10 + 4}`, Array.from({ length: 11 }, (_, i) => ({ id: ++sig, periodoId: 25 + i * 2, tipo: "CAUSACION_MENSUAL", dias: 1.25, valor: 0, desde: "", hasta: "", nota: "", referencia: "", fecha: `2026-${String(i + 1).padStart(2, "0")}-28T12:00:00Z` })));
  }
}

export const saldosRepository = {
  /** Solo consulta: cada valor lo calcula el módulo que replica al PHP; aquí no se suma ni se recalcula nada. */
  async prestaciones(empleadoId: number): Promise<ISaldosPrestaciones> {
    const hasta = hoyColombia();
    const [cesantias, vacaciones, movimientos] = await Promise.all([
      parte(() => anticipoRepository.cotizacion(empleadoId), ""),
      parte(async () => (await vacacionGestionRepository.pendientes({ hasta, empleadoId, unidades: [], periodos: null, operador: "=" }))[0] ?? null, "El funcionario no aparece en las vacaciones pendientes."),
      parte(async () => (modoDemo() ? [] : api.movimientos(empleadoId)), ""),
    ]);
    return { hasta, cesantias, vacaciones, movimientos };
  },
  /** Saldos del modelo de Periodos; `null` si el funcionario no tiene contrato activo. */
  async saldos(empleadoId: number): Promise<ISaldosContrato | null> {
    if (!modoDemo()) {
      const contrato = await api.contrato(empleadoId).catch((e) => {
        if (e instanceof ServerApiError && e.code === "EMPLOYEE_WITHOUT_ACTIVE_CONTRACT") return null;
        throw e;
      });
      if (!contrato) return null;
      const [p, c, v, ind] = await Promise.all([api.primas(contrato.id), api.cesantias(contrato.id), api.vacaciones(contrato.id), api.indemnizacion(contrato.id)]);
      return { contrato, primas: p, cesantias: c, vacaciones: v, indemnizacion: ind };
    }
    demo(empleadoId);
    return { contrato: { id: empleadoId, inicio: "2024-01-01" }, primas: primas.get(empleadoId)!, cesantias: cesantias.get(empleadoId)!, vacaciones: vacaciones.get(empleadoId) ?? null, indemnizacion: null };
  },
  async liquidarPrima(contratoId: number, anio: number, semestre: number): Promise<IPrimaLiquidada> {
    if (!anio || (semestre !== 1 && semestre !== 2)) throw invalido("Indique el año y el semestre.");
    if (!modoDemo()) return api.liquidarPrima(contratoId, anio, semestre);
    const lista = primas.get(contratoId) ?? [];
    if (lista.some((p) => p.anio === anio && p.semestre === semestre)) throw new ServerApiError({ message: `La prima ${anio}-${semestre} ya está liquidada.`, status: 409 });
    const p: IPrimaLiquidada = { id: ++sig, anio, semestre, desde: `${anio}-${semestre === 1 ? "01-01" : "07-01"}`, hasta: `${anio}-${semestre === 1 ? "06-30" : "12-30"}`, basePromedio: 2_000_000, dias: 180, valor: 1_000_000, referencia: "demo", liquidadaEn: new Date().toISOString() };
    primas.set(contratoId, [...lista, p]);
    return p;
  },
  async liquidarPrimaRetiro(contratoId: number): Promise<IPrimaLiquidada> {
    if (!modoDemo()) return api.liquidarPrimaRetiro(contratoId);
    throw invalido("El contrato no tiene fecha de terminación.");
  },
  async movimientosCesantias(saldoId: number): Promise<IMovimientoSaldo[]> {
    if (!modoDemo()) return api.movimientosCesantias(saldoId);
    return movs.get(`c${saldoId}`) ?? [];
  },
  async consolidarCesantias(contratoId: number, anio: number, fecha: string): Promise<ISaldoCesantias> {
    if (!fecha) throw invalido("Indique la fecha de consolidación.");
    if (!modoDemo()) return api.consolidarCesantias(contratoId, anio, fecha);
    const s = cesantias.get(contratoId)?.find((x) => x.anio === anio);
    if (!s || s.estado !== "ABIERTO") throw new ServerApiError({ message: `El saldo de ${anio} no está abierto.`, status: 409 });
    Object.assign(s, { estado: "CONSOLIDADO", liquidadoEn: fecha, cesantiasLiquidadas: s.cesantias, interesesLiquidados: s.intereses });
    return s;
  },
  async liquidarCesantiasRetiro(contratoId: number, anio: number, fecha: string): Promise<ISaldoCesantias> {
    if (!fecha) throw invalido("Indique la fecha de terminación.");
    if (!modoDemo()) return api.liquidarCesantiasRetiro(contratoId, anio, fecha);
    const s = cesantias.get(contratoId)?.find((x) => x.anio === anio);
    if (!s || s.estado !== "ABIERTO") throw new ServerApiError({ message: `El saldo de ${anio} no está abierto.`, status: 409 });
    Object.assign(s, { estado: "LIQUIDADO_RETIRO", liquidadoEn: fecha, cesantiasLiquidadas: s.cesantias, interesesLiquidados: s.intereses });
    return s;
  },
  async movimientosVacaciones(saldoId: number): Promise<IMovimientoSaldo[]> {
    if (!modoDemo()) return api.movimientosVacaciones(saldoId);
    return movs.get(`v${saldoId}`) ?? [];
  },
  async disfrute(contratoId: number, desde: string, hasta: string, dias: number): Promise<ISaldoVacaciones> {
    if (!desde || !hasta || !(dias > 0)) throw invalido("Indique las fechas y los días del disfrute.");
    if (!modoDemo()) return api.disfrute(contratoId, desde, hasta, dias);
    return restarDias(contratoId, dias, { tipo: "DISFRUTE", desde, hasta });
  },
  async compensacion(contratoId: number, dias: number): Promise<ISaldoVacaciones> {
    if (!(dias > 0)) throw invalido("Indique los días a compensar.");
    if (!modoDemo()) return api.compensacion(contratoId, dias);
    return restarDias(contratoId, dias, { tipo: "COMPENSACION_DINERO", desde: "", hasta: "" });
  },
  async liquidarIndemnizacion(contratoId: number): Promise<IIndemnizacion> {
    if (!modoDemo()) return api.liquidarIndemnizacion(contratoId);
    throw invalido("El contrato no está terminado sin justa causa.");
  },
};

function restarDias(contratoId: number, dias: number, m: { tipo: string; desde: string; hasta: string }): ISaldoVacaciones {
  const v = vacaciones.get(contratoId);
  if (!v) throw new ServerApiError({ message: "El contrato no tiene saldo de vacaciones.", status: 404 });
  if (dias > v.diasCausados) throw invalido(`Los días (${dias}) superan el saldo causado (${v.diasCausados}).`);
  v.diasCausados = Math.round((v.diasCausados - dias) * 100) / 100;
  movs.set(`v${v.id}`, [...(movs.get(`v${v.id}`) ?? []), { id: ++sig, periodoId: null, dias, valor: 0, nota: "", referencia: "", fecha: new Date().toISOString(), ...m }]);
  return v;
}
