import "server-only";

import { CONTRATOS } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { vacacionPerseo } from "@/server/domains/prestaciones/vacaciones/perseo";
import { contratoPerseo } from "./perseo";
import type { IContrato, IOtroSi, IRetiro } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Contratos. Con PERSEO_DEMO=true usa datos de ejemplo en memoria; si no, perseo.ts
 * (/api/payroll/contracts).
 * Conserva la semántica del PHP (Contrato_controller):
 * - Otro sí: crea un contrato NUEVO y deja el anterior inactivo (I, motivo "Otro sí").
 * - Edición sin otro sí: actualiza en sitio.
 * - Retiro: bloqueado si hay nómina Aprobada desde el inicio del contrato activo.
 */
let contratos: IContrato[] = [...CONTRATOS];
const VALOR_HORA_DIVISOR = 230;

/** Simulación de `validarRetiroEmpleado`: en los datos de ejemplo, empleados con código múltiplo de 3. */
const tieneNominaAprobada = (c: IContrato) => c.empleadoId % 3 === 0;

export const contratoRepository = {
  async list(): Promise<IContrato[]> {
    if (!modoDemo()) return contratoPerseo.list();
    return contratos;
  },

  async porEmpleado(empleadoId: number): Promise<IContrato[]> {
    if (!modoDemo()) return contratoPerseo.porEmpleado(empleadoId);
    return contratos.filter((c) => c.empleadoId === empleadoId).sort((a, b) => b.nro - a.nro || b.otroSi - a.otroSi);
  },

  async bloqueoRetiro(contratoId: number): Promise<string | null> {
    // perseo_java valida la nómina aprobada al terminar el contrato (POST /terminate) y responde el motivo.
    if (!modoDemo()) return null;
    const c = contratos.find((x) => x.id === contratoId);
    if (!c) return "El contrato no existe.";
    return tieneNominaAprobada(c) ? `Existe nómina en estado Aprobada desde el inicio del contrato activo (${c.fechaInicio}).` : null;
  },

  /** Periodos de vacaciones pendientes a una fecha ("P. pendientes" del PHP); null si no se pueden consultar (ejemplo, sin permiso o sin datos). */
  async vacacionesPendientes(empleadoId: number, hasta: string): Promise<number | null> {
    if (modoDemo()) return null;
    try {
      const filas = await vacacionPerseo.pendientes({ empleadoId, hasta, unidades: [] });
      return filas.find((f) => f.empleadoId === empleadoId)?.periodos ?? null;
    } catch (error) {
      if (error instanceof ServerApiError && [403, 404, 422].includes(error.status)) return null;
      throw error;
    }
  },

  async otroSi(p: IOtroSi): Promise<IContrato> {
    if (!modoDemo()) return contratoPerseo.otroSi(p);
    const actual = contratos.find((c) => c.id === p.contratoId);
    if (!actual || actual.estado !== "A") throw new ServerApiError({ message: "El contrato no está activo.", status: 409 });
    const nuevo: IContrato = {
      ...actual,
      ...p,
      id: Math.max(...contratos.map((c) => c.id)) + 1,
      otroSi: actual.otroSi + 1,
      valorHora: Math.round(p.salario / VALOR_HORA_DIVISOR),
      creadoPor: "dlopez",
      fechaCreacion: hoyColombia(),
      motivoRetiro: null,
      estado: "A",
    };
    contratos = [nuevo, ...contratos.map((c) => (c.id === actual.id ? { ...c, estado: "I" as const, motivoRetiro: "Otro sí" } : c))];
    return nuevo;
  },

  async actualizar(p: IOtroSi): Promise<IContrato> {
    if (!modoDemo()) return contratoPerseo.actualizar(p);
    const actual = contratos.find((c) => c.id === p.contratoId);
    if (!actual) throw new ServerApiError({ message: "El contrato no existe.", status: 404 });
    const nuevo: IContrato = { ...actual, ...p, valorHora: Math.round(p.salario / VALOR_HORA_DIVISOR) };
    contratos = contratos.map((c) => (c.id === actual.id ? nuevo : c));
    return nuevo;
  },

  async retirar(p: IRetiro): Promise<IContrato> {
    if (!modoDemo()) return contratoPerseo.retirar(p);
    const bloqueo = await contratoRepository.bloqueoRetiro(p.contratoId);
    if (bloqueo) throw new ServerApiError({ message: `No es posible retirar: ${bloqueo}`, status: 409 });
    const actual = contratos.find((c) => c.id === p.contratoId)!;
    const nuevo: IContrato = { ...actual, estado: "R", fechaRetiro: p.fechaRetiro, usuarioRetiro: "dlopez", motivoRetiro: p.motivo, observacion: p.observacion };
    contratos = contratos.map((c) => (c.id === actual.id ? nuevo : c));
    return nuevo;
  },
};
