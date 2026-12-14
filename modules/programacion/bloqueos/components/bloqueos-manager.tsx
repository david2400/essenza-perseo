"use client";

import * as React from "react";
import { HiOutlineLockClosed, HiOutlineLockOpen } from "react-icons/hi2";
import { Boton, Pagina, Persona, Pill, Selector, Tabla, Tarjeta, fecha, type Columna } from "@/components/perseo";
import { alternarBloqueoServerAction, reasignarProgramadorServerAction } from "@/app/[locale]/(protected)/programacion/bloqueos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IBloqueo, IProgramador } from "../models/programacion.interface";

/** Bloqueo de la programación por periodo y unidad, y reasignación de la persona que asigna turnos. */
export function BloqueosManager({ bloqueos: iniciales, programadores: progIniciales }: { bloqueos: IBloqueo[]; programadores: IProgramador[] }) {
  const [bloqueos, setBloqueos] = React.useState(iniciales);
  const [programadores, setProgramadores] = React.useState(progIniciales);
  const [reasignar, setReasignar] = React.useState<Record<number, string>>({});
  const opciones = [...new Set(progIniciales.map((p) => p.programador))];

  const alternar = async (b: IBloqueo) => {
    const r = await ejecutarAccion(() => alternarBloqueoServerAction(b.id), b.estado === "Bloqueado" ? "Programación desbloqueada." : "Programación bloqueada.");
    if (r) setBloqueos((bs) => bs.map((x) => (x.id === r.id ? r : x)));
  };
  const guardar = async (p: IProgramador) => {
    const nuevo = reasignar[p.empleadoId];
    if (!nuevo) return;
    const r = await ejecutarAccion(() => reasignarProgramadorServerAction(p.empleadoId, nuevo), `${p.nombre} reasignado a ${nuevo}.`);
    if (r) setProgramadores((ps) => ps.map((x) => (x.empleadoId === r.empleadoId ? r : x)));
  };

  const colBloqueo: Columna<IBloqueo>[] = [
    { id: "p", titulo: "Periodo", valor: (b) => b.periodo },
    { id: "u", titulo: "Unidad", valor: (b) => b.unidad },
    { id: "e", titulo: "Estado", valor: (b) => b.estado, celda: (b) => <Pill tono={b.estado === "Bloqueado" ? "peligro" : "exito"}>{b.estado}</Pill> },
    { id: "f", titulo: "Último cambio", valor: (b) => b.fecha, celda: (b) => `${fecha(b.fecha)} · ${b.usuario}` },
    {
      id: "a",
      titulo: <span className='sr-only'>Acción</span>,
      alinear: "der",
      celda: (b) => (
        <Boton tamano='sm' icono={b.estado === "Bloqueado" ? HiOutlineLockOpen : HiOutlineLockClosed} onClick={() => alternar(b)}>
          {b.estado === "Bloqueado" ? "Desbloquear" : "Bloquear"}
        </Boton>
      ),
    },
  ];
  const colProg: Columna<IProgramador>[] = [
    { id: "n", titulo: "Empleado", valor: (p) => `${p.nombre} ${p.cedula}`, celda: (p) => <Persona nombre={p.nombre} detalle={p.cargo} /> },
    { id: "pr", titulo: "Programador actual", valor: (p) => p.programador },
    {
      id: "r",
      titulo: "Reasignar a",
      ordenable: false,
      celda: (p) => (
        <span className='flex items-center gap-2'>
          <Selector aria-label={`Reasignar ${p.nombre}`} className='w-44' value={reasignar[p.empleadoId] ?? ""} onChange={(e) => setReasignar((x) => ({ ...x, [p.empleadoId]: e.target.value }))} opciones={opciones.filter((o) => o !== p.programador)} vacio='Seleccione…' />
          <Boton tamano='sm' disabled={!reasignar[p.empleadoId]} onClick={() => guardar(p)}>
            Reasignar
          </Boton>
        </span>
      ),
    },
  ];

  return (
    <Pagina eyebrow='Programación de turnos' titulo='Bloqueos y programadores' descripcion='Una programación bloqueada no admite cambios de turnos. Cada empleado tiene una persona que le asigna turnos.' demo>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Tarjeta titulo='Bloqueo de programación'>
          <Tabla columnas={colBloqueo} filas={bloqueos} clave={(b) => b.id} densa />
        </Tarjeta>
        <Tarjeta titulo='Persona que asigna turnos'>
          <Tabla columnas={colProg} filas={programadores} clave={(p) => p.empleadoId} buscar='Buscar por cédula o nombre' densa />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
