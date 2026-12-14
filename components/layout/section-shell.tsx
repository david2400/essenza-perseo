/** @format */

import type { ReactNode } from "react";

interface SectionShellProps {
  /** Etiqueta corta que ubica al usuario dentro del producto. */
  eyebrow: string;
  /** Título principal de la sección (único `h1` de la página). */
  title: string;
  /** Frase de apoyo que explica qué se puede hacer aquí. */
  description?: string;
  /** Acciones a nivel de sección alineadas a la derecha del encabezado. */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Contenedor común de las secciones del área protegida: encabezado de página
 * (eyebrow, título, descripción y acciones) y una superficie de contenido.
 * Todas las secciones lo usan, así que fija el ancho, el ritmo vertical y la
 * jerarquía tipográfica de toda la app.
 */
export function SectionShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: SectionShellProps) {
  return (
    <section className='mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
      <header className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div className='min-w-0 space-y-1.5'>
          <p className='text-xs font-medium text-primary'>{eyebrow}</p>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>{title}</h1>
          {description ? (
            <p className='max-w-3xl text-sm leading-relaxed text-muted-foreground'>{description}</p>
          ) : null}
        </div>
        {actions ? <div className='flex shrink-0 flex-wrap items-center gap-2'>{actions}</div> : null}
      </header>

      <div className='rounded-xl border border-border bg-card text-card-foreground shadow-[var(--shadow-xs)]'>
        <div className='flex flex-col gap-6 p-4 sm:p-6'>{children}</div>
      </div>
    </section>
  );
}
