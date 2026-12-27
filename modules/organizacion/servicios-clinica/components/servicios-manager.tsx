"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlineNoSymbol, HiOutlineUserPlus } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Boton, BotonIcono, Campo, Estado, Pagina, PanelLateral, Persona, Selector, Tabla, Tarjeta, fecha, type Columna, type Registro } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import { asignarPersonalServicioServerAction, cambiarEstadoAsignacionServerAction } from "@/app/[locale]/(protected)/organizacion/servicios-clinica/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAsignacionServicio } from "../models/servicio.interface";

/** Personal asignado a cada servicio de la clínica. */
export function ServiciosManager({ servicios, initialData, empleados }: { servicios: Registro[]; initialData: IAsignacionServicio[]; empleados: Pick<IEmpleado, "id" | "cedula" | "nombre">[] }) {
  const activos = servicios.filter((s) => s.estado === "A").map((s) => String(s.nombre));
  const [filas, setFilas] = React.useState(initialData);
  const [servicio, setServicio] = React.useState(activos[0] ?? "");
  const [abierto, setAbierto] = React.useState(false);
  const [empleadoId, setEmpleadoId] = React.useState("");

  const actualizar = (a: IAsignacionServicio) => setFilas((fs) => (fs.some((x) => x.id === a.id) ? fs.map((x) => (x.id === a.id ? a : x)) : [a, ...fs]));
  const asignar = async () => {
    if (!empleadoId) return;
    const r = await ejecutarAccion(() => asignarPersonalServicioServerAction(servicio, Number(empleadoId)), "Personal asignado al servicio.");
    if (r) {
      actualizar(r);
      setAbierto(false);
      setEmpleadoId("");
    }
  };
  const alternar = async (a: IAsignacionServicio) => {
    const estado = a.estado === "A" ? "I" : "A";
    const r = await ejecutarAccion(() => cambiarEstadoAsignacionServerAction(a.id, estado), estado === "A" ? "Asignación activada." : "Asignación inactivada.");
    if (r) actualizar(r);
  };

  const columnas: Columna<IAsignacionServicio>[] = [
    { id: "n", titulo: "Empleado", valor: (a) => `${a.nombre} ${a.cedula}`, celda: (a) => <Persona nombre={a.nombre} detalle={`CC ${a.cedula}`} />, fija: true },
    { id: "c", titulo: "Cargo", valor: (a) => a.cargo },
    { id: "e", titulo: "Estado", valor: (a) => a.estado, celda: (a) => <Estado valor={a.estado} /> },
    { id: "f", titulo: "Fecha adición", valor: (a) => a.fechaAdicion, celda: (a) => fecha(a.fechaAdicion) },
    { id: "u", titulo: "Usuario adición", valor: (a) => a.usuario },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (a) =>
        a.estado === "A" ? (
          <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => alternar(a)} />
        ) : (
          <BotonIcono icono={HiOutlineArrowPath} etiqueta='Activar' onClick={() => alternar(a)} />
        ),
    },
  ];

  return (
    <Pagina eyebrow='Organización' titulo='Servicios clínica' descripcion='Asignación del personal asistencial a los servicios de la clínica.' demo>
      <div className='grid gap-4 lg:grid-cols-[16rem_1fr]'>
        <Tarjeta titulo='Servicios' sinPadding className='lg:self-start'>
          <ul className='p-2'>
            {activos.map((s) => {
              const n = filas.filter((a) => a.servicio === s && a.estado === "A").length;
              return (
                <li key={s}>
                  <button
                    type='button'
                    onClick={() => setServicio(s)}
                    className={cn("focus-ring flex w-full items-center justify-between rounded-md px-3 py-2 text-sm", s === servicio ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted")}>
                    {s}
                    <span className='rounded-full bg-muted px-2 text-xs tabular-nums'>{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Tarjeta>
        <Tarjeta
          titulo={`Personal asignado a ${servicio}`}
          acciones={
            <Boton variante='primario' icono={HiOutlineUserPlus} onClick={() => setAbierto(true)}>
              Asignar personal
            </Boton>
          }>
          <Tabla columnas={columnas} filas={filas.filter((a) => a.servicio === servicio)} clave={(a) => a.id} buscar='Buscar empleado' exportar={`servicio-${servicio}`} />
        </Tarjeta>
      </div>
      <PanelLateral
        abierto={abierto}
        alCambiar={setAbierto}
        titulo={`Asignar personal a ${servicio}`}
        pie={
          <>
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!empleadoId} onClick={asignar}>
              Asignar
            </Boton>
          </>
        }>
        <Campo etiqueta='Empleado' requerido>
          <Selector value={empleadoId} onChange={(e) => setEmpleadoId(e.target.value)} vacio='Seleccione…' opciones={empleados.map((e) => ({ valor: String(e.id), texto: `${e.nombre} · CC ${e.cedula}` }))} />
        </Campo>
      </PanelLateral>
    </Pagina>
  );
}
