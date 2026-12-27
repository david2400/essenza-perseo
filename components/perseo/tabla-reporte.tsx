"use client";

import * as React from "react";
import { Tabla, type Columna } from "./tabla";
import { Tarjeta } from "./ui";

/** Tabla de un reporte o monitor de solo lectura de perseo_java (ReportTable: equivale a cada verdatos() del PHP). */
export interface DatosTablaReporte {
  clave: string;
  titulo: string;
  columnas: string[];
  filas: Record<string, unknown>[];
}

const formato = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });
const mostrar = (v: unknown) => (v === null || v === undefined ? "" : typeof v === "number" ? formato.format(v) : String(v));

/** Muestra una tabla de reporte con las columnas que trae el backend, en su orden. */
export function TablaReporte({ tabla, exportar, sinTarjeta = false, alSeleccionar }: { tabla: DatosTablaReporte; exportar?: string; sinTarjeta?: boolean; alSeleccionar?: (fila: Record<string, unknown>) => void }) {
  const columnas: Columna<Record<string, unknown>>[] = tabla.columnas.map((c) => ({
    id: c,
    titulo: c.replace(/_/g, " "),
    valor: (f) => (typeof f[c] === "number" ? (f[c] as number) : mostrar(f[c])),
    celda: (f) => mostrar(f[c]),
    alinear: typeof tabla.filas[0]?.[c] === "number" ? "der" : undefined,
  }));
  const filas = React.useMemo(() => tabla.filas.map((f, i) => ({ ...f, __fila: i })), [tabla.filas]);
  const contenido = <Tabla densa columnas={columnas} filas={filas} clave={(f) => f.__fila as number} buscar={tabla.filas.length > 10} exportar={exportar ?? tabla.clave} vacio='Sin registros.' porPagina={15} alSeleccionar={alSeleccionar} />;
  if (sinTarjeta) return contenido;
  return (
    <Tarjeta titulo={tabla.titulo} descripcion={`${tabla.filas.length} registro(s)`} sinPadding>
      {contenido}
    </Tarjeta>
  );
}

/** Varias tablas de reporte una debajo de otra (monitores del PHP). */
export function TablasReporte({ tablas }: { tablas: DatosTablaReporte[] }) {
  if (tablas.length === 0) return <p className='p-4 text-sm text-muted-foreground'>El monitor no devolvió información.</p>;
  return (
    <div className='space-y-4'>
      {tablas.map((t) => (
        <TablaReporte key={t.clave} tabla={t} />
      ))}
    </div>
  );
}
