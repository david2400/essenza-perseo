"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineXMark, HiOutlineShieldCheck } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Aviso, Avatar, Boton, Pagina, Pill, Selector, Tarjeta, fecha, type Tono } from "@/components/perseo";
import { resolverActualizacionServerAction } from "@/app/[locale]/(protected)/gestion-humana/actualizacion-datos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IActualizacion } from "../models/actualizacion.interface";

const TONO: Record<IActualizacion["estado"], Tono> = { Pendiente: "advertencia", Aprobado: "exito", Rechazado: "peligro" };

/** Cola de revisión de las solicitudes de actualización de datos que hacen los empleados. */
export function ActualizacionesManager({ initialData }: { initialData: IActualizacion[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [estado, setEstado] = React.useState("Pendiente");
  const visibles = filas.filter((a) => !estado || a.estado === estado);
  const [selId, setSelId] = React.useState<number | null>(visibles[0]?.id ?? null);
  const sel = filas.find((a) => a.id === selId) ?? null;
  const [enviando, setEnviando] = React.useState(false);

  const resolver = async (aprobar: boolean) => {
    if (!sel) return;
    setEnviando(true);
    const r = await ejecutarAccion(
      () => resolverActualizacionServerAction(sel.id, aprobar),
      aprobar ? "Cambios aprobados. La hoja de vida quedó actualizada." : "Solicitud rechazada.",
    );
    setEnviando(false);
    if (r) setFilas((fs) => fs.map((x) => (x.id === r.id ? r : x)));
  };

  return (
    <Pagina
      eyebrow='Gestión humana'
      titulo='Actualización de datos'
      descripcion='Solicitudes de cambio de datos personales enviadas por los empleados. Al aprobar, los nuevos valores se escriben en la hoja de vida.'
      demo>
      <div className='grid gap-4 lg:grid-cols-[22rem_1fr]'>
        <Tarjeta
          titulo='Solicitudes'
          sinPadding
          acciones={<Selector aria-label='Estado' className='w-36' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={["Pendiente", "Aprobado", "Rechazado"]} vacio='Todas' />}>
          <ul className='scrollbar-thin max-h-[36rem] divide-y divide-border overflow-y-auto'>
            {visibles.length === 0 ? <li className='px-4 py-8 text-center text-sm text-muted-foreground'>No hay solicitudes en este estado.</li> : null}
            {visibles.map((a) => (
              <li key={a.id}>
                <button
                  type='button'
                  onClick={() => setSelId(a.id)}
                  className={cn("focus-ring flex w-full items-center gap-3 px-4 py-3 text-left", a.id === selId ? "bg-accent" : "hover:bg-muted")}>
                  <Avatar nombre={a.empleado.nombre} tamano='sm' />
                  <span className='min-w-0 flex-1'>
                    <span className='block truncate text-sm font-medium text-foreground'>{a.empleado.nombre}</span>
                    <span className='block text-xs text-muted-foreground'>
                      {fecha(a.fecha)} · {a.cambios.length} cambios
                    </span>
                  </span>
                  <Pill tono={TONO[a.estado]}>{a.estado}</Pill>
                </button>
              </li>
            ))}
          </ul>
        </Tarjeta>
        {sel ? (
          <Tarjeta
            titulo='Comparar cambios'
            descripcion={`${sel.empleado.nombre} · CC ${Number(sel.empleado.cedula).toLocaleString("es-CO")} · ${sel.empleado.cargo}`}
            acciones={
              sel.estado === "Pendiente" ? (
                <>
                  <Boton variante='peligro' icono={HiOutlineXMark} disabled={enviando} onClick={() => resolver(false)}>
                    Rechazar
                  </Boton>
                  <Boton variante='primario' icono={HiOutlineCheck} disabled={enviando} onClick={() => resolver(true)}>
                    Aprobar y actualizar hoja de vida
                  </Boton>
                </>
              ) : (
                <Pill tono={TONO[sel.estado]}>{sel.estado}</Pill>
              )
            }>
            <div className='overflow-x-auto'>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='border-b border-border text-left text-xs text-muted-foreground'>
                    <th className='py-2 pr-4 font-medium'>Campo</th>
                    <th className='py-2 pr-4 font-medium'>Valor actual</th>
                    <th className='py-2 font-medium'>Valor nuevo</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-border'>
                  {sel.cambios.map((c) => (
                    <tr key={c.campo}>
                      <td className='py-2.5 pr-4 font-medium text-foreground'>{c.campo}</td>
                      <td className='py-2.5 pr-4 text-muted-foreground line-through decoration-muted-foreground/40'>{c.actual || "—"}</td>
                      <td className='py-2.5'>
                        <span className='rounded bg-[hsl(var(--success)/0.1)] px-1.5 py-0.5 text-[hsl(var(--success))]'>{c.nuevo}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Aviso tono='info' icono={HiOutlineShieldCheck} className='mt-4'>
              Quién aprueba, cuándo y el valor anterior de cada campo quedan registrados en el historial del empleado.
            </Aviso>
          </Tarjeta>
        ) : (
          <Tarjeta>
            <p className='py-12 text-center text-sm text-muted-foreground'>Seleccione una solicitud para revisar los cambios.</p>
          </Tarjeta>
        )}
      </div>
    </Pagina>
  );
}
