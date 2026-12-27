import "server-only";

import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { prestamoPerseo as api } from "./perseo";
import type { IConceptoPrestamo, IContratoPrestamo, IMovimientoPrestamo, INuevoPrestamo, IPrestamo } from "./types";

/** Préstamos por contrato. En modo demo el contrato es el id del empleado y los saldos viven en memoria. */
const CONCEPTOS: IConceptoPrestamo[] = [
  { id: 142, codigo: "DDN", nombre: "Descuento de nómina" },
  { id: 160, codigo: "PRE", nombre: "Préstamo empresa" },
  { id: 161, codigo: "LIB", nombre: "Libranza" },
];
const prestamos: IPrestamo[] = [];
const movimientos: IMovimientoPrestamo[] = [];
let sig = 300;
const invalido = (message: string) => new ServerApiError({ message, status: 400 });

export const prestamoRepository = {
  async conceptos(): Promise<IConceptoPrestamo[]> {
    if (!modoDemo()) return api.conceptos();
    return CONCEPTOS;
  },
  async contrato(empleadoId: number): Promise<IContratoPrestamo> {
    if (!modoDemo()) return api.contrato(empleadoId);
    return { id: empleadoId, inicio: "2024-01-01" };
  },
  async prestamos(contratoId: number): Promise<IPrestamo[]> {
    if (!modoDemo()) return api.prestamos(contratoId);
    return prestamos.filter((p) => p.contratoId === contratoId);
  },
  async movimientos(prestamoId: number): Promise<IMovimientoPrestamo[]> {
    if (!modoDemo()) return api.movimientos(prestamoId);
    return movimientos.filter((m) => m.prestamoId === prestamoId);
  },
  async abrir(contratoId: number, p: INuevoPrestamo): Promise<IPrestamo> {
    if (!p.conceptoId || !p.abiertoEn) throw invalido("El concepto y la fecha de apertura son obligatorios.");
    if (!(p.total > 0) || !(p.cuota > 0)) throw invalido("El valor total y la cuota deben ser mayores a cero.");
    if (!modoDemo()) return api.abrir(contratoId, p);
    const nuevo: IPrestamo = { id: ++sig, contratoId, empleadoId: contratoId, conceptoId: p.conceptoId, total: p.total, cuota: p.cuota, saldo: p.total, estado: "ACTIVO", abiertoEn: p.abiertoEn, cerradoEn: "", motivo: p.motivo, ultimoPeriodoId: null };
    prestamos.push(nuevo);
    movimientos.push({ id: ++sig, prestamoId: nuevo.id, periodoId: null, tipo: "APERTURA", valor: p.total, referencia: "", fecha: `${p.abiertoEn}T00:00:00Z` });
    return nuevo;
  },
  async cancelar(prestamoId: number, fecha: string): Promise<IPrestamo> {
    if (!fecha) throw invalido("La fecha de cancelación es obligatoria.");
    if (!modoDemo()) return api.cancelar(prestamoId, fecha);
    const p = prestamos.find((x) => x.id === prestamoId);
    if (!p) throw new ServerApiError({ message: "El préstamo no existe.", status: 404 });
    Object.assign(p, { estado: "ANULADO", cerradoEn: fecha });
    movimientos.push({ id: ++sig, prestamoId, periodoId: null, tipo: "ANULADO", valor: p.saldo, referencia: "", fecha: `${fecha}T00:00:00Z` });
    return p;
  },
};
