"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { cn } from "@repo/ui/utils";
import { Leyenda, Pagina, Pestanas, Selector, Tarjeta, num } from "@/components/perseo";
import { useRouter, usePathname } from "@/shared/i18n/routing";
import { asignarTurnoServerAction } from "@/app/[locale]/(protected)/programacion/horario/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { TURNOS, type CodigoTurno, type IProgramacion } from "../models/programacion.interface";

const COLOR: Record<CodigoTurno, string> = {
  M: "bg-[hsl(var(--info)/0.15)] text-[hsl(var(--info))]",
  T: "bg-[hsl(var(--warning)/0.18)] text-[hsl(30_80%_32%)]",
  N: "bg-[hsl(245_60%_58%/0.16)] text-[hsl(245_55%_45%)]",
  C: "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))]",
  D: "bg-muted text-muted-foreground",
  V: "bg-[hsl(var(--primary)/0.14)] text-primary",
  I: "bg-destructive/10 text-destructive",
};
const DIAS_SEM = ["D", "L", "M", "M", "J", "V", "S"];

/** Calendario de turnos del mes: filas = empleados, columnas = días. Clic en una celda para cambiar el turno. */
export function HorarioManager({ programacion, areas }: { programacion: IProgramacion; areas: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [filas, setFilas] = React.useState(programacion.empleados);
  React.useEffect(() => setFilas(programacion.empleados), [programacion.empleados]);
  const [modo, setModo] = React.useState("turnos");
  const nDias = filas[0]?.dias.length ?? 31;
  const dow = (d: number) => new Date(Date.UTC(programacion.anio, programacion.mes - 1, d)).getUTCDay();

  const asignar = async (empleadoId: number, dia: number, codigo: CodigoTurno) => {
    const r = await ejecutarAccion(() => asignarTurnoServerAction(empleadoId, dia, codigo));
    if (r) setFilas((fs) => fs.map((f) => (f.empleadoId === empleadoId ? r : f)));
  };
  const horas = (dias: CodigoTurno[]) => dias.reduce((s, c) => s + TURNOS[c].horas, 0);

  return (
    <Pagina eyebrow='Programación de turnos' titulo='Programación de horarios' descripcion={`Diciembre ${programacion.anio} · ${programacion.area}`} demo ancho='full'>
      <Tarjeta
        sinPadding
        titulo={
          <span className='flex flex-wrap items-center gap-2'>
            <Selector aria-label='Área' className='w-48' value={programacion.area} onChange={(e) => router.push(`${pathname}?area=${encodeURIComponent(e.target.value)}`)} opciones={areas} />
          </span>
        }
        acciones={
          <Pestanas
            variante='segmentos'
            valor={modo}
            alCambiar={setModo}
            items={[
              { valor: "turnos", texto: "Por turnos" },
              { valor: "horas", texto: "Por horas" },
            ]}>
            <span />
          </Pestanas>
        }>
        <div className='scrollbar-thin overflow-x-auto'>
          <table className='w-full border-separate border-spacing-0 text-xs'>
            <thead>
              <tr>
                <th className='sticky left-0 z-10 min-w-56 border-b border-border bg-card px-3 py-2 text-left text-xs font-medium text-muted-foreground'>Empleado</th>
                {Array.from({ length: nDias }, (_, i) => (
                  <th key={i} className={cn("border-b border-border px-0.5 py-1 text-center font-medium", [0, 6].includes(dow(i + 1)) ? "text-primary" : "text-muted-foreground")}>
                    <span className='block text-[10px]'>{DIAS_SEM[dow(i + 1)]}</span>
                    {i + 1}
                  </th>
                ))}
                <th className='border-b border-border px-3 py-2 text-right font-medium text-muted-foreground'>Horas</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.empleadoId} className='group'>
                  <td className='sticky left-0 z-10 border-b border-border bg-card px-3 py-1.5 group-hover:bg-muted'>
                    <span className='block truncate text-sm font-medium text-foreground'>{f.nombre}</span>
                    <span className='block truncate text-muted-foreground'>{f.cargo}</span>
                  </td>
                  {f.dias.map((c, i) => (
                    <td key={i} className='border-b border-border p-0.5 text-center'>
                      <Popover.Root>
                        <Popover.Trigger
                          aria-label={`${f.nombre}, día ${i + 1}: ${TURNOS[c].texto}`}
                          className={cn("focus-ring grid h-7 w-7 place-items-center rounded font-semibold", COLOR[c], programacion.bloqueada && "pointer-events-none opacity-70")}>
                          {modo === "turnos" ? c : TURNOS[c].horas || "·"}
                        </Popover.Trigger>
                        <Popover.Portal>
                          <Popover.Content sideOffset={4} className='z-50 grid grid-cols-4 gap-1 rounded-lg border border-border bg-card p-2 shadow-[var(--shadow-md)]'>
                            {(Object.keys(TURNOS) as CodigoTurno[]).map((k) => (
                              <Popover.Close key={k} onClick={() => k !== c && asignar(f.empleadoId, i + 1, k)} title={TURNOS[k].texto} className={cn("focus-ring grid h-8 w-8 place-items-center rounded text-xs font-semibold", COLOR[k], k === c && "ring-2 ring-primary")}>
                                {k}
                              </Popover.Close>
                            ))}
                          </Popover.Content>
                        </Popover.Portal>
                      </Popover.Root>
                    </td>
                  ))}
                  <td className='border-b border-border px-3 text-right text-sm tabular-nums text-foreground'>{num(horas(f.dias))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className='border-t border-border px-4 py-3'>
          <Leyenda items={(Object.keys(TURNOS) as CodigoTurno[]).map((k) => ({ texto: `${k} ${TURNOS[k].texto}${TURNOS[k].inicio ? ` (${TURNOS[k].inicio}–${TURNOS[k].fin})` : ""}` }))} />
        </div>
      </Tarjeta>
    </Pagina>
  );
}
