"use client";

import * as React from "react";
import { HiOutlineArrowUpOnSquare, HiOutlineBanknotes, HiOutlineCalculator, HiOutlineDocumentChartBar, HiOutlineReceiptPercent, HiOutlinePlay } from "react-icons/hi2";
import { Boton, LineaTiempo, Pagina, Pill, Tarjeta, type Tono } from "@/components/perseo";
import { ejecutarAccionContableServerAction, pasarASiesaServerAction } from "@/app/[locale]/(protected)/archivos/contables/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAccionContable, ILogContable } from "../models/contables.interface";

const ICONOS = { resunomina: HiOutlineDocumentChartBar, causacion: HiOutlineCalculator, "causacion-ss": HiOutlineReceiptPercent, "pagos-ss": HiOutlineBanknotes } as const;
const TONO: Record<IAccionContable["estado"], Tono> = { "Sin ejecutar": "neutro", Ejecutado: "exito", "Con errores": "peligro" };
const TONO_LOG: Record<ILogContable["estado"], Tono> = { OK: "exito", Error: "peligro", Info: "info" };

/** Estructura de archivos contables (Siesa): acciones del cierre y monitor de ejecución. */
export function ContablesManager({ acciones: a0, log: l0 }: { acciones: IAccionContable[]; log: ILogContable[] }) {
  const [acciones, setAcciones] = React.useState(a0);
  const [log, setLog] = React.useState(l0);
  const [ejecutando, setEjecutando] = React.useState<string | null>(null);

  const ejecutar = async (a: IAccionContable) => {
    setEjecutando(a.id);
    const r = await ejecutarAccion(() => ejecutarAccionContableServerAction(a.id), `${a.titulo} ejecutado.`);
    setEjecutando(null);
    if (r) {
      setAcciones(r.acciones);
      setLog(r.log);
    }
  };
  const siesa = async () => {
    const r = await ejecutarAccion(() => pasarASiesaServerAction(), "Comprobantes enviados a Siesa.");
    if (r) setLog(r);
  };

  return (
    <Pagina
      eyebrow='Archivos planos'
      titulo='Archivos contables (Siesa)'
      descripcion='Genera los comprobantes contables de la nómina y los pasa al ERP.'
      demo
      acciones={
        <Boton variante='primario' icono={HiOutlineArrowUpOnSquare} onClick={siesa}>
          Pasar a Siesa
        </Boton>
      }>
      <div className='grid gap-4 xl:grid-cols-[1fr_24rem]'>
        <div className='grid gap-4 sm:grid-cols-2'>
          {acciones.map((a) => {
            const Icono = ICONOS[a.id as keyof typeof ICONOS] ?? HiOutlineDocumentChartBar;
            return (
              <Tarjeta key={a.id}>
                <div className='flex h-full flex-col gap-3'>
                  <div className='flex items-start gap-3'>
                    <span className='grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-primary'>
                      <Icono className='h-5 w-5' aria-hidden='true' />
                    </span>
                    <div className='min-w-0 flex-1'>
                      <p className='text-sm font-semibold text-foreground'>{a.titulo}</p>
                      <p className='text-sm text-muted-foreground'>{a.descripcion}</p>
                    </div>
                  </div>
                  <div className='mt-auto flex items-center justify-between gap-2'>
                    <span className='text-xs text-muted-foreground'>{a.ultimaEjecucion ? `Última ejecución ${a.ultimaEjecucion}` : "Sin ejecutar"}</span>
                    <Pill tono={TONO[a.estado]}>{a.estado}</Pill>
                  </div>
                  <Boton icono={HiOutlinePlay} disabled={ejecutando !== null} onClick={() => ejecutar(a)}>
                    {ejecutando === a.id ? "Ejecutando…" : "Ejecutar acción"}
                  </Boton>
                </div>
              </Tarjeta>
            );
          })}
        </div>
        <Tarjeta titulo='Monitor'>
          <LineaTiempo items={log.map((l) => ({ titulo: l.accion, detalle: l.mensaje, fecha: l.fecha, tono: TONO_LOG[l.estado] }))} />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
