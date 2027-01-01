"use client";

import * as React from "react";
import { BiChevronDown, BiChevronLeft, BiChevronRight, BiChevronUp, BiSearch } from "react-icons/bi";
import { HiOutlineArrowDownTray } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { normalizar } from "./formato";
import { cambiarParametros } from "./url";

/** Definición de columna. `valor` se usa para ordenar, buscar y exportar; `celda` para pintar. */
export interface Columna<T> {
  id: string;
  /** Vacío en las columnas de botones: no se ve, pero el lector de pantalla la anuncia con `tituloOculto`. */
  titulo: React.ReactNode;
  /** Nombre de una columna sin título visible; por defecto, "Acciones". */
  tituloOculto?: string;
  valor?: (fila: T) => string | number | null | undefined;
  celda?: (fila: T) => React.ReactNode;
  alinear?: "izq" | "der" | "centro";
  ancho?: string;
  ordenable?: boolean;
  /** Fija la columna a la izquierda al desplazar horizontalmente. */
  fija?: boolean;
  className?: string;
}

export interface TablaProps<T> {
  columnas: Columna<T>[];
  filas: T[];
  clave: (fila: T) => string | number;
  /** Muestra el buscador (filtra por el `valor` de todas las columnas). */
  buscar?: boolean | string;
  porPagina?: number;
  vacio?: React.ReactNode;
  alSeleccionar?: (fila: T) => void;
  seleccionada?: string | number | null;
  /** Fila de totales al pie. */
  pie?: React.ReactNode;
  /** Controles extra en la barra superior (filtros rápidos, exportar…). */
  barra?: React.ReactNode;
  /** Nombre del archivo CSV; si se omite no se muestra "Exportar". */
  exportar?: string;
  /** Nombre con el que se recuerdan página, orden y búsqueda al recargar; por defecto, el de `exportar`. */
  recordar?: string;
  densa?: boolean;
  /** Agrupa filas consecutivas con el mismo valor y pinta un encabezado de grupo. */
  agrupar?: (fila: T) => string;
  className?: string;
  tono?: (fila: T) => string | undefined;
}

