/** @format */

import { cn } from "@repo/ui/utils";

/**
 * Isotipo de Essenza Perseo: una "P" sobre un cuadro con el color primario. SVG inline para que herede el tema y no
 * dependa de un archivo en /public.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden='true'
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-[var(--shadow-sm)]",
        className,
      )}>
      <svg viewBox='0 0 24 24' className='h-[58%] w-[58%]' fill='none' stroke='currentColor' strokeWidth='2.6' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M7 21V3h6.5a5 5 0 0 1 0 10H7' />
      </svg>
    </span>
  );
}

/** Isotipo + nombre del producto. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={inverted ? "bg-white/15 text-white ring-1 ring-white/25" : undefined} />
      <span
        className={cn(
          "text-[15px] font-semibold tracking-tight",
          inverted ? "text-white" : "text-foreground",
        )}>
        Essenza Perseo
      </span>
    </span>
  );
}
