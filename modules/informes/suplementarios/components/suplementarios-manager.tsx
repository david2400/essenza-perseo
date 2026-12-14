"use client";

import * as React from "react";
import { BarrasH, CeldaPie, GrillaKpi, Kpi, Pagina, PestanaContenido, Pestanas, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import type { ISuplementario } from "../models/suplementarios.interface";

const HORAS = [
  { k: "hed", t: "HED", d: "Hora extra diurna" },
  { k: "hen", t: "HEN", d: "Hora extra nocturna" },
  { k: "rn", t: "RN", d: "Recargo nocturno" },
  { k: "hefd", t: "HEFD", d: "Hora extra festiva diurna" },
  { k: "hefn", t: "HEFN", d: "Hora extra festiva nocturna" },
  { k: "rdf", t: "RDF", d: "Recargo dominical / festivo" },
] as const;
type Clave = (typeof HORAS)[number]["k"];
type FilaArea = { area: string; personas: number; valor: number } & Record<Clave, number>;

/** Horas suplementarias del periodo por funcionario, por área y por concepto. */
export function SuplementariosManager({ initialData }: { initialData: ISuplementario[] }) {
  const total = (k: Clave, xs = initialData) => xs.reduce((s, x) => s + x[k], 0);
  const valor = initialData.reduce((s, x) => s + x.valor, 0);
  const extras = total("hed") + total("hen") + total("hefd") + total("hefn");
  const areas: FilaArea[] = React.useMemo(
    () =>
      [...new Set(initialData.map((x) => x.area))].map((area) => {
        const xs = initialData.filter((x) => x.area === area);
        return { area, personas: xs.length, valor: xs.reduce((s, x) => s + x.valor, 0), ...(Object.fromEntries(HORAS.map((h) => [h.k, xs.reduce((s, x) => s + x[h.k], 0)])) as Record<Clave, number>) };
      }),
    [initialData],
  );
  const colHoras = <T,>(get: (f: T, k: Clave) => number): Columna<T>[] => HORAS.map((h) => ({ id: h.k, titulo: <abbr title={h.d}>{h.t}</abbr>, valor: (f: T) => get(f, h.k), celda: (f: T) => get(f, h.k) || <span className='text-muted-foreground'>—</span>, alinear: "der" as const }));
  const colEmp: Columna<ISuplementario>[] = [
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "n", titulo: "Nombre", valor: (x) => x.nombre, celda: (x) => <div className='min-w-0'><p className='truncate font-medium text-foreground'>{x.nombre}</p><p className='truncate text-xs text-muted-foreground'>{x.cargo}</p></div> },
    ...colHoras<ISuplementario>((f, k) => f[k]),
    { id: "v", titulo: "Valor", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" },
  ];
  const colArea: Columna<FilaArea>[] = [
    { id: "a", titulo: "Área", valor: (x) => x.area, celda: (x) => <span className='font-medium text-foreground'>{x.area}</span> },
    { id: "p", titulo: "Funcionarios", valor: (x) => x.personas, alinear: "der" },
    ...colHoras<FilaArea>((f, k) => f[k]),
    { id: "v", titulo: "Valor", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" },
  ];
  const piePor = (span: number) => (
    <tr>
      <CeldaPie colSpan={span}>Total</CeldaPie>
      {HORAS.map((h) => (
        <CeldaPie key={h.k} alinear='der'>{num(total(h.k))}</CeldaPie>
      ))}
      <CeldaPie alinear='der'>{cop(valor)}</CeldaPie>
    </tr>
  );

  return (
    <Pagina eyebrow='Informes' titulo='Horas suplementarias' descripcion='Horas extras y recargos liquidados en diciembre de 2026 (quincena 2).' demo>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Funcionarios con suplementarios' valor={num(initialData.length)} />
        <Kpi etiqueta='Horas extras' valor={num(extras)} />
        <Kpi etiqueta='Horas de recargo' valor={num(total("rn") + total("rdf"))} />
        <Kpi etiqueta='Valor del periodo' valor={cop(valor)} tono='advertencia' />
      </GrillaKpi>
      <Pestanas defecto='empleado' items={[{ valor: "empleado", texto: "Por funcionario" }, { valor: "area", texto: "Por área" }, { valor: "concepto", texto: "Por concepto" }]}>
        <PestanaContenido valor='empleado'>
          <Tarjeta>
            <Tabla columnas={colEmp} filas={initialData} clave={(x) => x.empleadoId} agrupar={(x) => x.area} buscar='Buscar funcionario' exportar='suplementarios' densa porPagina={100} pie={piePor(2)} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='area'>
          <Tarjeta>
            <Tabla columnas={colArea} filas={areas} clave={(x) => x.area} exportar='suplementarios-area' pie={piePor(2)} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='concepto'>
          <Tarjeta titulo='Horas por concepto'>
            <BarrasH items={HORAS.map((h) => ({ texto: h.d, valor: total(h.k) }))} formato={(v) => `${num(v)} h`} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
