"use client";

import { Avatar, Campo, Pill, Selector, Tarjeta, cop, fecha } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoSelector } from "@/server/domains/gestion-humana/empleados/lista";

/** Selector de empleado con su ficha resumida (cargo, contrato, salario). */
export function SelectorEmpleado({ empleados, valor, alCambiar, titulo = "Empleado" }: { empleados: Pick<IEmpleado, CampoSelector>[]; valor: string; alCambiar: (id: string) => void; titulo?: string }) {
  const e = empleados.find((x) => String(x.id) === valor);
  return (
    <Tarjeta titulo={titulo}>
      <div className='grid gap-4 md:grid-cols-[minmax(0,22rem)_1fr] md:items-center'>
        <Campo etiqueta='Buscar empleado' requerido>
          <Selector value={valor} onChange={(ev) => alCambiar(ev.target.value)} vacio='Seleccione…' opciones={empleados.map((x) => ({ valor: String(x.id), texto: `${x.nombre} · ${x.cedula}` }))} />
        </Campo>
        {e ? (
          <div className='flex min-w-0 items-center gap-3'>
            <Avatar nombre={e.nombre} />
            <div className='min-w-0 text-sm'>
              <p className='truncate font-medium text-foreground'>
                {e.nombre} <span className='text-muted-foreground'>· CC {Number(e.cedula).toLocaleString("es-CO")}</span>
              </p>
              <p className='truncate text-muted-foreground'>
                {e.cargo} · {e.tipoContrato} desde {fecha(e.fechaIngreso)} · {cop(e.salario)}
              </p>
            </div>
            <Pill tono={e.estado === "Activo" ? "exito" : "neutro"}>{e.estado}</Pill>
          </div>
        ) : (
          <p className='text-sm text-muted-foreground'>Seleccione un empleado con contrato activo.</p>
        )}
      </div>
    </Tarjeta>
  );
}
