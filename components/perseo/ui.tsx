/** @format */

import * as React from "react";
import type { IconType } from "react-icons";
import { HiOutlineBeaker, HiOutlineInformationCircle } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { iniciales } from "./formato";

/* -------------------------------------------------------------------------------------------------
 * Kit visual de Essenza Perseo. Componentes sin estado (sirven en servidor y cliente).
 * Paleta y radios salen de las variables de app/style/globals.css.
 * -----------------------------------------------------------------------------------------------*/

/* Botones ---------------------------------------------------------------------------------------*/

const VARIANTES = {
  primario:
    "border-[hsl(var(--primary-border))] bg-primary text-primary-foreground hover:bg-primary/90 shadow-[var(--shadow-xs)]",
  secundario: "border-border bg-card text-foreground hover:bg-muted shadow-[var(--shadow-xs)]",
  fantasma: "border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
  peligro:
    "border-[hsl(var(--destructive-border))] bg-destructive text-destructive-foreground hover:bg-destructive/90",
  exito: "border-transparent bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] hover:opacity-90",
} as const;

const TAMANOS = { sm: "h-8 px-2.5 text-xs gap-1.5", md: "h-9 px-3.5 text-sm gap-2", lg: "h-11 px-5 text-sm gap-2" } as const;

export type VarianteBoton = keyof typeof VARIANTES;

export interface BotonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;
  tamano?: keyof typeof TAMANOS;
  icono?: IconType;
}

export function clasesBoton(variante: VarianteBoton = "secundario", tamano: keyof typeof TAMANOS = "md") {
  return cn(
    "focus-ring inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md border font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
    VARIANTES[variante],
    TAMANOS[tamano],
  );
}

export function Boton({ variante = "secundario", tamano = "md", icono: Icono, className, children, type, ...props }: BotonProps) {
  return (
    <button type={type ?? "button"} className={cn(clasesBoton(variante, tamano), className)} {...props}>
      {Icono ? <Icono className='h-4 w-4 shrink-0' aria-hidden='true' /> : null}
      {children}
    </button>
  );
}

export function BotonIcono({
  icono: Icono,
  etiqueta,
  className,
  tono,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icono: IconType; etiqueta: string; tono?: "peligro" }) {
  return (
    <button
      type='button'
      aria-label={etiqueta}
      title={etiqueta}
      className={cn(
        "focus-ring grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:h-11 pointer-coarse:w-11",
        tono === "peligro" && "hover:bg-destructive/10 hover:text-destructive",
        className,
      )}
      {...props}>
      <Icono className='h-4 w-4' aria-hidden='true' />
    </button>
  );
}

/* Estados ---------------------------------------------------------------------------------------*/

export type Tono = "exito" | "advertencia" | "peligro" | "info" | "neutro" | "primario";

const TONOS: Record<Tono, string> = {
  exito: "bg-[hsl(var(--success)/0.1)] text-success-text ring-[hsl(var(--success)/0.25)]",
  advertencia: "bg-[hsl(var(--warning)/0.12)] text-warning-text ring-[hsl(var(--warning)/0.3)]",
  peligro: "bg-destructive/10 text-destructive-text ring-destructive/25",
  info: "bg-[hsl(var(--info)/0.1)] text-info-text ring-[hsl(var(--info)/0.25)]",
  neutro: "bg-muted text-muted-foreground ring-border",
  primario: "bg-accent text-accent-foreground ring-primary/20",
};

const PUNTOS: Record<Tono, string> = {
  exito: "bg-[hsl(var(--success))]",
  advertencia: "bg-[hsl(var(--warning))]",
  peligro: "bg-destructive",
  info: "bg-[hsl(var(--info))]",
  neutro: "bg-muted-foreground/60",
  primario: "bg-primary",
};

