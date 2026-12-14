/** @format */

import * as React from "react";
import { cn } from "@repo/ui/utils";

/**
 * Gráficas ligeras en SVG/CSS (sin dependencias). Sólo pintan los datos que reciben.
 * Paleta categórica basada en las variables de marca.
 */
export const SERIES = [
  "hsl(var(--primary))",
  "hsl(var(--info))",
  "hsl(var(--success))",
  "hsl(var(--warning))",
  "hsl(262 60% 58%)",
  "hsl(var(--destructive))",
  "hsl(220 10% 60%)",
];

const fmtCorto = (v: number) =>
  Math.abs(v) >= 1e9
    ? `${(v / 1e9).toLocaleString("es-CO", { maximumFractionDigits: 1 })} mil M`
    : Math.abs(v) >= 1e6
      ? `${(v / 1e6).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M`
      : v.toLocaleString("es-CO", { maximumFractionDigits: 1 });

export function Leyenda({ items }: { items: { texto: string; color?: string; valor?: React.ReactNode }[] }) {
  return (
    <ul className='flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground'>
      {items.map((it, i) => (
        <li key={it.texto} className='inline-flex items-center gap-1.5'>
          <span className='h-2.5 w-2.5 rounded-sm' style={{ background: it.color ?? SERIES[i % SERIES.length] }} aria-hidden='true' />
          {it.texto}
          {it.valor != null ? <span className='font-medium text-foreground'>{it.valor}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** Barras verticales; con varias series se apilan. */
export function Barras({
  etiquetas,
  series,
  alto = 200,
  formato = fmtCorto,
  titulo,
}: {
  etiquetas: string[];
  series: { nombre: string; valores: number[]; color?: string }[];
  alto?: number;
  formato?: (v: number) => string;
  titulo: string;
}) {
  const totales = etiquetas.map((_, i) => series.reduce((s, se) => s + (se.valores[i] ?? 0), 0));
  const max = Math.max(1, ...totales);
  return (
    <figure className='flex flex-col gap-3'>
      <div className='flex items-end gap-2' style={{ height: alto }} role='img' aria-label={titulo}>
        {etiquetas.map((e, i) => (
          <div key={e} className='group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1'>
            <span className='text-[10px] tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100'>{formato(totales[i]!)}</span>
            <div className='flex w-full max-w-10 flex-col-reverse overflow-hidden rounded-t-md' style={{ height: `${(totales[i]! / max) * 100}%` }}>
              {series.map((se, si) => (
                <div
                  key={se.nombre}
                  title={`${se.nombre} · ${e}: ${formato(se.valores[i] ?? 0)}`}
                  style={{ height: `${totales[i] ? ((se.valores[i] ?? 0) / totales[i]!) * 100 : 0}%`, background: se.color ?? SERIES[si % SERIES.length] }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className='flex gap-2 border-t border-border pt-1.5'>
        {etiquetas.map((e) => (
          <span key={e} className='min-w-0 flex-1 truncate text-center text-[11px] text-muted-foreground'>
            {e}
          </span>
        ))}
      </div>
      {series.length > 1 ? <Leyenda items={series.map((s, i) => ({ texto: s.nombre, color: s.color ?? SERIES[i] }))} /> : null}
    </figure>
  );
}

/** Barras horizontales (rankings: top diagnósticos, por unidad…). */
export function BarrasH({ items, formato = fmtCorto, color }: { items: { texto: string; valor: number }[]; formato?: (v: number) => string; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.valor));
  return (
    <ul className='flex flex-col gap-2.5'>
      {items.map((it) => (
        <li key={it.texto} className='grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-xs'>
          <span className='truncate text-muted-foreground' title={it.texto}>
            {it.texto}
          </span>
          <span className='h-2 overflow-hidden rounded-full bg-muted'>
            <span className='block h-full rounded-full' style={{ width: `${(it.valor / max) * 100}%`, background: color ?? SERIES[0] }} />
          </span>
          <span className='w-16 text-right font-medium tabular-nums text-foreground'>{formato(it.valor)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Dona con total al centro. */
export function Dona({
  items,
  centro,
  subtitulo,
  tamano = 160,
  titulo,
}: {
  items: { texto: string; valor: number; color?: string }[];
  centro?: React.ReactNode;
  subtitulo?: string;
  tamano?: number;
  titulo: string;
}) {
  const total = items.reduce((s, i) => s + i.valor, 0) || 1;
  const r = 15.9155; // circunferencia 100
  let acumulado = 0;
  return (
    <figure className='flex flex-wrap items-center gap-5'>
      <div className='relative shrink-0' style={{ width: tamano, height: tamano }}>
        <svg viewBox='0 0 42 42' className='h-full w-full -rotate-90' role='img' aria-label={titulo}>
          <circle cx='21' cy='21' r={r} fill='none' stroke='hsl(var(--muted))' strokeWidth='5' />
          {items.map((it, i) => {
            const p = (it.valor / total) * 100;
            const el = (
              <circle
                key={it.texto}
                cx='21'
                cy='21'
                r={r}
                fill='none'
                stroke={it.color ?? SERIES[i % SERIES.length]}
                strokeWidth='5'
                strokeDasharray={`${p} ${100 - p}`}
                strokeDashoffset={-acumulado}>
                <title>{`${it.texto}: ${it.valor.toLocaleString("es-CO")}`}</title>
              </circle>
            );
            acumulado += p;
            return el;
          })}
        </svg>
        {centro != null ? (
          <div className='absolute inset-0 grid place-items-center text-center'>
            <div>
              <p className='text-lg font-semibold tabular-nums text-foreground'>{centro}</p>
              {subtitulo ? <p className='text-[11px] text-muted-foreground'>{subtitulo}</p> : null}
            </div>
          </div>
        ) : null}
      </div>
      <ul className='flex min-w-0 flex-col gap-1.5 text-xs'>
        {items.map((it, i) => (
          <li key={it.texto} className='flex items-center gap-2'>
            <span className='h-2.5 w-2.5 shrink-0 rounded-sm' style={{ background: it.color ?? SERIES[i % SERIES.length] }} aria-hidden='true' />
            <span className='text-muted-foreground'>{it.texto}</span>
            <span className='ml-auto pl-3 font-medium tabular-nums text-foreground'>{Math.round((it.valor / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Línea simple con área. */
export function Linea({
  etiquetas,
  valores,
  alto = 180,
  titulo,
  formato = fmtCorto,
}: {
  etiquetas: string[];
  valores: number[];
  alto?: number;
  titulo: string;
  formato?: (v: number) => string;
}) {
  const W = 600;
  const H = 200;
  const max = Math.max(1, ...valores) * 1.1;
  const paso = valores.length > 1 ? W / (valores.length - 1) : W;
  const pts = valores.map((v, i) => [i * paso, H - (v / max) * H] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <figure className='flex flex-col gap-2'>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio='none' className='w-full' style={{ height: alto }} role='img' aria-label={titulo}>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1='0' x2={W} y1={H * f} y2={H * f} stroke='hsl(var(--border))' strokeDasharray='4 4' vectorEffect='non-scaling-stroke' />
        ))}
        <path d={`${d} L${W},${H} L0,${H} Z`} fill='hsl(var(--primary) / 0.1)' />
        <path d={d} fill='none' stroke='hsl(var(--primary))' strokeWidth='2' vectorEffect='non-scaling-stroke' />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r='3' fill='hsl(var(--card))' stroke='hsl(var(--primary))' strokeWidth='2' vectorEffect='non-scaling-stroke'>
            <title>{`${etiquetas[i]}: ${formato(valores[i]!)}`}</title>
          </circle>
        ))}
      </svg>
      <div className='flex justify-between'>
        {etiquetas.map((e) => (
          <span key={e} className='text-[11px] text-muted-foreground'>
            {e}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** Barra apilada al 100 % (distribución porcentual). */
export function BarraApilada({ items, className }: { items: { texto: string; valor: number; color?: string }[]; className?: string }) {
  const total = items.reduce((s, i) => s + i.valor, 0) || 1;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className='flex h-3 overflow-hidden rounded-full bg-muted'>
        {items.map((it, i) => (
          <span key={it.texto} title={`${it.texto}: ${it.valor}`} style={{ width: `${(it.valor / total) * 100}%`, background: it.color ?? SERIES[i % SERIES.length] }} />
        ))}
      </div>
      <Leyenda items={items.map((it, i) => ({ texto: it.texto, color: it.color ?? SERIES[i % SERIES.length], valor: `${Math.round((it.valor / total) * 1000) / 10}%` }))} />
    </div>
  );
}
