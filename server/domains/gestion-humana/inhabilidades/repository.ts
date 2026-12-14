import "server-only";

import { INHABILIDADES } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import type { IInhabilidad, IInhabilidadForm } from "./types";

/** Consulta de inhabilidades (Inhabilidades / ReporteInhabilidades del PHP). */
let registros: IInhabilidad[] = [...INHABILIDADES];

export const inhabilidadRepository = {
  async list(): Promise<IInhabilidad[]> {
    return registros;
  },
  async registrar(form: IInhabilidadForm, usuario: string): Promise<IInhabilidad> {
    if (!form.cedula || !form.nombre || !form.fechaConsulta) throw new ServerApiError({ message: "Cédula, nombre y fecha de consulta son obligatorios.", status: 400 });
    const nuevo: IInhabilidad = { ...form, id: Math.max(0, ...registros.map((r) => r.id)) + 1, usuario, estado: "A" };
    registros = [nuevo, ...registros];
    return nuevo;
  },
};
