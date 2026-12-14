"use client";

import * as React from "react";
import { BiSearch } from "react-icons/bi";
import { cn } from "@repo/ui/utils";
import { useRouter } from "@/shared/i18n/routing";
import { NAV_ITEMS } from "@/shared/navegacion";

/** Quita tildes y mayúsculas para buscar "campanas" y encontrar "Campañas". */
const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

interface Opcion {
  label: string;
  grupo: string;
  href: string;
}

/** Todas las opciones del menú, en una lista plana (Inicio + las hojas de cada grupo). */
const OPCIONES: Opcion[] = NAV_ITEMS.flatMap((item) =>
  item.options?.length
    ? item.options.map((o) => ({ label: o.label, grupo: item.label, href: o.href }))
    : [{ label: item.label, grupo: "General", href: item.href ?? "/" }],
);

/**
 * Buscador de opciones de la barra superior (combobox accesible). Encuentra cualquier pantalla
 * del menú por su nombre o por el de su módulo; Ctrl+K / ⌘K lo enfoca desde cualquier parte.
 */
export function Buscador({ className }: { className?: string }) {
  const router = useRouter();
  const input = React.useRef<HTMLInputElement>(null);
  const [texto, setTexto] = React.useState("");
  const [abierto, setAbierto] = React.useState(false);
  const [activo, setActivo] = React.useState(0);
  // Id fijo (hay un solo buscador): evita diferencias de id entre servidor y cliente.
  const listaId = "buscador-opciones";

  const q = normalizar(texto.trim());
  const resultados = React.useMemo(
    () =>
      q
        ? OPCIONES.filter((o) => normalizar(`${o.label} ${o.grupo}`).includes(q)).slice(0, 8)
        : OPCIONES.slice(0, 8),
    [q],
  );

  React.useEffect(() => setActivo(0), [q]);

  React.useEffect(() => {
    const atajo = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        setAbierto(true);
      }
    };
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, []);

  const ir = (o: Opcion | undefined) => {
    if (!o) return;
    router.push(o.href);
    setTexto("");
    setAbierto(false);
    input.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAbierto(true);
      setActivo((i) => Math.min(i + 1, resultados.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      ir(resultados[activo]);
    } else if (e.key === "Escape") {
      setAbierto(false);
      input.current?.blur();
    }
  };

  const mostrar = abierto && resultados.length > 0;

  return (
    <div className={cn("relative w-full max-w-sm", className)}>
      <BiSearch
        aria-hidden='true'
        className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground'
      />
      <input
        ref={input}
        type='text'
        role='combobox'
        aria-label='Buscar una opción del menú'
        aria-expanded={mostrar}
        aria-controls={listaId}
        aria-autocomplete='list'
        aria-activedescendant={mostrar ? `${listaId}-${activo}` : undefined}
        value={texto}
        placeholder='Buscar envíos, plantillas, proveedores…'
        onChange={(e) => {
          setTexto(e.target.value);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        // Se cierra después del clic en un resultado (onMouseDown lo atiende antes del blur).
        onBlur={() => setTimeout(() => setAbierto(false), 120)}
        onKeyDown={onKeyDown}
        className='h-9 w-full rounded-full border border-input bg-card pl-9 pr-14 text-sm text-foreground shadow-[var(--shadow-xs)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)]'
      />
      <kbd
        aria-hidden='true'
        className='pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground sm:block'>
        Ctrl K
      </kbd>
      {mostrar ? (
        <ul
          id={listaId}
          role='listbox'
          aria-label='Opciones encontradas'
          className='absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-[var(--shadow-md)]'>
          {resultados.map((o, i) => (
            <li
              key={o.href}
              id={`${listaId}-${i}`}
              role='option'
              aria-selected={i === activo}
              onMouseDown={(e) => {
                e.preventDefault();
                ir(o);
              }}
              onMouseEnter={() => setActivo(i)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-sm",
                i === activo ? "bg-accent text-accent-foreground" : "text-foreground",
              )}>
              <span className='truncate font-medium'>{o.label}</span>
              <span className='shrink-0 text-xs text-muted-foreground'>{o.grupo}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