export function Pill({ tono = "neutro", children, punto = true, className }: { tono?: Tono; children: React.ReactNode; punto?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONOS[tono],
        className,
      )}>
      {punto ? <span className={cn("h-1.5 w-1.5 rounded-full", PUNTOS[tono])} aria-hidden='true' /> : null}
      {children}
    </span>
  );
}

/** Estados más usados en el sistema PHP (A/I, activo/inactivo…) con su tono. */
export function Estado({ valor }: { valor: string }) {
  const v = valor.toLowerCase();
  const tono: Tono = /^(a|activo|activa|vigente|aprobad[oa]|aceptad[oa]|pagad[oa]|autorizad[oa]|entregad[oa]|disfrutad[oa]|contratad[oa]|enviad[oa]|generad[oa]|en línea|completo)$/.test(v)
    ? "exito"
    : /^(pendiente|borrador|en revisión|por vencer|programad[oa]|en proceso|parcial|abierto|precalculado)$/.test(v)
      ? "advertencia"
      : /^(i|inactivo|inactiva|rechazad[oa]|anulad[oa]|vencid[oa]|retirad[oa]|bloquead[oa]|fuera de línea|con inconsistencias)$/.test(v)
        ? "peligro"
        : /^(cerrad[oa]|reintegrad[oa])$/.test(v)
          ? "neutro"
          : "info";
  const texto = valor === "A" ? "Activo" : valor === "I" ? "Inactivo" : valor;
  return <Pill tono={tono}>{texto}</Pill>;
}

/* Superficies -----------------------------------------------------------------------------------*/

export function Tarjeta({
  titulo,
  descripcion,
  acciones,
  children,
  className,
  cuerpo,
  sinPadding,
}: {
  titulo?: React.ReactNode;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  cuerpo?: string;
  sinPadding?: boolean;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-[var(--shadow-xs)]", className)}>
      {titulo || acciones ? (
        <header className='flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5'>
          <div className='min-w-0'>
            {titulo ? <h2 className='text-sm font-semibold text-foreground'>{titulo}</h2> : null}
            {descripcion ? <p className='mt-0.5 text-xs text-muted-foreground'>{descripcion}</p> : null}
          </div>
          {acciones ? <div className='flex flex-wrap items-center gap-2'>{acciones}</div> : null}
        </header>
      ) : null}
      <div className={cn(sinPadding ? "" : "p-4 sm:p-5", "min-w-0 flex-1", cuerpo)}>{children}</div>
    </section>
  );
}

export function Kpi({
  etiqueta,
  valor,
  detalle,
  icono: Icono,
  tono = "primario",
}: {
  etiqueta: string;
  valor: React.ReactNode;
  detalle?: React.ReactNode;
  icono?: IconType;
  tono?: Tono;
}) {
  const fondo: Record<Tono, string> = {
    primario: "bg-accent text-primary",
    exito: "bg-[hsl(var(--success)/0.1)] text-success-text",
    advertencia: "bg-[hsl(var(--warning)/0.12)] text-warning-text",
    peligro: "bg-destructive/10 text-destructive-text",
    info: "bg-[hsl(var(--info)/0.1)] text-info-text",
    neutro: "bg-muted text-muted-foreground",
  };
  return (
    <div className='flex min-w-0 items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-xs)]'>
      {Icono ? (
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg", fondo[tono])}>
          <Icono className='h-5 w-5' aria-hidden='true' />
        </span>
      ) : null}
      <div className='min-w-0'>
        <p className='truncate text-xs font-medium text-muted-foreground'>{etiqueta}</p>
        <p className='mt-1 truncate text-xl font-semibold tracking-tight text-foreground tabular-nums'>{valor}</p>
        {detalle ? <p className='mt-0.5 text-xs text-muted-foreground'>{detalle}</p> : null}
      </div>
    </div>
  );
}

export function GrillaKpi({ children, columnas = 4 }: { children: React.ReactNode; columnas?: 2 | 3 | 4 | 5 }) {
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 xl:grid-cols-4", 5: "sm:grid-cols-3 xl:grid-cols-5" }[columnas];
  return <div className={cn("grid gap-3", cols)}>{children}</div>;
}

