import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { modoDemo } from "@/server/lib/fuente-datos";
import { paises } from "./lugares";
import { empleadoRepository } from "./repository";
export { getEtnias, getListasIdentidad, getParentescos, getTiposDocumento } from "./identidad-catalogos";
import type { IFiltroEmpleados, IFotoEmpleado, IPais } from "./types";

export const getEmpleados = cache((filtro?: IFiltroEmpleados) => empleadoRepository.list(filtro));
export const getEmpleadoById = cache((id: number) => empleadoRepository.getById(id));
export const getHojaVida = cache((id: number) => empleadoRepository.getHojaVida(id));
/** Si la foto falla, la ficha y el formulario se muestran igual. */
export const getFotoEmpleado = cache(async (id: number): Promise<IFotoEmpleado> => {
  try {
    return { src: await empleadoRepository.foto(id), disponible: true };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[empleados] No se pudo consultar la foto del empleado ${id}`, error);
    return { src: null, disponible: false };
  }
});
/** Países para nacimiento y expedición; vacío = solo Colombia. */
export const getPaises = cache(async (): Promise<IPais[]> => (modoDemo() ? [] : paises()));
export const getCapacidadCredito = cache((id: number) => empleadoRepository.capacidadCredito(id));
export const getEmpleadosResumen = cache(() => empleadoRepository.resumen());
export const getOpcionesHojaVida = cache(() => empleadoRepository.opcionesHojaVida());
