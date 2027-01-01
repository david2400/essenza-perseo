"use client";

import { Entrada } from "@/components/perseo";
import { DIAS_SEMANA, escribirHorario, leerHorario, type DiaHorario } from "@/server/domains/tablas/registros/horario";

const HORAS: { id: Exclude<keyof DiaHorario, "max">; etiqueta: string }[] = [
  { id: "ini1", etiqueta: "Inicio 1" },
  { id: "fin1", etiqueta: "Fin 1" },
  { id: "ini2", etiqueta: "Inicio 2" },
  { id: "fin2", etiqueta: "Fin 2" },
];
/** "7", "730" o "7:30" → "07:30". Lo que no se reconoce queda igual para que la validación lo señale. */
const completar = (v: string) => {
  const m = /^(\d{1,2})(?::?(\d{2}))?$/.exec(v.trim());
  return m ? `${m[1]!.padStart(2, "0")}:${m[2] ?? "00"}` : v.trim();
};

/** Horario por día de la jornada fija: dos jornadas y máximo de horas. El PHP oculta el día dominical. */
export function HorarioSemanal({ id, valor, alCambiar, dominical, invalido }: { id: string; valor: unknown; alCambiar: (v: string) => void; dominical: unknown; invalido?: boolean }) {
  const dias = leerHorario(valor);
  const cambiar = (i: number, c: Partial<DiaHorario>) => alCambiar(escribirHorario(dias.map((d, j) => (j === i ? { ...d, ...c } : d))));
  return (
    <div id={id} role='group' aria-label='Horario por día' className='flex flex-col gap-2'>
      <div aria-hidden className='hidden grid-cols-[5rem_repeat(4,minmax(0,1fr))_4rem] gap-1.5 text-xs text-muted-foreground sm:grid'>
        <span />
        {HORAS.map((h) => (
          <span key={h.id}>{h.etiqueta}</span>
        ))}
        <span>Máx. h</span>
      </div>
      {dias.map((d, i) => {
        const dia = DIAS_SEMANA[i]!;
        if (dia === dominical) return null;
        return (
          <div key={dia} className='grid grid-cols-4 items-center gap-1.5 sm:grid-cols-[5rem_repeat(4,minmax(0,1fr))_4rem]'>
            <span className='col-span-3 text-sm font-medium text-foreground sm:col-span-1'>{dia}</span>
            {HORAS.map((h) => (
              <Entrada
                key={h.id}
                className='order-2 px-2 tabular-nums sm:order-none'
                aria-label={`${dia}, ${h.etiqueta.toLowerCase()}`}
                aria-invalid={invalido || undefined}
                placeholder='00:00'
                maxLength={5}
                value={d[h.id]}
                onChange={(e) => cambiar(i, { [h.id]: e.target.value.replace(/[^\d:]/g, "") })}
                onBlur={(e) => e.target.value && cambiar(i, { [h.id]: completar(e.target.value) })}
              />
            ))}
            <Entrada
              className='order-1 px-2 tabular-nums sm:order-none'
              aria-label={`${dia}, máximo de horas`}
              type='number'
              min={0}
              step='any'
              placeholder='Máx.'
              value={d.max}
              onChange={(e) => cambiar(i, { max: e.target.value })}
            />
          </div>
        );
      })}
    </div>
  );
}
