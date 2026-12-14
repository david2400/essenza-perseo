"use client";

import * as React from "react";
import { HiOutlineCheckBadge } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Boton, CeldaPie, Entrada, Pagina, Pill, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import { ajustarAporteServerAction, darVoBoBorradorServerAction } from "@/app/[locale]/(protected)/seguridad-social/visto-bueno/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IBorradorPila, IRegistroAporte } from "../models/visto-bueno.interface";

const EDITABLES = ["ibcSalud", "salud", "ibcPension", "pension", "arl", "caja"] as const;
const TITULOS: Record<(typeof EDITABLES)[number], string> = { ibcSalud: "IBC salud", salud: "Salud", ibcPension: "IBC pensión", pension: "Pensión", arl: "ARL", caja: "Caja" };

/** Ajustes manuales y visto bueno de los borradores de la planilla PILA. */
export function BorradoresManager({ initialData }: { initialData: IBorradorPila[] }) {
  const [borradores, setBorradores] = React.useState(initialData);
  const [selId, setSelId] = React.useState(initialData[0]?.id ?? 0);
  const sel = borradores.find((b) => b.id === selId);
  const editable = sel?.estado === "Pendiente";
  const actualizar = (b: IBorradorPila) => setBorradores((bs) => bs.map((x) => (x.id === b.id ? b : x)));

  const ajustar = async (r: IRegistroAporte, campo: (typeof EDITABLES)[number], valor: number) => {
    if (!sel || r[campo] === valor) return;
    const b = await ejecutarAccion(() => ajustarAporteServerAction(sel.id, { ...r, [campo]: valor }), "Ajuste guardado.");
    if (b) actualizar(b);
  };
  const vobo = async (b: IBorradorPila) => {
    const r = await ejecutarAccion(() => darVoBoBorradorServerAction(b.id), "Visto bueno registrado.");
    if (r) actualizar(r);
  };

  const columnas: Columna<IRegistroAporte>[] = [
    { id: "c", titulo: "Cédula", valor: (r) => r.cedula },
    { id: "n", titulo: "Nombre", valor: (r) => r.nombre, fija: true },
    ...EDITABLES.map(
      (k): Columna<IRegistroAporte> => ({
        id: k,
        titulo: TITULOS[k],
        alinear: "der",
        valor: (r) => r[k],
        celda: (r) =>
          editable ? (
            <Entrada aria-label={`${TITULOS[k]} de ${r.nombre}`} type='number' className='h-8 w-28 text-right' defaultValue={r[k]} onBlur={(e) => void ajustar(r, k, Number(e.target.value))} />
          ) : (
            cop(r[k])
          ),
      }),
    ),
  ];

  return (
    <Pagina eyebrow='Seguridad social' titulo='Ajustes y visto bueno de borradores' descripcion='Revise y ajuste los aportes de cada borrador antes de dar el visto bueno para generar la planilla.' demo>
      <div className='grid gap-4 xl:grid-cols-[20rem_1fr]'>
        <div className='flex flex-col gap-3'>
          {borradores.map((b) => (
            <button
              key={b.id}
              type='button'
              onClick={() => setSelId(b.id)}
              className={cn("focus-ring rounded-xl border bg-card p-4 text-left shadow-[var(--shadow-xs)]", b.id === selId ? "border-primary" : "border-border hover:border-primary/40")}>
              <div className='flex items-center justify-between gap-2'>
                <span className='text-sm font-semibold text-foreground'>
                  {b.periodo} · Planilla {b.planilla}
                </span>
                <Pill tono={b.estado === "Con VoBo" ? "exito" : "advertencia"}>{b.estado}</Pill>
              </div>
              <p className='mt-2 text-lg font-semibold tabular-nums text-foreground'>{cop(b.totalAportes)}</p>
              <p className='text-xs text-muted-foreground'>
                {b.registros.length} registros · {b.creadoPor} · {fecha(b.fecha)}
              </p>
            </button>
          ))}
        </div>
        {sel ? (
          <Tarjeta
            titulo='Detalle del registro de aportes'
            descripcion={editable ? "Los cambios se guardan al salir de cada celda." : "Borrador con visto bueno: sólo lectura."}
            acciones={
              editable ? (
                <Boton variante='primario' icono={HiOutlineCheckBadge} onClick={() => vobo(sel)}>
                  Dar VoBo
                </Boton>
              ) : null
            }>
            <Tabla
              key={sel.id}
              columnas={columnas}
              filas={sel.registros}
              clave={(r) => r.empleadoId}
              buscar='Buscar funcionario'
              densa
              exportar={`borrador-${sel.periodo}-${sel.planilla}`}
              pie={
                <tr>
                  <CeldaPie colSpan={2}>Totales</CeldaPie>
                  {EDITABLES.map((k) => (
                    <CeldaPie key={k} alinear='der'>
                      {cop(sel.registros.reduce((s, r) => s + r[k], 0))}
                    </CeldaPie>
                  ))}
                </tr>
              }
            />
          </Tarjeta>
        ) : null}
      </div>
    </Pagina>
  );
}
