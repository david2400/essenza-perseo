"use client";

import * as React from "react";
import { cn } from "@repo/ui/utils";
import { Barras, CeldaPie, Dona, Leyenda, Pagina, SERIES, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import type { IEjecucion } from "../models/programacion.interface";

/** Horas programadas frente a ejecutadas por área y tipo de hora. */
export function EjecucionManager({ initialData }: { initialData: IEjecucion[] }) {
  const [area, setArea] = React.useState("");
  const areas = [...new Set(initialData.map((e) => e.area))];
  const filas = initialData.filter((e) => !area || e.area === area);
  const porArea = areas.map((a) => initialData.filter((e) => e.area === a));
  const tipos = [...new Set(initialData.map((e) => e.tipoHora))];
  const dif = (e: IEjecucion) => e.ejecutado - e.programado;

  const columnas: Columna<IEjecucion>[] = [
    { id: "a", titulo: "Área", valor: (e) => e.area },
    { id: "g", titulo: "Grupo", valor: (e) => e.grupo },
    { id: "t", titulo: "Tipo de hora", valor: (e) => e.tipoHora },
    { id: "p", titulo: "Programado", valor: (e) => e.programado, celda: (e) => num(e.programado), alinear: "der" },
    { id: "e", titulo: "Ejecutado", valor: (e) => e.ejecutado, celda: (e) => num(e.ejecutado), alinear: "der" },
    { id: "d", titulo: "Diferencia", valor: dif, celda: (e) => <span className={cn("font-medium", dif(e) > 0 ? "text-destructive" : "text-[hsl(var(--success))]")}>{dif(e) > 0 ? `+${num(dif(e))}` : num(dif(e))}</span>, alinear: "der" },
    { id: "v", titulo: "Valor", valor: (e) => e.valor, celda: (e) => cop(e.valor), alinear: "der" },
  ];

  return (
    <Pagina eyebrow='Programación de turnos' titulo='Programación vs ejecución' descripcion='Diciembre 2026. Horas programadas frente a las registradas como ejecutadas.' demo>
      <div className='grid gap-4 lg:grid-cols-[1fr_24rem]'>
        <Tarjeta titulo='Horas por área' acciones={<Leyenda items={[{ texto: "Programado", color: SERIES[0] }, { texto: "Ejecutado", color: SERIES[1] }]} />}>
          <Barras
            titulo='Horas programadas y ejecutadas por área'
            etiquetas={areas}
            series={[
              { nombre: "Programado", valores: porArea.map((xs) => xs.reduce((s, e) => s + e.programado, 0)) },
              { nombre: "Ejecutado", valores: porArea.map((xs) => xs.reduce((s, e) => s + e.ejecutado, 0)) },
            ]}
          />
        </Tarjeta>
        <Tarjeta titulo='Diferencia por tipo de hora'>
          <Dona titulo='Diferencia absoluta por tipo de hora' items={tipos.map((t) => ({ texto: t, valor: Math.abs(initialData.filter((e) => e.tipoHora === t).reduce((s, e) => s + dif(e), 0)) }))} subtitulo='horas' />
        </Tarjeta>
      </div>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(e) => `${e.area}-${e.tipoHora}`}
          exportar='programacion-vs-ejecucion'
          barra={<Selector aria-label='Área' className='w-48' value={area} onChange={(e) => setArea(e.target.value)} opciones={areas} vacio='Todas las áreas' />}
          pie={
            <tr>
              <CeldaPie colSpan={3}>Totales</CeldaPie>
              <CeldaPie alinear='der'>{num(filas.reduce((s, e) => s + e.programado, 0))}</CeldaPie>
              <CeldaPie alinear='der'>{num(filas.reduce((s, e) => s + e.ejecutado, 0))}</CeldaPie>
              <CeldaPie alinear='der'>{num(filas.reduce((s, e) => s + dif(e), 0))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(filas.reduce((s, e) => s + e.valor, 0))}</CeldaPie>
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