/** Pares etiqueta/valor en rejilla (fichas de detalle). */
export function Datos({ items, columnas = 3 }: { items: { etiqueta: string; valor: React.ReactNode }[]; columnas?: 2 | 3 | 4 }) {
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columnas];
  return (
    <dl className={cn("grid gap-x-6 gap-y-4", cols)}>
      {items.map((i) => (
        <div key={i.etiqueta} className='min-w-0'>
          <dt className='text-xs text-muted-foreground'>{i.etiqueta}</dt>
          <dd className='mt-0.5 truncate text-sm font-medium text-foreground'>{i.valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Aviso({
  tono = "info",
  titulo,
  children,
  icono: Icono,
  className,
}: {
  tono?: Tono;
  titulo?: React.ReactNode;
  children?: React.ReactNode;
  icono?: IconType;
  className?: string;
}) {
  return (
    <div role={tono === "peligro" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg px-3.5 py-3 text-sm ring-1 ring-inset", TONOS[tono], className)}>
      {Icono ? <Icono className='mt-0.5 h-4 w-4 shrink-0' aria-hidden='true' /> : null}
      <div className='min-w-0'>
        {titulo ? <p className='font-medium'>{titulo}</p> : null}
        {children ? <div className={cn(titulo && "mt-0.5")}>{children}</div> : null}
      </div>
    </div>
  );
}

/** Qué hacer en una pantalla que abre sin resultados: se muestra hasta la primera consulta. */
export function Indicacion({ titulo, children, className }: { titulo: string; children?: React.ReactNode; className?: string }) {
  return (
    <Aviso tono='info' icono={HiOutlineInformationCircle} titulo={titulo} className={className}>
      {children}
    </Aviso>
  );
}

export function Avatar({ nombre, tamano = "md" }: { nombre: string; tamano?: "sm" | "md" | "lg" }) {
  const t = { sm: "h-7 w-7 text-[11px]", md: "h-9 w-9 text-xs", lg: "h-16 w-16 text-lg" }[tamano];
  return (
    <span aria-hidden='true' className={cn("grid shrink-0 place-items-center rounded-full bg-accent font-semibold text-accent-foreground ring-1 ring-primary/15", t)}>
      {iniciales(nombre)}
    </span>
  );
}

export function Persona({ nombre, detalle }: { nombre: string; detalle?: React.ReactNode }) {
  return (
    <span className='flex min-w-0 items-center gap-2.5'>
      <Avatar nombre={nombre} tamano='sm' />
      <span className='min-w-0'>
        <span className='block truncate font-medium text-foreground'>{nombre}</span>
        {detalle ? <span className='block truncate text-xs text-muted-foreground'>{detalle}</span> : null}
      </span>
    </span>
  );
}

/* Página ----------------------------------------------------------------------------------------*/

/**
 * Marco de cada pantalla: encabezado (eyebrow, h1, descripción, acciones) y contenido libre.
 * `demo` muestra que los datos son de ejemplo mientras perseo_java no exponga el endpoint.
 */
export function Pagina({
  eyebrow,
  titulo,
  descripcion,
  acciones,
  demo,
  children,
  ancho = "7xl",
}: {
  eyebrow: string;
  titulo: string;
  descripcion?: string;
  acciones?: React.ReactNode;
  demo?: boolean;
  children: React.ReactNode;
  ancho?: "5xl" | "7xl" | "full";
}) {
  const max = { "5xl": "max-w-5xl", "7xl": "max-w-7xl", full: "max-w-[96rem]" }[ancho];
  return (
    <section className={cn("mx-auto flex w-full flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8", max)}>
      <header className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div className='min-w-0 space-y-1.5'>
          <div className='flex flex-wrap items-center gap-2'>
            <p className='text-xs font-medium text-primary'>{eyebrow}</p>
            {demo ? (
              <span
                title='Pantalla con datos de ejemplo: perseo_java aún no expone este servicio.'
                className='inline-flex items-center gap-1 rounded-full bg-[hsl(var(--warning)/0.12)] px-2 py-0.5 text-[11px] font-medium text-warning-text ring-1 ring-inset ring-[hsl(var(--warning)/0.3)]'>
                <HiOutlineBeaker className='h-3 w-3' aria-hidden='true' />
                Datos de ejemplo
              </span>
            ) : null}
          </div>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>{titulo}</h1>
          {descripcion ? <p className='max-w-3xl text-sm leading-relaxed text-muted-foreground'>{descripcion}</p> : null}
        </div>
        {acciones ? <div className='flex shrink-0 flex-wrap items-center gap-2'>{acciones}</div> : null}
      </header>
      {children}
    </section>
  );
}

/* Formularios -----------------------------------------------------------------------------------*/

const control =
  "h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-[var(--shadow-xs)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-[invalid=true]:border-destructive";

/**
 * Etiqueta con su control. Enlaza la etiqueta sola: usa `htmlFor`, el `id` del control o uno generado. Si el contenido
 * no es un único control del kit (varios campos juntos), la etiqueta nombra al grupo.
 */
export function Campo({
  etiqueta,
  ayuda,
  error,
  requerido,
  children,
  className,
  htmlFor,
}: {
  etiqueta: string;
  ayuda?: string;
  error?: string;
  requerido?: boolean;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  const generado = React.useId();
  const hijo = React.isValidElement<{ id?: string }>(children) ? children : null;
  const esControl = hijo !== null && (hijo.type === Entrada || hijo.type === Selector || hijo.type === AreaTexto);
  const id = htmlFor ?? hijo?.props.id ?? (esControl ? generado : undefined);
  const texto = (
    <>
      {etiqueta}
      {requerido ? <span className='ml-0.5 text-destructive' aria-hidden='true'>*</span> : null}
    </>
  );
  return (
    <div role={id ? undefined : "group"} aria-labelledby={id ? undefined : generado} className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {id ? (
        <label htmlFor={id} className='text-xs font-medium text-foreground'>
          {texto}
        </label>
      ) : (
        <span id={generado} className='text-xs font-medium text-foreground'>
          {texto}
        </span>
      )}
      {esControl && !hijo.props.id ? React.cloneElement(hijo, { id }) : children}
      {error ? <p className='text-xs text-destructive'>{error}</p> : ayuda ? <p className='text-xs text-muted-foreground'>{ayuda}</p> : null}
    </div>
  );
}

export const Entrada = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Entrada(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(control, className)} {...props} />;
});

export const AreaTexto = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function AreaTexto(
  { className, rows = 3, ...props },
  ref,
) {
  return <textarea ref={ref} rows={rows} className={cn(control, "h-auto py-2", className)} {...props} />;
});

export type Opcion = { valor: string; texto: string };

export const Selector = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { opciones: (Opcion | string)[]; vacio?: string }
>(function Selector({ className, opciones, vacio, ...props }, ref) {
  // Sin esto el navegador muestra la primera opción aunque el valor sea otro: parece elegida y no lo está.
  const actual = props.value ?? props.defaultValue;
  const valores = opciones.map((o) => (typeof o === "string" ? o : o.valor));
  const fuera = props.multiple || actual === undefined || valores.includes(String(actual)) || (actual === "" && vacio !== undefined) ? null : String(actual);
  return (
    <select ref={ref} className={cn(control, "appearance-none selector-flecha pr-8", className)} {...props}>
      {fuera === "" ? <option value=''>Seleccione…</option> : null}
      {vacio !== undefined ? <option value=''>{vacio}</option> : null}
      {fuera ? <option value={fuera}>{`${fuera} (no está en la lista)`}</option> : null}
      {opciones.map((o) => {
        const op = typeof o === "string" ? { valor: o, texto: o } : o;
        return (
          <option key={op.valor} value={op.valor}>
            {op.texto}
          </option>
        );
      })}
    </select>
  );
});

export function Casilla({ etiqueta, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { etiqueta?: React.ReactNode }) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-sm text-foreground", className)}>
      <input type='checkbox' className='h-4 w-4 rounded border-input accent-[hsl(var(--primary))]' {...props} />
      {etiqueta}
    </label>
  );
}

/** Rejilla de formulario responsiva. */
export function Formulario({ children, columnas = 3, className }: { children: React.ReactNode; columnas?: 1 | 2 | 3 | 4; className?: string }) {
  const cols = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columnas];
  return <div className={cn("grid gap-4", cols, className)}>{children}</div>;
}

export function Seccion({ titulo, descripcion, children }: { titulo: string; descripcion?: string; children: React.ReactNode }) {
  return (
    <fieldset className='min-w-0 space-y-4'>
      <legend className='mb-1'>
        <span className='block text-sm font-semibold text-foreground'>{titulo}</span>
        {descripcion ? <span className='block text-xs text-muted-foreground'>{descripcion}</span> : null}
      </legend>
      {children}
    </fieldset>
  );
}

/* Pasos (stepper) -------------------------------------------------------------------------------*/

export function Pasos({ pasos, actual }: { pasos: string[]; actual: number }) {
  return (
    <ol className='flex flex-wrap items-center gap-x-2 gap-y-3'>
      {pasos.map((p, i) => {
        const hecho = i < actual;
        const activo = i === actual;
        return (
          <li key={p} className='flex items-center gap-2'>
            <span
              aria-current={activo ? "step" : undefined}
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ring-1 ring-inset",
                hecho && "bg-primary text-primary-foreground ring-primary",
                activo && "bg-accent text-primary ring-primary",
                !hecho && !activo && "bg-card text-muted-foreground ring-border",
              )}>
              {hecho ? "✓" : i + 1}
            </span>
            <span className={cn("text-sm", activo ? "font-medium text-foreground" : "text-muted-foreground")}>{p}</span>
            {i < pasos.length - 1 ? <span className='mx-1 hidden h-px w-8 bg-border sm:block' aria-hidden='true' /> : null}
          </li>
        );
      })}
    </ol>
  );
}

