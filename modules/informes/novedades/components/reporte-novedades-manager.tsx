"use client";

import * as React from "react";
import { CeldaPie, Estado, GrillaKpi, Kpi, Pagina, PestanaContenido, Pestanas, Selector, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import type { IFilaReporteNovedad } from "../models/novedades.interface";

const esBonificacion = (n: IFilaReporteNovedad) => /BONIF|Bonificaci/i.test(n.concepto);

/** Reporte de novedades del periodo agrupado por concepto, con pestaña de bonificaciones. */
export function ReporteNovedadesManager({ initialData }: { initialData: IFilaReporteNovedad[] }) {
  const [periodo, setPeriodo] = React.useState("todos");
  const [area, setArea] = React.useState("");
  const filas = initialData.filter((n) => (periodo === "todos" || n.periodo === periodo) && (!area || n.area === area));
  const bonif = filas.filter(esBonificacion);
  const suma = (xs: IFilaReporteNovedad[], t: string) => xs.filter((n) => n.tipo === t).reduce((s, n) => s + n.valor, 0);

  const columnas: Columna<IFilaReporteNovedad>[] = [
    { id: "c", titulo: "Cédula", valor: (n) => n.cedula },
    { id: "n", titulo: "Nombre", valor: (n) => n.nombre, celda: (n) => <span className='font-medium text-foreground'>{n.nombre}</span> },
    { id: "a", titulo: "Área", valor: (n) => n.area },
    { id: "fi", titulo: "Fecha inicial", valor: (n) => n.fechaInicial, celda: (n) => fecha(n.fechaInicial) },
    { id: "ff", titulo: "Fecha final", valor: (n) => n.fechaFinal ?? "", celda: (n) => (n.fechaFinal ? fecha(n.fechaFinal) : "—") },
    { id: "q", titulo: "Cantidad", valor: (n) => n.cantidad, alinear: "der" },
    { id: "v", titulo: "Valor", valor: (n) => n.valor, celda: (n) => <span className={n.tipo === "Deducción" ? "text-destructive" : ""}>{cop(n.valor)}</span>, alinear: "der" },
    { id: "u", titulo: "Usuario", valor: (n) => n.usuario },
    { id: "e", titulo: "Estado", valor: (n) => n.estado, celda: (n) => <Estado valor={n.estado} /> },
  ];
  const pie = (xs: IFilaReporteNovedad[]) => (
    <tr>
      <CeldaPie colSpan={6}>{num(xs.length)} novedades</CeldaPie>
      <CeldaPie alinear='der'>{cop(xs.reduce((s, n) => s + (n.tipo === "Deducción" ? -n.valor : n.valor), 0))}</CeldaPie>
      <CeldaPie colSpan={2} />
    </tr>
  );

  return (
    <Pagina
      eyebrow='Informes'
      titulo='Reporte de novedades'
      descripcion='Novedades registradas en el periodo, agrupadas por concepto.'
      demo
      acciones={
        <>
          <Selector aria-label='Periodo' className='w-44' value={periodo} onChange={(e) => setPeriodo(e.target.value)} opciones={[{ valor: "todos", texto: "Diciembre 2026" }, "Diciembre Q1", "Diciembre Q2"]} />
          <Selector aria-label='Área' className='w-48' value={area} onChange={(e) => setArea(e.target.value)} vacio='Todas las áreas' opciones={[...new Set(initialData.map((n) => n.area))].sort()} />
        </>
      }>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Novedades' valor={num(filas.length)} />
        <Kpi etiqueta='Devengos' valor={cop(suma(filas, "Devengo"))} tono='exito' />
        <Kpi etiqueta='Deducciones' valor={cop(suma(filas, "Deducción"))} tono='peligro' />
        <Kpi etiqueta='Bonificaciones' valor={cop(bonif.reduce((s, n) => s + n.valor, 0))} />
      </GrillaKpi>
      <Pestanas defecto='todas' items={[{ valor: "todas", texto: "Novedades", conteo: filas.length }, { valor: "bonif", texto: "Bonificaciones", conteo: bonif.length }]}>
        <PestanaContenido valor='todas'>
          <Tarjeta>
            <Tabla columnas={columnas} filas={filas} clave={(n) => n.id} agrupar={(n) => n.concepto} buscar='Buscar empleado o concepto' exportar='reporte-novedades' porPagina={100} densa pie={pie(filas)} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='bonif'>
          <Tarjeta>
            <Tabla columnas={columnas} filas={bonif} clave={(n) => n.id} agrupar={(n) => n.area} buscar='Buscar empleado' exportar='reporte-bonificaciones' pie={pie(bonif)} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
