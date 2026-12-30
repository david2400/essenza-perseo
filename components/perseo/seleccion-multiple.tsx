"use client";

import * as React from "react";
import { HiChevronDown } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Casilla, Entrada, type Opcion } from "./ui";

/** Lista desplegable de selección múltiple con buscador y "todos" (selectpicker multiple del PHP). */
export function SeleccionMultiple({
  id,
  opciones,
  valor,
  alCambiar,
  vacio = "Ninguno",
  buscar,
}: {
  id: string;
  opciones: Opcion[];
  valor: string[];
  alCambiar: (v: string[]) => void;
  vacio?: string;
  buscar?: boolean;
}) {
  const [texto, setTexto] = React.useState("");
  const elegidos = new Set(valor);
  const visibles = texto ? opciones.filter((o) => o.texto.toLowerCase().includes(texto.toLowerCase())) : opciones;
  const resumen =
    valor.length === 0 ? vacio : valor.length === opciones.length ? "Todos" : valor.length === 1 ? (opciones.find((o) => o.valor === valor[0])?.texto ?? "1") : `${valor.length} seleccionados`;
  const alternar = (v: string) => alCambiar(elegidos.has(v) ? valor.filter((x) => x !== v) : [...valor, v]);

  return (
    <details id={id} className='group relative'>
      <summary className='flex h-9 cursor-pointer list-none items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm [&::-webkit-details-marker]:hidden'>
        <span className={cn("truncate", valor.length === 0 && "text-muted-foreground")}>{resumen}</span>
        <HiChevronDown className='h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-180' aria-hidden='true' />
      </summary>
      <div className='absolute z-30 mt-1 w-full min-w-[16rem] rounded-md border bg-popover p-2 shadow-lg'>
        {buscar ? <Entrada placeholder='Buscar' value={texto} onChange={(e) => setTexto(e.target.value)} className='mb-2 h-8' aria-label='Buscar opción' /> : null}
        <div className='mb-1 flex gap-3 border-b pb-1 text-xs'>
          <button type='button' className='min-h-6 text-primary hover:underline pointer-coarse:min-h-11' onClick={() => alCambiar(opciones.map((o) => o.valor))}>
            Seleccionar todos
          </button>
          <button type='button' className='min-h-6 text-muted-foreground hover:underline pointer-coarse:min-h-11' onClick={() => alCambiar([])}>
            Quitar todos
          </button>
        </div>
        <div className='max-h-60 space-y-1 overflow-y-auto py-1'>
          {visibles.map((o) => (
            <Casilla key={o.valor} etiqueta={o.texto} checked={elegidos.has(o.valor)} onChange={() => alternar(o.valor)} className='flex w-full rounded px-1 py-0.5 hover:bg-muted' />
          ))}
          {visibles.length === 0 ? <p className='px-1 text-xs text-muted-foreground'>Sin coincidencias.</p> : null}
        </div>
      </div>
    </details>
  );
}