/* Línea de tiempo -------------------------------------------------------------------------------*/

export function LineaTiempo({ items }: { items: { titulo: React.ReactNode; detalle?: React.ReactNode; fecha?: string; tono?: Tono }[] }) {
  return (
    <ol className='relative space-y-4 border-l border-border pl-5'>
      {items.map((it, i) => (
        <li key={i} className='relative'>
          <span className={cn("absolute -left-[1.6rem] top-1 h-3 w-3 rounded-full ring-4 ring-card", PUNTOS[it.tono ?? "primario"])} aria-hidden='true' />
          <div className='flex flex-wrap items-baseline justify-between gap-2'>
            <p className='text-sm font-medium text-foreground'>{it.titulo}</p>
            {it.fecha ? <p className='text-xs text-muted-foreground'>{it.fecha}</p> : null}
          </div>
          {it.detalle ? <div className='mt-0.5 text-sm text-muted-foreground'>{it.detalle}</div> : null}
        </li>
      ))}
    </ol>
  );
}

/** Barra de progreso simple con porcentaje. */
export function Progreso({ valor, tono = "primario", etiqueta }: { valor: number; tono?: Tono; etiqueta?: string }) {
  const v = Math.max(0, Math.min(100, valor));
  return (
    <div className='flex items-center gap-2'>
      <div className='h-2 flex-1 overflow-hidden rounded-full bg-muted' role='progressbar' aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={etiqueta}>
        <div className={cn("h-full rounded-full", PUNTOS[tono])} style={{ width: `${v}%` }} />
      </div>
      <span className='w-10 text-right text-xs tabular-nums text-muted-foreground'>{Math.round(v)}%</span>
    </div>
  );
}
