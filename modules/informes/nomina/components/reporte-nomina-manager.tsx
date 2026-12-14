"use client";

import * as React from "react";
import { Barras, CeldaPie, GrillaKpi, Kpi, MESES, Pagina, Pestanas, SERIES, Selector, Tabla, Tarjeta, cop, type Columna } from "@/components/perseo";
import type { IFilaNominaArea } from "../models/nomina.interface";

const corto = (m: string) => m.slice(0, 3);

/** Nómina acumulada por área y concepto, mes a mes (vista de gestión y vista contable). */
export function ReporteNominaManager({ initialData, anio }: { initialData: IFilaNominaArea[]; anio: number }) {
  const [vista, setVista] = React.useState("area");
  const [area, setArea] = React.useState("");
  const filas = initialData.filter((f) => !area || f.area === area);
  const totalMes = (t: IFilaNominaArea["tipo"]) => MESES.map((_, i) => filas.filter((f) => f.tipo === t).reduce((s, f) => s + (f.meses[i] ?? 0), 0));
  const dev = totalMes("Devengo");
  const ded = totalMes("Deducción");
  const apo = totalMes("Aporte empresa");
  const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);

  const columnas: Columna<IFilaNominaArea>[] = [
    { id: "c", titulo: "Concepto", valor: (f) => f.concepto, fija: true, celda: (f) => <span className='whitespace-nowrap font-medium text-foreground'>{f.concepto}</span> },
    ...(vista === "contable" ? [{ id: "cu", titulo: "Cuenta", valor: (f: IFilaNominaArea) => f.cuenta, celda: (f: IFilaNominaArea) => <span className='font-mono text-xs'>{f.cuenta}</span> }] : []),
    ...MESES.map((m, i) => ({ id: `m${i}`, titulo: corto(m), valor: (f: IFilaNominaArea) => f.meses[i] ?? 0, celda: (f: IFilaNominaArea) => <span className='whitespace-nowrap'>{cop(f.meses[i] ?? 0)}</span>, alinear: "der" as const })),
    { id: "t", titulo: "Total año", valor: (f) => sum(f.meses), celda: (f) => <span className='whitespace-nowrap font-semibold'>{cop(sum(f.meses))}</span>, alinear: "der" },
  ];

  return (
    <Pagina
      eyebrow='Informes'
      titulo={`Nómina por áreas ${anio}`}
      descripcion='Valores causados por concepto y mes; la vista contable muestra la cuenta PUC.'
      demo
      ancho='full'
      acciones={<Selector aria-label='Área' className='w-52' value={area} onChange={(e) => setArea(e.target.value)} vacio='Todas las áreas' opciones={[...new Set(initialData.map((f) => f.area))]} />}>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Devengado en el año' valor={cop(sum(dev))} />
        <Kpi etiqueta='Deducciones' valor={cop(sum(ded))} tono='peligro' />
        <Kpi etiqueta='Neto pagado' valor={cop(sum(dev) - sum(ded))} tono='exito' />
        <Kpi etiqueta='Aportes empresa' valor={cop(sum(apo))} />
      </GrillaKpi>
      <Tarjeta titulo='Costo mensual de nómina'>
        <Barras titulo='Costo mensual de nómina' etiquetas={MESES.map(corto)} series={[{ nombre: "Devengado", valores: dev, color: SERIES[0] }, { nombre: "Aportes empresa", valores: apo, color: SERIES[2] }]} />
      </Tarjeta>
      <Tarjeta
        sinPadding
        acciones={
          <Pestanas variante='segmentos' valor={vista} alCambiar={setVista} items={[{ valor: "area", texto: "Por área" }, { valor: "contable", texto: "Contable" }]}>
            <span />
          </Pestanas>
        }
        titulo='Detalle por concepto'>
        <div className='p-4'>
          <Tabla
            columnas={columnas}
            filas={filas}
            clave={(f) => f.id}
            agrupar={(f) => (vista === "contable" ? f.tipo : f.area)}
            exportar={`nomina-${anio}`}
            porPagina={200}
            densa
            pie={
              <tr>
                <CeldaPie colSpan={vista === "contable" ? 2 : 1}>Neto (devengos − deducciones)</CeldaPie>
                {MESES.map((_, i) => (
                  <CeldaPie key={i} alinear='der'>
                    <span className='whitespace-nowrap'>{cop((dev[i] ?? 0) - (ded[i] ?? 0))}</span>
                  </CeldaPie>
                ))}
                <CeldaPie alinear='der'>
                  <span className='whitespace-nowrap'>{cop(sum(dev) - sum(ded))}</span>
                </CeldaPie>
              </tr>
            }
          />
        </div>
      </Tarjeta>
    </Pagina>
  );
}
