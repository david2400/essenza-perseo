"use client";

import * as React from "react";
import { Pagina, Selector, Tarjeta, col, num, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const aMin = (h: string) => {
  const [a = 0, b = 0] = h.split(":").map(Number);
  return a * 60 + b;
};
/** Horas de un tramo "07:00-17:00" (si cruza medianoche suma 24 h). */
const horas = (t: string) => {
  if (!t) return 0;
  const [i = "", f = ""] = t.split("-");
  let d = aMin(f) - aMin(i);
  if (d <= 0) d += 24 * 60;
  return d / 60;
};

/** Jornadas laborales: horas de liquidación, reales, máximo por turno y horario semanal. */
export function JornadasManager({ datos, demo = true }: { datos: Record<"jornadas", Registro[]>; demo?: boolean }) {
  const jornadas = datos.jornadas;
  const [selId, setSelId] = React.useState(String(jornadas[0]?.id ?? ""));
  const sel = jornadas.find((j) => String(j.id) === selId);
  const tramos = String(sel?.horario ?? "").split("|");
  const total = tramos.reduce((s, t) => s + horas(t), 0);

  return (
    <Pagina eyebrow='Organización' titulo='Jornadas' descripcion='Jornadas de trabajo que se asignan al contrato y que usa la programación de turnos.' demo={demo}>
      <Tarjeta>
        <CatalogoRemoto
          tipo='jornadas'
          singular='la jornada'
          filas={jornadas}
          columnasForm={2}
          columnas={[
            col.texto("nombre", "Descripción", { fija: true }),
            col.texto("tipo", "Tipo"),
            col.numero("horasLiquidacion", "Horas liquidación"),
            col.numero("horasReales", "Horas reales"),
            col.numero("horasMaxTurno", "Horas máx. turno"),
            col.texto("dominical", "Día dominical"),
          ]}
          campos={[
            { id: "nombre", etiqueta: "Descripción", requerido: true, completo: true },
            { id: "tipo", etiqueta: "Tipo de jornada", tipo: "select", opciones: ["Fija", "Turnos", "Por horas"], requerido: true },
            { id: "horasLiquidacion", etiqueta: "Horas liquidación", tipo: "numero", requerido: true },
            { id: "horasReales", etiqueta: "Horas reales semana", tipo: "numero", requerido: true },
            { id: "horasMaxTurno", etiqueta: "Horas máximas por turno", tipo: "numero" },
            { id: "dominical", etiqueta: "Trabaja dominical", tipo: "select", opciones: ["Sí", "No"] },
          ]}
        />
      </Tarjeta>
      <Tarjeta
        titulo='Horario semanal'
        descripcion={`Total semanal: ${num(total)} horas`}
        acciones={<Selector aria-label='Jornada' className='w-60' value={selId} onChange={(e) => setSelId(e.target.value)} opciones={jornadas.map((j) => ({ valor: String(j.id), texto: String(j.nombre) }))} />}>
        <ul className='flex flex-col gap-2'>
          {DIAS.map((d, i) => {
            const t = tramos[i] ?? "";
            const [ini = "", fin = ""] = t.split("-");
            const izq = t ? (aMin(ini) / 1440) * 100 : 0;
            const ancho = t ? (horas(t) / 24) * 100 : 0;
            return (
              <li key={d} className='grid grid-cols-[6rem_8rem_1fr_3.5rem] items-center gap-3 text-sm'>
                <span className='font-medium text-foreground'>{d}</span>
                <span className='tabular-nums text-muted-foreground'>{t ? `${ini} – ${fin}` : "Descanso"}</span>
                <span className='relative h-2.5 overflow-hidden rounded-full bg-muted'>
                  {t ? <span className='absolute inset-y-0 rounded-full bg-primary' style={{ left: `${izq}%`, width: `${Math.min(ancho, 100 - izq)}%` }} /> : null}
                </span>
                <span className='text-right tabular-nums text-muted-foreground'>{num(horas(t))} h</span>
              </li>
            );
          })}
        </ul>
      </Tarjeta>
    </Pagina>
  );
}
