"use client";

import * as React from "react";
import { BiChevronDown } from "react-icons/bi";
import { cn } from "@repo/ui/utils";
import { Link, usePathname } from "@/shared/i18n/routing";
import { NAV_ITEMS, type NavItem } from "@/shared/navegacion";
import { isActive, opcionActiva } from "../utils/nav-utils";
import { Logo } from "./logo";

const itemBase =
  "focus-ring relative flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors";
const itemIdle = "text-muted-foreground hover:bg-muted hover:text-foreground";
const itemActive = "bg-accent font-medium text-accent-foreground";

function Grupo({
  item,
  hrefActivo,
  onNavigate,
}: {
  item: NavItem;
  hrefActivo: string | null;
  onNavigate?: () => void;
}) {
  const options = item.options ?? [];
  const contieneActiva = options.some((o) => o.href === hrefActivo);
  const [abierto, setAbierto] = React.useState(contieneActiva);

  // Al navegar a una opción de otro grupo (p. ej. desde la página de inicio) se despliega el suyo.
  React.useEffect(() => {
    if (contieneActiva) setAbierto(true);
  }, [contieneActiva]);

  // Id determinista (no useId de Radix): el Collapsible generaba ids distintos en servidor y
  // cliente para aria-controls y React avisaba de un hydration mismatch en cada carga.
  const id = `${onNavigate ? "nav-movil" : "nav"}-grupo-${item.label.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <li>
      <button
        type='button'
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((v) => !v)}
        className={cn(itemBase, itemIdle, contieneActiva && "text-foreground")}>
        <item.icon className='h-[18px] w-[18px] shrink-0' aria-hidden='true' />
        <span className='flex-1 truncate text-left font-medium'>{item.label}</span>
        <BiChevronDown
          aria-hidden='true'
          className={cn("h-4 w-4 shrink-0 transition-transform duration-200", abierto && "rotate-180")}
        />
      </button>
      <ul id={id} hidden={!abierto} className='ml-[1.35rem] mt-0.5 space-y-0.5 border-l border-border pl-2.5'>
        {options.map((o) => {
          const activo = o.href === hrefActivo;
          return (
            <li key={o.href}>
              <Link
                href={o.href}
                onClick={onNavigate}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  itemBase,
                  activo ? itemActive : itemIdle,
                  activo &&
                    "before:absolute before:-left-[0.7rem] before:h-5 before:w-0.5 before:rounded-full before:bg-primary",
                )}>
                <span className='truncate'>{o.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

/** Contenido de la barra lateral: se reutiliza en escritorio (fija) y en el cajón móvil. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const hrefActivo = opcionActiva(pathname)?.opcion.href ?? null;
  const hojas = NAV_ITEMS.filter((i) => !i.options?.length);
  const grupos = NAV_ITEMS.filter((i) => i.options?.length);

  return (
    <nav aria-label='Navegación principal' className='flex flex-col gap-5'>
      <ul className='space-y-0.5'>
        {hojas.map((item) => {
          const activo = isActive(pathname, item.href ?? "/");
          return (
            <li key={item.label}>
              <Link
                href={item.href ?? "/"}
                onClick={onNavigate}
                aria-current={activo ? "page" : undefined}
                className={cn(itemBase, activo ? itemActive : itemIdle)}>
                <item.icon className='h-[18px] w-[18px] shrink-0' aria-hidden='true' />
                <span className='font-medium'>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className='space-y-1.5'>
        <p className='px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80'>Módulos</p>
        <ul className='space-y-0.5'>
          {grupos.map((item) => (
            <Grupo key={item.label} item={item} hrefActivo={hrefActivo} onNavigate={onNavigate} />
          ))}
        </ul>
      </div>
    </nav>
  );
}

/**
 * Barra lateral fija en pantallas grandes. @repo/ui no trae una utilizable
 * (modals/scenes/sidebar está comentada), así que se compone aquí.
 */
export function Sidebar() {
  return (
    <aside className='fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-width)] flex-col border-r border-border bg-card lg:flex'>
      <div className='flex h-14 shrink-0 items-center border-b border-border px-4'>
        <Link href='/' className='focus-ring rounded-md' aria-label='Essenza Perseo, ir al inicio'>
          <Logo />
        </Link>
      </div>
      <div className='scrollbar-thin flex-1 overflow-y-auto px-3 py-4'>
        <SidebarContent />
      </div>
      <div className='shrink-0 border-t border-border px-4 py-3'>
        <p className='text-xs text-muted-foreground'>Nómina · Hoja de vida</p>
      </div>
    </aside>
  );
}