function aCsv<T>(columnas: Columna<T>[], filas: T[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const cab = columnas.map((c) => esc(typeof c.titulo === "string" ? c.titulo : c.id)).join(";");
  const cuerpo = filas.map((f) => columnas.map((c) => esc(c.valor?.(f) ?? "")).join(";"));
  return [cab, ...cuerpo].join("\n");
}

const PRIVADO = (nombre: string) => `tabla:${window.location.pathname}:${nombre}`;

/**
 * Recuerda página y orden en la dirección, para que sobrevivan a una recarga o al botón Atrás. El texto buscado puede
 * ser una cédula: va en `sessionStorage` y la dirección solo indica que lo hay.
 */
function useRecordarTabla(
  nombreActual: string | undefined,
  estado: { q: string; orden: { id: string; asc: boolean } | null; pagina: number },
  restaurar: (e: { q: string; orden: { id: string; asc: boolean } | null; pagina: number }) => void,
) {
  // El nombre puede llevar el periodo consultado: se conserva el del montaje.
  const [nombre] = React.useState(() => (nombreActual ? normalizar(nombreActual).replace(/[^a-z0-9]+/g, "-") : null));
  const [listo, setListo] = React.useState(false);
  const { q, orden, pagina } = estado;
  const hayTexto = q !== "";

  React.useEffect(() => {
    if (!nombre) return;
    const p = new URLSearchParams(window.location.search);
    const pag = Number(p.get(`${nombre}-pag`));
    const [id, sentido] = (p.get(`${nombre}-orden`) ?? "").split(".");
    const texto = p.has(`${nombre}-q`) ? (sessionStorage.getItem(PRIVADO(nombre)) ?? "") : "";
    if (pag > 1 || id || texto) restaurar({ q: texto, orden: id ? { id, asc: sentido !== "desc" } : null, pagina: Number.isInteger(pag) && pag > 1 ? pag - 1 : 0 });
    setListo(true);
    // Si la tabla se quita (otra consulta, otra pestaña), la siguiente empieza en la primera página.
    return () => cambiarParametros({ [`${nombre}-pag`]: null, [`${nombre}-orden`]: null, [`${nombre}-q`]: null });
    // Solo al montar: después manda el estado de la tabla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (nombre && listo) sessionStorage.setItem(PRIVADO(nombre), q);
  }, [nombre, listo, q]);

  React.useEffect(() => {
    if (!nombre || !listo) return;
    cambiarParametros({
      [`${nombre}-pag`]: pagina > 0 ? String(pagina + 1) : null,
      [`${nombre}-orden`]: orden ? `${orden.id}.${orden.asc ? "asc" : "desc"}` : null,
      [`${nombre}-q`]: hayTexto ? "1" : null,
    });
  }, [nombre, listo, pagina, orden, hayTexto]);
}

export function Tabla<T>({
  columnas,
  filas,
  clave,
  buscar,
  porPagina = 10,
  vacio = "No hay registros para mostrar.",
  alSeleccionar,
  seleccionada,
  pie,
  barra,
  exportar,
  recordar,
  densa,
  agrupar,
  className,
  tono,
}: TablaProps<T>) {
  const [q, setQ] = React.useState("");
  const [orden, setOrden] = React.useState<{ id: string; asc: boolean } | null>(null);
  const [paginaPedida, setPagina] = React.useState(0);
  useRecordarTabla(recordar ?? exportar, { q, orden, pagina: paginaPedida }, (e) => {
    setQ(e.q);
    setOrden(e.orden);
    setPagina(e.pagina);
  });

  // El filtro trabaja con una copia diferida del texto: la escritura en el buscador se pinta de
  // inmediato y React recalcula las filas cuando hay tiempo libre (tablas de miles de filas).
  const qDiferida = React.useDeferredValue(q);

  // Texto buscable de cada fila, normalizado una sola vez por cada cambio de `filas`/`columnas`
  // (antes se normalizaba cada celda en cada pulsación). Las columnas se separan con \u0000 para
  // que una búsqueda no pueda coincidir a caballo entre dos columnas: igual que el `.some()` anterior.
  const textos = React.useMemo(
    () =>
      buscar
        ? filas.map((f) =>
            columnas
              .filter((c) => c.valor)
              .map((c) => normalizar(String(c.valor!(f) ?? "")))
              .join("\u0000"),
          )
        : null,
    [buscar, filas, columnas],
  );

  const filtradas = React.useMemo(() => {
    const t = normalizar(qDiferida.trim());
    let r = filas;
    if (t && textos) r = r.filter((_, i) => textos[i]!.includes(t));
    if (orden) {
      const col = columnas.find((c) => c.id === orden.id);
      if (col?.valor) {
        r = [...r].sort((a, b) => {
          const va = col.valor!(a) ?? "";
          const vb = col.valor!(b) ?? "";
          const cmp = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "es");
          return orden.asc ? cmp : -cmp;
        });
      }
    }
    return r;
  }, [filas, qDiferida, textos, orden, columnas]);

  // Al cambiar los datos se vuelve a la primera página (no al montar: ahí se restaura la recordada).
  const filasPrevias = React.useRef(filas);
  React.useEffect(() => {
    if (filasPrevias.current === filas) return;
    filasPrevias.current = filas;
    setPagina(0);
  }, [filas]);

  const total = filtradas.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const pagina = Math.min(paginaPedida, paginas - 1);
  const visibles = filtradas.slice(pagina * porPagina, pagina * porPagina + porPagina);

  const descargar = () => {
    const blob = new Blob(["﻿" + aCsv(columnas, filtradas)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportar}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const alinear = (c: Columna<T>) => (c.alinear === "der" ? "text-right" : c.alinear === "centro" ? "text-center" : "text-left");
  const celdaPad = densa ? "px-3 py-2" : "px-4 py-3";

  // En el celular la columna de botones queda a la vista a la derecha y la primera se desplaza con las demás.
  const ultima = columnas[columnas.length - 1];
  const deAcciones = (c: Columna<T>) => c === ultima && columnas.length > 2 && c.alinear === "der" && !c.valor && !!c.celda;

  const titulo = (c: Columna<T>) => c.titulo || <span className='sr-only'>{c.tituloOculto ?? "Acciones"}</span>;

  let grupoAnterior: string | null = null;

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      {buscar || barra || exportar ? (
        <div data-filtros className='flex flex-wrap items-center gap-2'>
          {buscar ? (
            <div className='relative w-full sm:w-72'>
              <BiSearch className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' aria-hidden='true' />
              <input
                type='search'
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPagina(0);
                }}
                placeholder={typeof buscar === "string" ? buscar : "Buscar…"}
                aria-label={typeof buscar === "string" ? buscar : "Buscar en la tabla"}
                className='h-9 w-full rounded-md border border-input bg-card pl-8 pr-3 text-sm shadow-[var(--shadow-xs)] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)]'
              />
            </div>
          ) : null}
          <div className='flex flex-1 flex-wrap items-center gap-2'>{barra}</div>
          {exportar ? (
            <button
              type='button'
              onClick={descargar}
              className='focus-ring inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground shadow-[var(--shadow-xs)] hover:bg-muted'>
              <HiOutlineArrowDownTray className='h-4 w-4' aria-hidden='true' />
              Exportar
            </button>
          ) : null}
        </div>
      ) : null}

      {/* relative: los textos sr-only (absolutos) de las celdas quedan dentro del desplazamiento y no ensanchan la página. */}
      <div className='scrollbar-thin relative overflow-x-auto rounded-lg border border-border'>
        <table className='w-full border-collapse text-sm'>
          <thead className='bg-muted/60'>
            <tr>
              {columnas.map((c) => {
                const activo = orden?.id === c.id;
                const puede = c.ordenable !== false && !!c.valor;
                return (
                  <th
                    key={c.id}
                    scope='col'
                    style={c.ancho ? { width: c.ancho } : undefined}
                    aria-sort={activo ? (orden!.asc ? "ascending" : "descending") : undefined}
                    className={cn(
                      "whitespace-nowrap border-b border-border text-xs font-medium text-muted-foreground",
                      densa ? "px-3 py-2" : "px-4 py-2.5",
                      alinear(c),
                      c.fija && "md:sticky md:left-0 md:z-10 md:bg-muted",
                      deAcciones(c) && "max-md:sticky max-md:right-0 max-md:z-10 max-md:bg-muted max-md:px-1",
                    )}>
                    {puede ? (
                      <button
                        type='button'
                        onClick={() => setOrden((o) => (o?.id === c.id ? { id: c.id, asc: !o.asc } : { id: c.id, asc: true }))}
                        className={cn("focus-ring inline-flex min-h-6 min-w-6 items-center gap-1 rounded hover:text-foreground pointer-coarse:min-h-9", c.alinear === "der" && "flex-row-reverse")}>
                        {titulo(c)}
                        {activo ? (
                          orden!.asc ? <BiChevronUp className='h-3.5 w-3.5' aria-hidden='true' /> : <BiChevronDown className='h-3.5 w-3.5' aria-hidden='true' />
                        ) : null}
                      </button>
                    ) : (
                      titulo(c)
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className='bg-card'>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={columnas.length} className='px-4 py-12 text-center text-sm text-muted-foreground'>
                  {q ? `No hay resultados para “${q}”.` : vacio}
                </td>
              </tr>
            ) : (
              visibles.flatMap((f) => {
                const k = clave(f);
                const filasGrupo: React.ReactNode[] = [];
                if (agrupar) {
                  const g = agrupar(f);
                  if (g !== grupoAnterior) {
                    grupoAnterior = g;
                    filasGrupo.push(
                      <tr key={`g-${g}-${k}`} className='bg-muted/40'>
                        <th colSpan={columnas.length} scope='colgroup' className='border-b border-border px-4 py-2 text-left text-xs font-semibold text-foreground'>
                          {g}
                        </th>
                      </tr>,
                    );
                  }
                }
                const sel = seleccionada != null && seleccionada === k;
                filasGrupo.push(
                  <tr
                    key={k}
                    onClick={alSeleccionar ? () => alSeleccionar(f) : undefined}
                    className={cn(
                      "border-b border-border last:border-0 transition-colors",
                      alSeleccionar && "cursor-pointer hover:bg-muted/50",
                      sel && "bg-accent/70 hover:bg-accent",
                      tono?.(f),
                    )}>
                    {columnas.map((c) => (
                      <td
                        key={c.id}
                        className={cn(
                          "whitespace-nowrap text-foreground",
                          celdaPad,
                          alinear(c),
                          c.alinear === "der" && "tabular-nums",
                          c.fija && "md:sticky md:left-0 md:z-[1] md:bg-card",
                          deAcciones(c) && "max-md:sticky max-md:right-0 max-md:z-[1] max-md:bg-card max-md:px-1 max-md:[&_button[title]]:w-9 max-md:shadow-[-1px_0_0_hsl(var(--border))]",
                          c.className,
                        )}>
                        {c.celda ? c.celda(f) : (c.valor?.(f) ?? "—")}
                      </td>
                    ))}
                  </tr>,
                );
                return filasGrupo;
              })
            )}
          </tbody>
          {pie ? <tfoot className='border-t border-border bg-muted/50 font-semibold'>{pie}</tfoot> : null}
        </table>
      </div>

      {total > porPagina ? (
        <div data-filtros className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground'>
          <span>
            {pagina * porPagina + 1}–{Math.min(total, (pagina + 1) * porPagina)} de {total.toLocaleString("es-CO")} registros
          </span>
          <div className='flex items-center gap-1'>
            <button
              type='button'
              disabled={pagina === 0}
              onClick={() => setPagina(pagina - 1)}
              aria-label='Página anterior'
              className='focus-ring grid h-8 w-8 place-items-center rounded-md border pointer-coarse:h-11 pointer-coarse:w-11 border-border bg-card hover:bg-muted disabled:opacity-40'>
              <BiChevronLeft className='h-4 w-4' aria-hidden='true' />
            </button>
            <span className='px-2 tabular-nums'>
              {pagina + 1} / {paginas}
            </span>
            <button
              type='button'
              disabled={pagina >= paginas - 1}
              onClick={() => setPagina(pagina + 1)}
              aria-label='Página siguiente'
              className='focus-ring grid h-8 w-8 place-items-center rounded-md border pointer-coarse:h-11 pointer-coarse:w-11 border-border bg-card hover:bg-muted disabled:opacity-40'>
              <BiChevronRight className='h-4 w-4' aria-hidden='true' />
            </button>
          </div>
        </div>
      ) : total > 0 ? (
        <p className='text-xs text-muted-foreground'>{total.toLocaleString("es-CO")} registros</p>
      ) : null}
    </div>
  );
}

/** Celda de pie de tabla (para `pie`). */
export function CeldaPie({ children, alinear, colSpan }: { children?: React.ReactNode; alinear?: "der"; colSpan?: number }) {
  return (
    <td colSpan={colSpan} className={cn("whitespace-nowrap px-4 py-2.5 text-sm text-foreground", alinear === "der" && "text-right tabular-nums")}>
      {children}
    </td>
  );
}
