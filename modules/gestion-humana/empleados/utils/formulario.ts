import * as React from "react";
import { notificar } from "@/components/perseo";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ActionResult } from "@/server/lib/types/action.type";
import type { IOpcion } from "../models/empleado.interface";
import type { Errores } from "./reglas-familia";

/** Propiedades que recibe una Entrada o un Selector del formulario. */
export interface PropiedadesCampo {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  "aria-invalid"?: true;
}

/** Estado común de los paneles de familia y estudios: datos, errores por campo y guardado. */
export function useFormularioPanel<T extends object>(inicial: T, validar: (d: T) => Errores, guardar: (d: T) => Promise<ActionResult<{ aviso?: string }>>, alGuardar: () => void) {
  const [d, setD] = React.useState<T>(inicial);
  const [errores, setErrores] = React.useState<Errores>({});
  const [ocupado, setOcupado] = React.useState(false);
  const cambiar = (cambios: Partial<T>) => {
    setD((x) => ({ ...x, ...cambios }));
    setErrores((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in cambios))));
  };
  return {
    d,
    errores,
    ocupado,
    cambiar,
    campo: (k: keyof T & string): PropiedadesCampo => ({
      value: String(d[k] ?? ""),
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => cambiar({ [k]: e.target.value } as Partial<T>),
      "aria-invalid": errores[k] ? true : undefined,
    }),
    enviar: async (e: React.FormEvent) => {
      e.preventDefault();
      const nuevos = validar(d);
      setErrores(nuevos);
      if (Object.keys(nuevos).length) return notificar(`Revise ${Object.keys(nuevos).length} campo(s) del formulario.`, "error");
      setOcupado(true);
      const r = await ejecutarAccion(() => guardar(d), "Se guardaron los cambios.");
      setOcupado(false);
      if (!r) return;
      if (r.aviso) notificar(r.aviso, "aviso");
      alGuardar();
    },
  };
}

/** Opciones activas, más la que ya tiene guardada el registro aunque esté inactiva. */
export const opcionesPara = (opciones: IOpcion[], actual: string) => opciones.filter((o) => o.activo || o.valor === actual);
