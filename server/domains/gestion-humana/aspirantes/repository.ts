import "server-only";

import { ASPIRANTES } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { aspirantePerseo } from "./perseo";
import type { EstadoAspirante, IAspirante, IAspiranteForm } from "./types";

/** Hoja de vida de aspirantes (HojaVidaAspirante del PHP). PERSEO_DEMO=true: datos de ejemplo; si no, perseo.ts. */
let aspirantes: IAspirante[] = [...ASPIRANTES];

export const aspiranteRepository = {
  async list(): Promise<IAspirante[]> {
    if (!modoDemo()) return aspirantePerseo.list();
    return aspirantes;
  },
  async getById(id: number): Promise<IAspirante> {
    if (!modoDemo()) return aspirantePerseo.getById(id);
    const a = aspirantes.find((x) => x.id === id);
    if (!a) throw new ServerApiError({ message: `No existe el aspirante ${id}.`, status: 404 });
    return a;
  },
  /** Precarga al crear empleado: sólo aspirantes aprobados (validarCampoLlave del PHP). */
  async aprobadoPorCedula(cedula: string): Promise<IAspirante | null> {
    if (!modoDemo()) return aspirantePerseo.aprobadoPorCedula(cedula);
    return aspirantes.find((a) => a.cedula === cedula && a.estado === "Aprobado") ?? null;
  },
  async cambiarEstado(id: number, estado: EstadoAspirante): Promise<IAspirante> {
    if (!modoDemo()) return aspirantePerseo.cambiarEstado(id, estado);
    const a = await aspiranteRepository.getById(id);
    if (a.estado === "Contratado") throw new ServerApiError({ message: "El aspirante ya fue contratado.", status: 409 });
    const nuevo = { ...a, estado };
    aspirantes = aspirantes.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
  async guardar(form: IAspiranteForm): Promise<IAspirante> {
    if (!modoDemo()) return aspirantePerseo.guardar(form);
    if (!form.nombre || !form.cedula || !form.vacante) throw new ServerApiError({ message: "Nombre, identificación y vacante son obligatorios.", status: 400 });
    if (form.id) {
      const a = await aspiranteRepository.getById(form.id);
      const nuevo: IAspirante = { ...a, ...form, id: a.id };
      aspirantes = aspirantes.map((x) => (x.id === a.id ? nuevo : x));
      return nuevo;
    }
    if (aspirantes.some((a) => a.cedula === form.cedula)) throw new ServerApiError({ message: `Ya existe un aspirante con identificación ${form.cedula}.`, status: 409 });
    const nuevo: IAspirante = { ...form, id: Math.max(0, ...aspirantes.map((a) => a.id)) + 1, estado: "Nuevo" };
    aspirantes = [nuevo, ...aspirantes];
    return nuevo;
  },
  async eliminar(id: number): Promise<void> {
    if (!modoDemo()) return aspirantePerseo.eliminar(id);
    const a = await aspiranteRepository.getById(id);
    if (a.estado === "Contratado") throw new ServerApiError({ message: "No se puede eliminar un aspirante contratado.", status: 409 });
    aspirantes = aspirantes.filter((x) => x.id !== id);
  },
};
