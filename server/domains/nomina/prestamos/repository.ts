import "server-only";

import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { novedadRepository } from "../novedades/repository";
import { prestamoPerseo as api } from "./perseo";
import { aNovedad, aPrestamo, esPrestamo } from "./reglas";
import type { IConceptoPrestamo, INuevoPrestamo, IPagoPrestamo, IPrestamosEmpleado } from "./types";

const invalido = (message: string) => new ServerApiError({ message, status: 400 });

/** Préstamos sobre Novedades: aquí no hay reglas de nómina, solo se arma la novedad y se traduce lo que devuelve. */
export const prestamoRepository = {
  async conceptos(): Promise<IConceptoPrestamo[]> {
    return (await novedadRepository().conceptos()).filter((c) => c.clase === "DDN").map(({ id, codigo, nombre }) => ({ id, codigo, nombre }));
  },
  async deEmpleado(empleadoId: number): Promise<IPrestamosEmpleado> {
    const [novedades, anteriores] = await Promise.all([novedadRepository().deEmpleado(empleadoId), modoDemo() ? [] : api.anteriores(empleadoId)]);
    return { prestamos: novedades.filter(esPrestamo).map(aPrestamo), anteriores };
  },
  async pagos(id: number): Promise<IPagoPrestamo[]> {
    return modoDemo() ? [] : api.pagos(id);
  },
  async previsualizar(p: INuevoPrestamo): Promise<string[]> {
    if (!p.empleadoId || !p.conceptoId || !p.inicio) throw invalido("El empleado, el concepto y la fecha inicial son obligatorios.");
    return novedadRepository().previsualizar(aNovedad(p), null);
  },
  async registrar(p: INuevoPrestamo): Promise<string[]> {
    return novedadRepository().guardar(aNovedad(p), null);
  },
  async anular(id: number): Promise<void> {
    await novedadRepository().anular(id);
  },
  async terminar(id: number): Promise<void> {
    await novedadRepository().terminar(id);
  },
  async anularAnterior(id: number, fecha: string): Promise<void> {
    if (!fecha) throw invalido("La fecha de anulación es obligatoria.");
    if (!modoDemo()) await api.anularAnterior(id, fecha);
  },
};
