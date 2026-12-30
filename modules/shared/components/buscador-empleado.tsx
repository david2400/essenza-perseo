"use client";

import * as React from "react";
import { Entrada } from "@/components/perseo";

export interface IEmpleadoBusqueda {
  id: number;
  cedula: string;
  nombre: string;
}

export const etiquetaEmpleado = (e: IEmpleadoBusqueda) => `${e.cedula} · ${e.nombre}`;

/**
 * Buscador de funcionario por cédula o nombre (buscarEmpleado del PHP). `inicial` es el texto con que abre y
 * `alEscribir` recibe lo digitado, para distinguir el campo vacío de un texto que no corresponde a nadie.
 */
export function BuscadorEmpleado<T extends IEmpleadoBusqueda>({
  id,
  empleados,
  alElegir,
  inicial = "",
  alEscribir,
  invalido,
}: {
  id: string;
  empleados: T[];
  alElegir: (e: T | null) => void;
  inicial?: string;
  alEscribir?: (texto: string) => void;
  invalido?: boolean;
}) {
  const [texto, setTexto] = React.useState(inicial);
  return (
    <>
      <Entrada
        id={id}
        list={`${id}-lista`}
        placeholder='Cédula o nombre'
        aria-invalid={invalido || undefined}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          alElegir(empleados.find((x) => etiquetaEmpleado(x) === e.target.value || x.cedula === e.target.value.trim()) ?? null);
          alEscribir?.(e.target.value);
        }}
      />
      <datalist id={`${id}-lista`}>
        {empleados.map((e) => (
          <option key={e.id} value={etiquetaEmpleado(e)} />
        ))}
      </datalist>
    </>
  );
}
