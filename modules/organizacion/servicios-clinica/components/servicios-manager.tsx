"use client";

import * as React from "react";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineUserMinus, HiOutlineUserPlus } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, Pagina, PanelLateral, Persona, Pill, Tabla, Tarjeta, type Columna } from "@/components/perseo";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import {
  actualizarServicioServerAction,
  asignarPersonalServicioServerAction,
  crearServicioServerAction,
  quitarServicioEmpleadoServerAction,
} from "@/app/[locale]/(protected)/organizacion/servicios-clinica/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAsignacionServicio, IServicioOrganizacion } from "../models/servicio.interface";

type Empleado = Pick<IEmpleado, "id" | "cedula" | "nombre">;
type Edicion = { id: number | null; nombre: string; activo: boolean };

/**
 * Servicios de la organización (ServiciosClinica y EmpleadosServicios del PHP). Cada empleado pertenece a un
 * solo servicio: asignarlo a otro reemplaza el anterior.
 */
export function ServiciosManager({ demo = true, servicios: inicialServicios, initialData, empleados }: { demo?: boolean; servicios: IServicioOrganizacion[]; initialData: IAsignacionServicio[]; empleados: Empleado[] }) {
  const [servicios, setServicios] = React.useState(inicialServicios);
  const [filas, setFilas] = React.useState(initialData);
  const [servicioId, setServicioId] = React.useState<number | null>(inicialServicios.find((s) => s.activo)?.id ?? inicialServicios[0]?.id ?? null);
  const [asignando, setAsignando] = React.useState(false);
  const [empleado, setEmpleado] = React.useState<Empleado | null>(null);
  const [edicion, setEdicion] = React.useState<Edicion | null>(null);
  const [quitar, setQuitar] = React.useState<IAsignacionServicio | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const porId = React.useMemo(() => new Map(empleados.map((e) => [e.id, e])), [empleados]);
  const actual = servicios.find((s) => s.id === servicioId) ?? null;
  const previo = empleado ? filas.find((a) => a.empleadoId === empleado.id) : undefined;

  const asignar = async () => {
    if (!empleado || !actual) return;
    setOcupado(true);
    const e = empleado.id;
    const s = actual.id;
    const r = await ejecutarAccion(() => asignarPersonalServicioServerAction(e, s), "Personal asignado al servicio.");
    setOcupado(false);
    if (r) {
      setFilas(r);
      setAsignando(false);
      setEmpleado(null);
    }
  };
  const confirmarQuitar = async () => {
    const a = quitar;
    setQuitar(null);
    if (!a) return;
    const r = await ejecutarAccion(() => quitarServicioEmpleadoServerAction(a.empleadoId), "Asignación retirada.");
    if (r) setFilas(r);
  };
  const guardarServicio = async () => {
    if (!edicion) return;
    setOcupado(true);
    const e = edicion;
    const r = await ejecutarAccion(() => (e.id === null ? crearServicioServerAction(e.nombre, e.activo) : actualizarServicioServerAction(e.id, { nombre: e.nombre, activo: e.activo })), "Servicio guardado.");
    setOcupado(false);
    if (r) {
      setServicios((xs) => (xs.some((x) => x.id === r.id) ? xs.map((x) => (x.id === r.id ? r : x)) : [...xs, r]).sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setFilas((fs) => fs.map((a) => (a.servicioId === r.id ? { ...a, servicio: r.nombre } : a)));
      setServicioId(r.id);
      setEdicion(null);
    }
  };

  const columnas: Columna<IAsignacionServicio>[] = [
    {
      id: "n",
      titulo: "Empleado",
      valor: (a) => `${porId.get(a.empleadoId)?.nombre ?? ""} ${a.cedula}`,
      celda: (a) => <Persona nombre={porId.get(a.empleadoId)?.nombre ?? `Empleado ${a.empleadoId}`} detalle={`CC ${a.cedula}`} />,
      fija: true,
    },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      ordenable: false,
      celda: (a) => <BotonIcono icono={HiOutlineUserMinus} etiqueta='Quitar del servicio' tono='peligro' onClick={() => setQuitar(a)} />,
    },
  ];

  return (
    <Pagina eyebrow='Organización' titulo='Servicios de la organización' descripcion='Servicios y personal asignado a cada uno. Un empleado pertenece a un solo servicio.' demo={demo}>
      <div className='grid gap-4 lg:grid-cols-[18rem_1fr]'>
        <Tarjeta
          titulo='Servicios'
          sinPadding
          className='lg:self-start'
          acciones={<BotonIcono icono={HiOutlinePlus} etiqueta='Nuevo servicio' onClick={() => setEdicion({ id: null, nombre: "", activo: true })} />}>
          <ul className='p-2'>
            {servicios.length === 0 ? <li className='px-3 py-6 text-center text-sm text-muted-foreground'>No hay servicios.</li> : null}
            {servicios.map((s) => {
              const n = filas.filter((a) => a.servicioId === s.id).length;
              return (
                <li key={s.id}>
                  <button
                    type='button'
                    onClick={() => setServicioId(s.id)}
                    className={cn(
                      "focus-ring flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm",
                      s.id === servicioId ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted",
                      !s.activo && "opacity-60",
                    )}>
                    <span className='truncate'>{s.nombre}</span>
                    <span className='flex items-center gap-1'>
                      {!s.activo ? <Pill tono='neutro' punto={false}>Inactivo</Pill> : null}
                      <span className='rounded-full bg-muted px-2 text-xs tabular-nums'>{n}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Tarjeta>
        <Tarjeta
          titulo={actual ? `Personal asignado a ${actual.nombre}` : "Personal asignado"}
          acciones={
            actual ? (
              <div className='flex gap-2'>
                <Boton icono={HiOutlinePencilSquare} onClick={() => setEdicion({ id: actual.id, nombre: actual.nombre, activo: actual.activo })}>
                  Editar servicio
                </Boton>
                <Boton variante='primario' icono={HiOutlineUserPlus} onClick={() => setAsignando(true)}>
                  Asignar personal
                </Boton>
              </div>
            ) : null
          }>
          <Tabla columnas={columnas} filas={filas.filter((a) => a.servicioId === servicioId)} clave={(a) => a.id} buscar='Buscar empleado' exportar={actual ? `servicio-${actual.nombre}` : undefined} vacio='No hay personal asignado a este servicio.' />
        </Tarjeta>
      </div>

      <PanelLateral
        abierto={asignando}
        alCambiar={(v) => (setAsignando(v), v || setEmpleado(null))}
        titulo={`Asignar personal a ${actual?.nombre ?? ""}`}
        pie={
          <>
            <Boton onClick={() => setAsignando(false)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!empleado || ocupado} onClick={asignar}>
              Asignar
            </Boton>
          </>
        }>
        <div className='flex flex-col gap-4'>
          <Campo etiqueta='Empleado' requerido>
            <BuscadorEmpleado id='servicio-empleado' empleados={empleados} alElegir={setEmpleado} />
          </Campo>
          {previo && previo.servicioId !== servicioId ? (
            <Aviso tono='advertencia' titulo='Ya tiene servicio'>
              {empleado?.nombre} está en {previo.servicio}. Al asignarlo aquí sale de ese servicio.
            </Aviso>
          ) : null}
          {previo && previo.servicioId === servicioId ? <Aviso tono='info'>{empleado?.nombre} ya está asignado a este servicio.</Aviso> : null}
        </div>
      </PanelLateral>

      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        titulo={edicion?.id === null ? "Nuevo servicio" : "Editar servicio"}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!edicion?.nombre.trim() || ocupado} onClick={guardarServicio}>
              Guardar
            </Boton>
          </>
        }>
        {edicion ? (
          <div className='flex flex-col gap-4'>
            <Campo etiqueta='Nombre' requerido>
              <Entrada value={edicion.nombre} maxLength={100} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} />
            </Campo>
            <label className='flex items-center gap-2 text-sm'>
              <input type='checkbox' checked={edicion.activo} onChange={(e) => setEdicion({ ...edicion, activo: e.target.checked })} />
              Activo
            </label>
          </div>
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={!!quitar}
        alCambiar={(v) => !v && setQuitar(null)}
        titulo='Quitar del servicio'
        mensaje={quitar ? `${porId.get(quitar.empleadoId)?.nombre ?? `CC ${quitar.cedula}`} queda sin servicio asignado.` : ""}
        textoAccion='Quitar'
        variante='peligro'
        alConfirmar={confirmarQuitar}
      />
    </Pagina>
  );
}
