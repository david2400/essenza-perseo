"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { HiOutlineCheckCircle, HiOutlineExclamationTriangle, HiXMark } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Boton, type VarianteBoton } from "./ui";

/* Pestañas --------------------------------------------------------------------------------------*/

export interface Pestana {
  valor: string;
  texto: string;
  conteo?: number;
}

/**
 * Pestañas subrayadas. Uso:
 * <Pestanas items={[...]} defecto="a"><PestanaContenido valor="a">…</PestanaContenido></Pestanas>
 */
export function Pestanas({
  items,
  defecto,
  valor,
  alCambiar,
  children,
  className,
  variante = "linea",
}: {
  items: Pestana[];
  defecto?: string;
  valor?: string;
  alCambiar?: (v: string) => void;
  children: React.ReactNode;
  className?: string;
  variante?: "linea" | "segmentos";
}) {
  return (
    <TabsPrimitive.Root
      defaultValue={defecto ?? items[0]?.valor}
      value={valor}
      onValueChange={alCambiar}
      className={cn("flex min-w-0 flex-col gap-4", className)}>
      <TabsPrimitive.List
        className={cn(
          "scrollbar-thin flex max-w-full overflow-x-auto",
          variante === "linea" ? "gap-5 border-b border-border" : "w-fit gap-1 rounded-lg bg-muted p-1",
        )}>
        {items.map((it) => (
          <TabsPrimitive.Trigger
            key={it.valor}
            value={it.valor}
            className={cn(
              "focus-ring inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              variante === "linea"
                ? "-mb-px border-b-2 border-transparent pb-2.5 pt-1 data-[state=active]:border-primary data-[state=active]:text-foreground"
                : "rounded-md px-3 py-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[var(--shadow-xs)]",
            )}>
            {it.texto}
            {it.conteo != null ? (
              <span className='rounded-full bg-muted px-1.5 py-px text-[11px] tabular-nums text-muted-foreground'>{it.conteo}</span>
            ) : null}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {children}
    </TabsPrimitive.Root>
  );
}

export function PestanaContenido({ valor, children, className }: { valor: string; children: React.ReactNode; className?: string }) {
  return (
    <TabsPrimitive.Content value={valor} className={cn("min-w-0 outline-none", className)}>
      {children}
    </TabsPrimitive.Content>
  );
}

/**
 * Selector de un valor con el aspecto de las pestañas de segmentos. Se usa cuando la elección no muestra un panel
 * propio (un año, una clase): con `Pestanas` el lector de pantalla anunciaría un contenido que no existe.
 */
export function Segmentos({
  etiqueta,
  items,
  valor,
  alCambiar,
  className,
}: {
  /** Qué se elige, para el lector de pantalla. */
  etiqueta: string;
  items: Pick<Pestana, "valor" | "texto">[];
  valor: string;
  alCambiar: (v: string) => void;
  className?: string;
}) {
  return (
    <RadioGroupPrimitive.Root
      aria-label={etiqueta}
      orientation='horizontal'
      value={valor}
      onValueChange={alCambiar}
      className={cn("scrollbar-thin flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg bg-muted p-1", className)}>
      {items.map((it) => (
        <RadioGroupPrimitive.Item
          key={it.valor}
          value={it.valor}
          className='focus-ring inline-flex shrink-0 items-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-[var(--shadow-xs)]'>
          {it.texto}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}

/* Panel lateral (drawer) y diálogo --------------------------------------------------------------*/

export function PanelLateral({
  abierto,
  alCambiar,
  titulo,
  descripcion,
  children,
  pie,
  ancho = "md",
}: {
  abierto: boolean;
  alCambiar: (v: boolean) => void;
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  children: React.ReactNode;
  pie?: React.ReactNode;
  ancho?: "md" | "lg" | "xl";
}) {
  const sucio = React.useRef(false);
  const [preguntar, setPreguntar] = React.useState(false);
  React.useEffect(() => {
    sucio.current = false;
    if (!abierto) return setPreguntar(false);
    // Algunos paneles guardan y siguen abiertos: el aviso de éxito indica que ya no hay nada pendiente.
    const h = (e: Event) => {
      if ((e as CustomEvent<Omit<Nota, "id">>).detail.tono === "exito") sucio.current = false;
    };
    window.addEventListener(EVENTO, h);
    return () => window.removeEventListener(EVENTO, h);
  }, [abierto]);
  /** Los filtros de una tabla no son datos por guardar. */
  const anotar = (e: React.SyntheticEvent) => {
    const t = e.target as HTMLElement;
    if (e.currentTarget.contains(t) && !t.closest("[data-filtros]")) sucio.current = true;
  };
  /** Escape, la X o un clic por fuera. "Cancelar" es una decisión explícita y no pregunta. */
  const cambiar = (v: boolean) => {
    if (!v && sucio.current) setPreguntar(true);
    else alCambiar(v);
  };
  const w = { md: "sm:max-w-md", lg: "sm:max-w-xl", xl: "sm:max-w-3xl" }[ancho];
  return (
    <DialogPrimitive.Root open={abierto} onOpenChange={cambiar}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-foreground/25 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0' />
        <DialogPrimitive.Content
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-card shadow-[var(--shadow-md)] outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right",
            w,
          )}>
          <header className='flex items-start justify-between gap-4 border-b border-border px-5 py-4'>
            <div className='min-w-0'>
              <DialogPrimitive.Title className='text-base font-semibold text-foreground'>{titulo}</DialogPrimitive.Title>
              {descripcion ? (
                <DialogPrimitive.Description className='mt-0.5 text-sm text-muted-foreground'>{descripcion}</DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className='sr-only'>Panel de edición</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close aria-label='Cerrar' className='focus-ring grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground'>
              <HiXMark className='h-5 w-5' aria-hidden='true' />
            </DialogPrimitive.Close>
          </header>
          <div
            className='scrollbar-thin flex-1 overflow-y-auto px-5 py-5'
            onInput={anotar}
            onClick={(e) => (e.target as HTMLElement).closest("[role=switch]") && anotar(e)}>
            {children}
          </div>
          {pie ? <footer className='flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3'>{pie}</footer> : null}
          <Confirmar
            abierto={preguntar}
            alCambiar={setPreguntar}
            titulo='Hay cambios sin guardar'
            mensaje='Si cierra ahora, se perderá lo que escribió.'
            textoAccion='Descartar cambios'
            textoCancelar='Seguir editando'
            variante='peligro'
            alConfirmar={() => alCambiar(false)}
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Confirmación para acciones que no se pueden deshacer (asentar, anular, eliminar…). */
export function Confirmar({
  abierto,
  alCambiar,
  titulo,
  mensaje,
  textoAccion = "Confirmar",
  textoCancelar = "Cancelar",
  variante = "primario",
  alConfirmar,
}: {
  abierto: boolean;
  alCambiar: (v: boolean) => void;
  titulo: string;
  mensaje: React.ReactNode;
  textoAccion?: string;
  textoCancelar?: string;
  variante?: VarianteBoton;
  alConfirmar: () => void;
}) {
  return (
    <DialogPrimitive.Root open={abierto} onOpenChange={alCambiar}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0' />
        <DialogPrimitive.Content className='fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-md)] outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95'>
          <div className='flex gap-3'>
            <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", variante === "peligro" ? "bg-destructive/10 text-destructive" : "bg-accent text-primary")}>
              <HiOutlineExclamationTriangle className='h-5 w-5' aria-hidden='true' />
            </span>
            <div className='min-w-0'>
              <DialogPrimitive.Title className='text-base font-semibold text-foreground'>{titulo}</DialogPrimitive.Title>
              <DialogPrimitive.Description asChild>
                <div className='mt-1 text-sm text-muted-foreground'>{mensaje}</div>
              </DialogPrimitive.Description>
            </div>
          </div>
          <div className='mt-5 flex justify-end gap-2'>
            <Boton onClick={() => alCambiar(false)}>{textoCancelar}</Boton>
            <Boton
              variante={variante}
              onClick={() => {
                alConfirmar();
                alCambiar(false);
              }}>
              {textoAccion}
            </Boton>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* Interruptor -----------------------------------------------------------------------------------*/

export function Interruptor({
  etiqueta,
  descripcion,
  marcado,
  defecto,
  alCambiar,
  disabled,
}: {
  etiqueta: React.ReactNode;
  descripcion?: React.ReactNode;
  marcado?: boolean;
  defecto?: boolean;
  alCambiar?: (v: boolean) => void;
  disabled?: boolean;
}) {
  const id = React.useId();
  return (
    <div className='flex items-start justify-between gap-4'>
      <label htmlFor={id} className='min-w-0 cursor-pointer'>
        <span className='block text-sm text-foreground'>{etiqueta}</span>
        {descripcion ? <span className='block text-xs text-muted-foreground'>{descripcion}</span> : null}
      </label>
      <SwitchPrimitive.Root
        id={id}
        checked={marcado}
        defaultChecked={defecto}
        onCheckedChange={alCambiar}
        disabled={disabled}
        className='focus-ring relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-input transition-colors data-[state=checked]:bg-primary disabled:opacity-50'>
        <SwitchPrimitive.Thumb className='block h-4 w-4 translate-x-0.5 rounded-full bg-card shadow transition-transform data-[state=checked]:translate-x-[1.125rem]' />
      </SwitchPrimitive.Root>
    </div>
  );
}

/* Notificaciones --------------------------------------------------------------------------------*/

type Nota = { id: number; texto: string; tono: "exito" | "aviso" | "error" };
const EVENTO = "perseo:nota";

/** Muestra una notificación breve. `tono: "error"` para fallos; `"aviso"` para lo que hay que leer con calma (dura más). */
export function notificar(texto: string, tono: Nota["tono"] = "exito") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<Omit<Nota, "id">>(EVENTO, { detail: { texto, tono } }));
}

/** Se monta una vez en el layout protegido. */
export function Notificador() {
  const [notas, setNotas] = React.useState<Nota[]>([]);
  React.useEffect(() => {
    let n = 0;
    const h = (e: Event) => {
      const d = (e as CustomEvent<Omit<Nota, "id">>).detail;
      const id = ++n;
      setNotas((v) => [...v.slice(-2), { ...d, id }]);
      setTimeout(() => setNotas((v) => v.filter((x) => x.id !== id)), d.tono === "aviso" ? 12000 : 4000);
    };
    window.addEventListener(EVENTO, h);
    return () => window.removeEventListener(EVENTO, h);
  }, []);
  return (
    <div aria-live='polite' className='pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2'>
      {notas.map((n) => (
        <div
          key={n.id}
          role={n.tono === "error" ? "alert" : "status"}
          className='pointer-events-auto flex items-start gap-2.5 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground shadow-[var(--shadow-md)] animate-in slide-in-from-bottom-2 fade-in-0'>
          {n.tono === "error" ? (
            <HiOutlineExclamationTriangle className='mt-0.5 h-4 w-4 shrink-0 text-destructive' aria-hidden='true' />
          ) : n.tono === "aviso" ? (
            <HiOutlineExclamationTriangle className='mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--warning))]' aria-hidden='true' />
          ) : (
            <HiOutlineCheckCircle className='mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--success))]' aria-hidden='true' />
          )}
          <span>{n.texto}</span>
        </div>
      ))}
    </div>
  );
}

/** Hook común: estado abierto/cerrado de un panel con el registro seleccionado. */
export function usePanel<T>() {
  const [registro, setRegistro] = React.useState<T | null>(null);
  const [abierto, setAbierto] = React.useState(false);
  return {
    registro,
    abierto,
    abrir: (r: T | null = null) => {
      setRegistro(r);
      setAbierto(true);
    },
    alCambiar: (v: boolean) => {
      setAbierto(v);
      if (!v) setRegistro(null);
    },
  };
}
