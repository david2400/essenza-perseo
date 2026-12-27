"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Aviso, BarrasH, CeldaPie, Entrada, GrillaKpi, Kpi, MESES, Pagina, PestanaContenido, Pestanas, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import type { ILineaSuplementario, ISuplementarioEmpleado, ISuplementarios } from "../models/suplementarios.interface";

/** Clasificaciones de pro_horas en el orden de la pantalla; "" son las horas ordinarias. */
const NOMBRES: Record<string, string> = {
  "": "Horas ordinarias",
  HED: "Hora extra diurna",
  HEN: "Hora extra nocturna",
  HN: "Recargo nocturno",
  FE: "Festivo o dominical diurno",
  HFN: "Festivo nocturno",
  HEFD: "Hora extra festiva diurna",
  HEFN: "Hora extra festiva nocturna",
};
const ORDEN = ["HED", "HEN", "HN", "FE", "HFN", "HEFD", "HEFN", ""];
const EXTRAS = new Set(["HED", "HEN", "HEFD", "HEFN"]);
const corto = (c: string) => (c === "" ? "ORD" : c);
const h = (v: number) => num(Math.round(v * 100) / 100);
type FilaArea = { area: string; personas: number; horas: Record<string, number>; valor: number };

/** Horas extras y recargos del mes (Suplementarios del PHP): consolidado mensual de la programación de turnos. */
export function SuplementariosManager({ demo = true, datos }: { demo?: boolean; datos: ISuplementarios }) {
  const router = useRouter();
  const pathname = usePathname();
  const ir = (anio: number, mes: number) => router.push(`${pathname}?anio=${anio}&mes=${mes}`);

  const clases = React.useMemo(() => {
    const s = new Set([...datos.clasificaciones, ...datos.empleados.flatMap((e) => Object.keys(e.horas))]);
    return [...ORDEN.filter((c) => s.has(c)), ...[...s].filter((c) => !ORDEN.includes(c)).sort()];
  }, [datos]);
  const suma = (k: string, xs: ISuplementarioEmpleado[] = datos.empleados) => xs.reduce((s, x) => s + (x.horas[k] ?? 0), 0);
  const valor = datos.empleados.reduce((s, x) => s + x.totalValor, 0);
  const extras = clases.filter((c) => EXTRAS.has(c)).reduce((s, c) => s + suma(c), 0);
  const recargos = clases.filter((c) => c !== "" && !EXTRAS.has(c)).reduce((s, c) => s + suma(c), 0);

  const areas: FilaArea[] = React.useMemo(() => {
    const m = new Map<string, FilaArea>();
    for (const e of datos.empleados) {
      const a = m.get(e.area) ?? { area: e.area, personas: 0, horas: {}, valor: 0 };
      a.personas++;
      a.valor += e.totalValor;
      for (const [k, v] of Object.entries(e.horas)) a.horas[k] = (a.horas[k] ?? 0) + v;
      m.set(e.area, a);
    }
    return [...m.values()];
  }, [datos.empleados]);

  const colHoras = <T extends { horas: Record<string, number> }>(): Columna<T>[] =>
    clases.map((c) => ({
      id: `h-${c || "ord"}`,
      titulo: <abbr title={NOMBRES[c] ?? c}>{corto(c)}</abbr>,
      valor: (f: T) => f.horas[c] ?? 0,
      celda: (f: T) => (f.horas[c] ? h(f.horas[c]!) : <span className='text-muted-foreground'>—</span>),
      alinear: "der" as const,
    }));
  const colEmp: Columna<ISuplementarioEmpleado>[] = [
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "n", titulo: "Nombre", valor: (x) => x.nombre, celda: (x) => <div className='min-w-0'><p className='truncate font-medium text-foreground'>{x.nombre}</p><p className='truncate text-xs text-muted-foreground'>{x.cargo}</p></div> },
    ...colHoras<ISuplementarioEmpleado>(),
    { id: "th", titulo: "Total horas", valor: (x) => x.totalHoras, celda: (x) => h(x.totalHoras), alinear: "der" },
    { id: "v", titulo: "Valor", valor: (x) => x.totalValor, celda: (x) => cop(x.totalValor), alinear: "der" },
  ];
  const colArea: Columna<FilaArea>[] = [
    { id: "a", titulo: "Área", valor: (x) => x.area || "Sin área", celda: (x) => <span className='font-medium text-foreground'>{x.area || "Sin área"}</span> },
    { id: "p", titulo: "Funcionarios", valor: (x) => x.personas, alinear: "der" },
    ...colHoras<FilaArea>(),
    { id: "v", titulo: "Valor", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" },
  ];
  // Columnas de las dos tablas del PHP: cédula, nombre, valor(es), clasificación, %, horas, centro, subcentro, área y PUC.
  const colLinea = (porHoras: boolean): Columna<ILineaSuplementario>[] => [
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "n", titulo: "Nombre", valor: (x) => x.nombre },
    ...(porHoras
      ? ([
          { id: "vh", titulo: "Valor por horas", valor: (x) => x.valorPorHoras ?? 0, celda: (x) => cop(x.valorPorHoras ?? 0), alinear: "der" },
          { id: "v", titulo: "Valor por salario", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" },
        ] satisfies Columna<ILineaSuplementario>[])
      : ([{ id: "v", titulo: "Valor", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" }] satisfies Columna<ILineaSuplementario>[])),
    { id: "k", titulo: "Clasificación", valor: (x) => corto(x.clasificacion), celda: (x) => <abbr title={NOMBRES[x.clasificacion] ?? x.clasificacion}>{corto(x.clasificacion)}</abbr> },
    { id: "p", titulo: "% aplica", valor: (x) => x.porcentaje, celda: (x) => num(x.porcentaje), alinear: "der" },
    { id: "h", titulo: "Horas", valor: (x) => x.horas, celda: (x) => h(x.horas), alinear: "der" },
    ...(porHoras
      ? ([
          { id: "s", titulo: "Salario aplica", valor: (x) => x.salario, celda: (x) => cop(x.salario), alinear: "der" },
          { id: "hr", titulo: "Hora aplica", valor: (x) => x.valorHora, celda: (x) => cop(x.valorHora), alinear: "der" },
        ] satisfies Columna<ILineaSuplementario>[])
      : []),
    { id: "cc", titulo: "Centro", valor: (x) => `${x.centro} ${x.centroNombre}`.trim() },
    { id: "sc", titulo: "Subcentro", valor: (x) => `${x.subcentro} ${x.subcentroNombre}`.trim() },
    { id: "a", titulo: "Área", valor: (x) => x.area },
    { id: "puc", titulo: "PUC", valor: (x) => x.puc },
  ];

  const pie = (
    <tr>
      <CeldaPie colSpan={2}>Total</CeldaPie>
      {clases.map((c) => (
        <CeldaPie key={c || "ord"} alinear='der'>
          {h(suma(c))}
        </CeldaPie>
      ))}
      <CeldaPie alinear='der'>{h(datos.empleados.reduce((s, x) => s + x.totalHoras, 0))}</CeldaPie>
      <CeldaPie alinear='der'>{cop(valor)}</CeldaPie>
    </tr>
  );
  const periodo = `${MESES[datos.mes - 1] ?? datos.mes} de ${datos.anio}`;

  return (
    <Pagina eyebrow='Informes' titulo='Horas suplementarias' descripcion={`Horas extras y recargos del consolidado de la programación de ${periodo}.`} demo={demo}>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span className='block'>Año</span>
            <Entrada type='number' className='w-24' min={2000} max={2100} defaultValue={datos.anio} onBlur={(e) => Number(e.target.value) !== datos.anio && ir(Number(e.target.value), datos.mes)} onKeyDown={(e) => e.key === "Enter" && ir(Number((e.target as HTMLInputElement).value), datos.mes)} />
          </label>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span className='block'>Mes</span>
            <Selector className='w-36' value={String(datos.mes)} onChange={(e) => ir(datos.anio, Number(e.target.value))} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </label>
        </div>
      </Tarjeta>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Funcionarios con suplementarios' valor={num(datos.empleados.length)} />
        <Kpi etiqueta='Horas extras' valor={h(extras)} />
        <Kpi etiqueta='Horas de recargo' valor={h(recargos)} />
        <Kpi etiqueta='Valor del periodo' valor={cop(valor)} tono='advertencia' />
      </GrillaKpi>
      {datos.empleados.length === 0 ? (
        <Aviso tono='info' titulo='Sin suplementarios'>
          No hay horas consolidadas para {periodo}.
        </Aviso>
      ) : null}
      <Pestanas
        defecto='empleado'
        items={[
          { valor: "empleado", texto: "Por funcionario" },
          { valor: "area", texto: "Por área" },
          { valor: "salario", texto: `Suplementarios salario (${num(datos.salario.length)})` },
          { valor: "horas", texto: `Suplementarios horas (${num(datos.porHoras.length)})` },
          { valor: "concepto", texto: "Por concepto" },
        ]}>
        <PestanaContenido valor='empleado'>
          <Tarjeta sinPadding>
            <Tabla columnas={colEmp} filas={datos.empleados} clave={(x) => x.empleadoId} agrupar={(x) => x.area || "Sin área"} buscar='Buscar funcionario' exportar='suplementarios' densa porPagina={100} pie={pie} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='area'>
          <Tarjeta sinPadding>
            <Tabla columnas={colArea} filas={areas} clave={(x) => x.area} exportar='suplementarios-area' densa />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='salario'>
          <Tarjeta sinPadding descripcion='Jornadas que no son por horas, sin horas ordinarias. Valor = salario / 230 × horas × % aplica.'>
            <Tabla columnas={colLinea(false)} filas={datos.salario} clave={(x) => x.fila} buscar='Buscar' exportar='suplementarios-salario' densa porPagina={100} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='horas'>
          <Tarjeta sinPadding descripcion='Jornadas por horas, con las horas ordinarias. Valor por horas = horas × hora aplica × % aplica (100 % si es 0).'>
            <Tabla columnas={colLinea(true)} filas={datos.porHoras} clave={(x) => x.fila} buscar='Buscar' exportar='suplementarios-horas' densa porPagina={100} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='concepto'>
          <Tarjeta titulo='Horas por clasificación'>
            <BarrasH items={clases.map((c) => ({ texto: `${corto(c)} · ${NOMBRES[c] ?? c}`, valor: suma(c) }))} formato={(v) => `${h(v)} h`} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
