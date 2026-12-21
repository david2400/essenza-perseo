"use client";

import * as React from "react";
import { Entrada } from "@/components/perseo";
import type { IEmpleadoMenu } from "../models/vale-menu.interface";

const etiqueta = (e: IEmpleadoMenu) => `${e.cedula} · ${e.nombre}`;

/** Buscador por cédula o nombre (buscarEmpleado del PHP). */
export function BuscadorEmpleado({ id, empleados, alElegir }: { id: string; empleados: IEmpleadoMenu[]; alElegir: (e: IEmpleadoMenu | null) => void }) {
  const [texto, setTexto] = React.useState("");
  const lista = `${id}-lista`;
  return (
    <>
      <Entrada
        id={id}
        list={lista}
        placeholder='Cédula o nombre'
        value={texto}
        onChange={(e) => {
          const v = e.target.value;
          setTexto(v);
          const encontrado = empleados.find((x) => etiqueta(x) === v || x.cedula === v.trim());
          alElegir(encontrado ?? null);
        }}
      />
      <datalist id={lista}>
        {empleados.map((e) => (
          <option key={e.id} value={etiqueta(e)} />
        ))}
      </datalist>
    </>
  );
}
