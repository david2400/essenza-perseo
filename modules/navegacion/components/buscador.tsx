"use client";

import * as React from "react";
import { BiSearch } from "react-icons/bi";
import { cn } from "@repo/ui/utils";
import { puedeSalir } from "@/modules/shared/components/aviso-sin-guardar";
import { useRouter } from "@/shared/i18n/routing";
import { NAV_ITEMS } from "@/shared/navegacion";
import { normalizar } from "@/components/perseo/formato";
import { getEmpleadosBuscadorServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import type { IEmpleadoEncontrado } from "@/server/domains/gestion-humana/empleados/types";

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

/** El texto está en la opción, o empieza una palabra de su módulo (así "ana" no trae todo "Gestión humana"). */
const coincide = (o: Opcion, q: string) => normalizar(o.label).includes(q) || ` ${normalizar(`${o.grupo} ${o.label}`)}`.includes(` ${q}`);

/** Los empleados se buscan desde este número de caracteres. */
const MINIMO_EMPLEADOS = 2;
const MAX_EMPLEADOS = 8;
/** Pasado este tiempo se vuelve a pedir la lista, para ver empleados nuevos o retirados. */
const VIGENCIA_MS = 5 * 60_000;
/** Una consulta sin respuesta en este tiempo se da por perdida y se puede repetir. */
const ESPERA_MS = 20_000;

/** Todas las palabras deben estar en el nombre, en cualquier orden; o el número estar en la cédula (con o sin puntos). */
function buscarEmpleados(lista: IEmpleadoEncontrado[], q: string): IEmpleadoEncontrado[] {
  const numero = q.replace(/[.\s]/g, "");
  const palabras = q.split(/\s+/);
  return lista
    .filter((e) => {
      if (/^\d+$/.test(numero)) return e.cedula.includes(numero);
      const nombre = normalizar(e.nombre);
      return palabras.every((p) => nombre.includes(p)) || (numero !== "" && normalizar(e.cedula).includes(numero));
    })
    .sort((a, b) => Number(b.estado === "Activo") - Number(a.estado === "Activo") || a.nombre.localeCompare(b.nombre, "es"));
}

/**
 * La lista se pide una sola vez, al empezar a escribir, y se filtra en el navegador: los nombres están en
 * access_control y las cédulas en perseo, así que ningún servicio puede buscar por los dos.
 */
function useEmpleados(pedir: boolean) {
  const [lista, setLista] = React.useState<IEmpleadoEncontrado[] | null>(null);
  const [error, setError] = React.useState(false);
  const cargada = React.useRef(0);
  const pedida = React.useRef(0);

  const cargar = React.useCallback(async () => {
    const ahora = Date.now();
    if (ahora - cargada.current < VIGENCIA_MS || ahora - pedida.current < ESPERA_MS) return;
    pedida.current = ahora;
    setError(false);
    try {
      const r = await getEmpleadosBuscadorServerAction();
      if (r.success && r.data) {
        cargada.current = Date.now();
        setLista(r.data);
      } else setError(true);
    } catch {
      setError(true);
    } finally {
      pedida.current = 0;
    }
  }, []);

  React.useEffect(() => {
    if (pedir) void cargar();
  }, [pedir, cargar]);

  return { lista, error };
}

/**
 * Buscador de la barra superior (combobox accesible). Encuentra cualquier pantalla
 * del menú por su nombre o por el de su módulo, y empleados por nombre o cédula; Ctrl+K / ⌘K lo enfoca desde cualquier parte.
 */
export function Buscador({ className }: { className?: string }) {
  const router = useRouter();
  const input = React.useRef<HTMLInputElement>(null);
  const cierre = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const [texto, setTexto] = React.useState("");
  const [abierto, setAbierto] = React.useState(false);
  const [activo, setActivo] = React.useState(0);
  // Id fijo (hay un solo buscador): evita diferencias de id entre servidor y cliente.
  const listaId = "buscador-opciones";

  const q = normalizar(texto.trim());
  const conEmpleados = abierto && q.length >= MINIMO_EMPLEADOS;
  const { lista, error } = useEmpleados(conEmpleados);
  const opciones = React.useMemo(
    () =>
      q
        ? OPCIONES.filter((o) => coincide(o, q)).slice(0, 8)
        : OPCIONES.slice(0, 8),
    [q],
  );
  const encontrados = React.useMemo(() => (conEmpleados && lista ? buscarEmpleados(lista, q) : []), [conEmpleados, lista, q]);
  // Las opciones del menú van primero: así la selección no se mueve cuando llegan los empleados.
  const resultados = React.useMemo<Opcion[]>(
    () => [
      ...opciones,
      ...encontrados.slice(0, MAX_EMPLEADOS).map((e) => ({
        label: e.nombre,
        grupo: e.estado === "Activo" ? e.cedula : `${e.cedula} · ${e.estado}`,
        href: `/empleados/${e.id}`,
      })),
    ],
    [opciones, encontrados],
  );
  const aviso = !conEmpleados
    ? ""
    : error && !lista
      ? "No se pudieron consultar los empleados. Cierre el buscador y vuelva a intentarlo."
      : !lista
        ? "Buscando empleados…"
        : encontrados.length > MAX_EMPLEADOS
          ? `Hay ${encontrados.length - MAX_EMPLEADOS} empleados más. Escriba más datos para encontrarlos.`
          : resultados.length === 0
            ? "No hay opciones ni empleados que coincidan."
            : "";

  React.useEffect(() => setActivo(0), [q]);
  // Con las flechas, la opción elegida siempre queda a la vista.
  React.useEffect(() => {
    // Con llaves: en Chrome reciente scrollIntoView devuelve una promesa y React la tomaría como limpieza.
    document.getElementById(`${listaId}-${activo}`)?.scrollIntoView({ block: "nearest" });
  }, [activo]);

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
    const abrir = () => router.push(o.href);
    if (puedeSalir(abrir)) abrir();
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
  const panel = mostrar || (abierto && aviso !== "");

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
        aria-label='Buscar una opción del menú o un empleado'
        aria-expanded={mostrar}
        aria-controls={listaId}
        aria-autocomplete='list'
        aria-activedescendant={mostrar ? `${listaId}-${activo}` : undefined}
        value={texto}
        placeholder='Buscar opción o empleado'
        onChange={(e) => {
          setTexto(e.target.value);
          setAbierto(true);
        }}
        onFocus={() => {
          // Si se vuelve enseguida, el cierre pendiente del blur anterior no debe ocultar la lista.
          clearTimeout(cierre.current);
          setAbierto(true);
        }}
        // Se cierra después del clic en un resultado (onMouseDown lo atiende antes del blur).
        onBlur={() => {
          cierre.current = setTimeout(() => setAbierto(false), 120);
        }}
        onKeyDown={onKeyDown}
        // En celular la letra es de 16 px: con menos, iOS amplía la página al enfocar.
        className='h-10 w-full text-ellipsis rounded-full border border-input bg-card pl-9 pr-3 text-base text-foreground placeholder:text-sm sm:pr-14 md:h-9 md:text-sm shadow-[var(--shadow-xs)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)]'
      />
      <kbd
        aria-hidden='true'
        className='pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground sm:block'>
        Ctrl K
      </kbd>
      {/* En celular ocupa el ancho de la barra (el campo es angosto) y es más bajo, para que quepa sobre el teclado. */}
      <div className={cn("fixed inset-x-2 top-14 z-50 mt-1 max-h-72 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:w-80 sm:mt-2 sm:max-h-96 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-[var(--shadow-md)]", !panel && "hidden")}>
        <ul id={listaId} role='listbox' aria-label='Opciones y empleados encontrados'>
          {(mostrar ? resultados : []).map((o, i) => (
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
                "flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-3 text-sm sm:py-2",
                i === activo ? "bg-accent text-accent-foreground" : "text-foreground",
              )}>
              <span className='truncate font-medium' title={o.label}>{o.label}</span>
              <span className='shrink-0 text-xs text-muted-foreground'>{o.grupo}</span>
            </li>
          ))}
        </ul>
        <p role='status' className={cn("px-3 py-2 text-xs text-muted-foreground", !aviso && "hidden")}>{panel ? aviso : ""}</p>
      </div>
    </div>
  );
}
