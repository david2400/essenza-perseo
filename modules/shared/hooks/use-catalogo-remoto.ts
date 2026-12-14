"use client";

import type { Registro, TipoRegistro } from "@/server/domains/tablas/registros/types";
import { cambiarEstadoRegistroServerAction, guardarRegistroServerAction } from "@/app/[locale]/(protected)/tablas/actions";
import { ejecutarAccion } from "../utils/feedback";

/** Conecta el componente `Catalogo` con las server actions del catálogo `tipo`. */
export function useCatalogoRemoto(tipo: TipoRegistro, singular: string, idCampo = "id") {
  return {
    idCampo,
    alGuardar: (r: Registro, nuevo: boolean) =>
      ejecutarAccion(() => guardarRegistroServerAction(tipo, r, nuevo, idCampo), nuevo ? `Se creó ${singular}.` : `Se actualizó ${singular}.`),
    alCambiarEstado: async (r: Registro, estado: "A" | "I") =>
      (await ejecutarAccion(() => cambiarEstadoRegistroServerAction(tipo, r[idCampo], estado, idCampo), estado === "A" ? `Se activó ${singular}.` : `Se inactivó ${singular}.`)) !== null,
  };
}
