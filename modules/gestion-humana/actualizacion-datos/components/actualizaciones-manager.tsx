"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlinePencilSquare } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Aviso, Avatar, Boton, Confirmar, Pagina, PestanaContenido, Pestanas, Pill, Tabla, Tarjeta, fecha, num, type Columna } from "@/components/perseo";
import { aprobarEstudioServerAction, detalleActualizacionServerAction, marcarActualizacionAplicadaServerAction } from "@/app/[locale]/(protected)/gestion-humana/actualizacion-datos/actions";
import { Link } from "@/shared/i18n/routing";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IActualizacion, IDetalleActualizacion, IEstudioPendiente } from "../models/actualizacion.interface";

/**
 * Actualización de datos (ActualizacionEmpleados del PHP): talento humano compara lo que propuso el
 * empleado con la hoja de vida, lo aplica en el editor de la hoja de vida y marca la solicitud como aplicada.
 */
export function ActualizacionesManager({ demo = true, initialData, estudios: e0 }: { demo?: boolean; initialData: IActualizacion[]; estudios: IEstudioPendiente[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [estudios, setEstudios] = React.useState(e0);
  const [sel, setSel] = React.useState<IActualizacion | null>(null);
  const [detalle, setDetalle] = React.useState<IDetalleActualizacion | null>(null);
  const [cargando, setCargando] = React.useState(false);
  const [confirmar, setConfirmar] = React.useState(false);
  const [estudio, setEstudio] = React.useState<IEstudioPendiente | null>(null);

  const elegir = async (a: IActualizacion) => {
    setSel(a);
    setDetalle(null);
    setCargando(true);
    const r = await ejecutarAccion(() => detalleActualizacionServerAction(a.id, a.cedula));
    setCargando(false);
    if (r) setDetalle(r);
  };
  const aplicada = async () => {
    if (!sel) return;
    const id = sel.id;
    const r = await ejecutarAccion(() => marcarActualizacionAplicadaServerAction(id), "Solicitud marcada como aplicada.");
    if (r !== null) {
      setFilas((fs) => fs.filter((x) => x.id !== id));
      setSel(null);
      setDetalle(null);
    }
  };
  const aprobarEstudio = async () => {
    if (!estudio) return;
    const { empleadoId, estudioId } = estudio;
    const r = await ejecutarAccion(() => aprobarEstudioServerAction(empleadoId, estudioId), "Estudio aprobado.");
    if (r !== null) setEstudios((xs) => xs.filter((x) => x.estudioId !== estudioId));
  };

  const empleadoId = detalle?.empleadoId ?? sel?.empleadoId ?? null;
  const distintos = detalle?.cambios.filter((c) => c.actual !== "—" && c.actual.trim().toLowerCase() !== c.nuevo.trim().toLowerCase()).length ?? 0;

  const colEstudios: Columna<IEstudioPendiente>[] = [
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "t", titulo: "Tipo", valor: (x) => x.tipo },
    { id: "ti", titulo: "Título", valor: (x) => x.titulo },
    { id: "i", titulo: "Institución", valor: (x) => x.institucion },
    { id: "p", titulo: "Periodos", valor: (x) => x.periodos ?? 0, celda: (x) => (x.periodos ? `${num(x.periodos)} ${x.tipoPeriodo}`.trim() : "—"), alinear: "der" },
    { id: "f", titulo: "Finalizado", valor: (x) => (x.finalizado ? "Sí" : "No") },
    { id: "a", titulo: "Área", valor: (x) => x.area },
    {
      id: "x",
      titulo: <span className='sr-only'>Acción</span>,
      ordenable: false,
      alinear: "der",
      celda: (x) => (
        <Boton tamano='sm' icono={HiOutlineCheck} onClick={() => setEstudio(x)}>
          Aprobar
        </Boton>
      ),
    },
  ];

  return (
    <Pagina eyebrow='Gestión humana' titulo='Actualización de datos' descripcion='Datos que propusieron los empleados. Se aplican en la hoja de vida y luego se marcan como aplicados.' demo={demo}>
      <Pestanas
        items={[
          { valor: "datos", texto: "Datos personales", conteo: filas.length },
          { valor: "estudios", texto: "Estudios por aprobar", conteo: estudios.length },
        ]}>
        <PestanaContenido valor='datos'>
          <div className='grid gap-4 lg:grid-cols-[22rem_1fr]'>
            <Tarjeta titulo='Solicitudes pendientes' sinPadding>
              {filas.length === 0 ? <p className='p-4 text-sm text-muted-foreground'>No hay solicitudes pendientes.</p> : null}
              <ul className='max-h-[70vh] divide-y divide-border overflow-y-auto'>
                {filas.map((a) => (
                  <li key={a.id}>
                    <button type='button' onClick={() => void elegir(a)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50", sel?.id === a.id && "bg-muted")}>
                      <Avatar nombre={a.nombre || a.cedula} />
                      <span className='min-w-0'>
                        <span className='block truncate text-sm font-medium text-foreground'>{a.nombre || a.cedula}</span>
                        <span className='block truncate text-xs text-muted-foreground'>
                          {a.cedula} · {[a.cargo, a.area].filter(Boolean).join(" · ")}
                        </span>
                        <span className='block text-xs text-muted-foreground'>{a.fecha ? fecha(a.fecha) : ""}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Tarjeta>
            {!sel ? (
              <Aviso tono='info'>Seleccione una solicitud para comparar los datos.</Aviso>
            ) : (
              <Tarjeta
                titulo={detalle?.nombre || sel.nombre || sel.cedula}
                descripcion={`CC ${sel.cedula}${detalle ? ` · ${num(distintos)} dato(s) distintos a la hoja de vida` : ""}`}
                acciones={
                  <div className='flex gap-2'>
                    {empleadoId ? (
                      <Link href={`/empleados/${empleadoId}/editar`} className='inline-flex h-9 items-center gap-2 rounded-md border border-input px-3 text-sm font-medium hover:bg-muted'>
                        <HiOutlinePencilSquare className='h-4 w-4' />
                        Editar hoja de vida
                      </Link>
                    ) : null}
                    <Boton variante='primario' icono={HiOutlineCheck} disabled={!detalle} onClick={() => setConfirmar(true)}>
                      Marcar como aplicada
                    </Boton>
                  </div>
                }>
                {cargando ? <p className='text-sm text-muted-foreground'>Cargando…</p> : null}
                {detalle && !empleadoId ? <Aviso tono='advertencia'>No se encontró el empleado de esta cédula en Perseo; no hay hoja de vida para comparar.</Aviso> : null}
                {detalle ? (
                  <div className='scrollbar-thin overflow-x-auto'>
                    <table className='w-full text-sm'>
                      <thead className='bg-muted/50 text-xs text-muted-foreground'>
                        <tr>
                          <th className='px-3 py-2 text-left font-medium'>Dato</th>
                          <th className='px-3 py-2 text-left font-medium'>Hoja de vida</th>
                          <th className='px-3 py-2 text-left font-medium'>Propuesto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detalle.cambios.map((c) => {
                          const cambia = c.actual !== "—" && c.actual.trim().toLowerCase() !== c.nuevo.trim().toLowerCase();
                          return (
                            <tr key={c.campo} className='border-t border-border'>
                              <td className='px-3 py-2 font-medium text-foreground'>{c.campo}</td>
                              <td className='px-3 py-2 text-muted-foreground'>{c.actual || "—"}</td>
                              <td className={cn("px-3 py-2", cambia && "font-semibold text-foreground")}>
                                {c.nuevo}
                                {cambia ? (
                                  <Pill tono='advertencia' className='ml-2'>
                                    Cambia
                                  </Pill>
                                ) : null}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </Tarjeta>
            )}
          </div>
        </PestanaContenido>
        <PestanaContenido valor='estudios'>
          <Tarjeta sinPadding>
            <Tabla columnas={colEstudios} filas={estudios} clave={(x) => x.estudioId} buscar='Buscar' densa vacio='No hay estudios pendientes de aprobar.' />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>

      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Marcar como aplicada'
        textoAccion='Marcar como aplicada'
        mensaje='La solicitud sale de pendientes. Hágalo después de pasar los datos a la hoja de vida con "Editar hoja de vida"; marcarla no cambia la hoja de vida.'
        alConfirmar={aplicada}
      />
      <Confirmar
        abierto={estudio !== null}
        alCambiar={(v) => !v && setEstudio(null)}
        titulo='Aprobar estudio'
        textoAccion='Aprobar'
        mensaje={estudio ? `Se aprobará "${estudio.titulo}" (${estudio.institucion}) de la cédula ${estudio.cedula}.` : ""}
        alConfirmar={aprobarEstudio}
      />
    </Pagina>
  );
}
