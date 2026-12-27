"use client";

import * as React from "react";
import { Entrada } from "@/components/perseo";

export interface IEmpleadoBusqueda {
  id: number;
  cedula: string;
  nombre: string;
}

const etiqueta = (e: IEmpleadoBusqueda) => `${e.cedula} · ${e.nombre}`;

/** Buscador de funcionario por cédula o nombre (buscarEmpleado del PHP). */
export function BuscadorEmpleado<T extends IEmpleadoBusqueda>({ id, empleados, alElegir }: { id: string; empleados: T[]; alElegir: (e: T | null) => void }) {
  const [texto, setTexto] = React.useState("");
  return (
    <>
      <Entrada
        id={id}
        list={`${id}-lista`}
        placeholder='Cédula o nombre'
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          alElegir(empleados.find((x) => etiqueta(x) === e.target.value || x.cedula === e.target.value.trim()) ?? null);
        }}
      />
      <datalist id={`${id}-lista`}>
        {empleados.map((e) => (
          <option key={e.id} value={etiqueta(e)} />
        ))}
      </datalist>
    </>
  );
}
