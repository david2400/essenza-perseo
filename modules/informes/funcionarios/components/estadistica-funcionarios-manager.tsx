"use client";

import { Barras, BarrasH, CeldaPie, Dona, GrillaKpi, Kpi, MESES, Pagina, SERIES, Tabla, Tarjeta, cop, num, pct, type Columna } from "@/components/perseo";
import type { IEstadisticaFuncionarios } from "../models/funcionarios.interface";

type FilaUnidad = IEstadisticaFuncionarios["porUnidad"][number];

/** Estadística de funcionarios (formato 005A): planta por sexo, edad, contrato, área, salario y evolución mensual. */
export function EstadisticaFuncionariosManager({ datos }: { datos: IEstadisticaFuncionarios }) {
  const mujeres = datos.porSexo.find((x) => x.texto === "Mujeres")?.valor ?? 0;
  const ingresos = datos.mensual.reduce((s, m) => s + m.ingresos, 0);
  const retiros = datos.mensual.reduce((s, m) => s + m.retiros, 0);
  const columnas: Columna<FilaUnidad>[] = [
    { id: "u", titulo: "Unidad", valor: (u) => u.unidad, celda: (u) => <span className='font-medium text-foreground'>{u.unidad}</span> },
    { id: "m", titulo: "Mujeres", valor: (u) => u.mujeres, alinear: "der" },
    { id: "h", titulo: "Hombres", valor: (u) => u.hombres, alinear: "der" },
    { id: "t", titulo: "Total", valor: (u) => u.mujeres + u.hombres, celda: (u) => <span className='font-medium'>{u.mujeres + u.hombres}</span>, alinear: "der" },
    { id: "p", titulo: "% planta", valor: (u) => (u.mujeres + u.hombres) / datos.total, celda: (u) => pct(((u.mujeres + u.hombres) / datos.total) * 100, 1), alinear: "der" },
    { id: "n", titulo: "Nómina mensual", valor: (u) => u.nomina, celda: (u) => cop(u.nomina), alinear: "der" },
  ];
  return (
    <Pagina eyebrow='Informes' titulo='Estadística de funcionarios (005A)' descripcion='Composición de la planta de personal activa a diciembre de 2026.' demo>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Funcionarios activos' valor={num(datos.total)} />
        <Kpi etiqueta='Mujeres' valor={`${num(mujeres)} · ${pct((mujeres / datos.total) * 100, 0)}`} />
        <Kpi etiqueta='Ingresos en el año' valor={num(ingresos)} tono='exito' />
        <Kpi etiqueta='Retiros en el año' valor={num(retiros)} tono='advertencia' />
      </GrillaKpi>
      <div className='grid gap-5 lg:grid-cols-3'>
        <Tarjeta titulo='Por sexo'>
          <Dona titulo='Funcionarios por sexo' items={datos.porSexo} centro={num(datos.total)} subtitulo='funcionarios' />
        </Tarjeta>
        <Tarjeta titulo='Por tipo de contrato'>
          <Dona titulo='Funcionarios por tipo de contrato' items={datos.porTipoContrato} />
        </Tarjeta>
        <Tarjeta titulo='Por rango salarial'>
          <BarrasH items={datos.porRangoSalarial} formato={num} />
        </Tarjeta>
      </div>
      <div className='grid gap-5 lg:grid-cols-2'>
        <Tarjeta titulo='Por rango de edad'>
          <Barras titulo='Funcionarios por rango de edad' etiquetas={datos.porEdad.map((x) => x.texto)} series={[{ nombre: "Funcionarios", valores: datos.porEdad.map((x) => x.valor) }]} formato={num} />
        </Tarjeta>
        <Tarjeta titulo='Por área'>
          <BarrasH items={datos.porArea} formato={num} color={SERIES[1]} />
        </Tarjeta>
      </div>
      <Tarjeta titulo='Evolución mensual de la planta'>
        <Barras
          titulo='Ingresos y retiros por mes'
          etiquetas={MESES.map((m) => m.slice(0, 3))}
          series={[
            { nombre: "Ingresos", valores: datos.mensual.map((m) => m.ingresos), color: SERIES[2] },
            { nombre: "Retiros", valores: datos.mensual.map((m) => m.retiros), color: SERIES[4] },
          ]}
          formato={num}
          alto={160}
        />
      </Tarjeta>
      <Tarjeta titulo='Por unidad de servicio'>
        <Tabla
          columnas={columnas}
          filas={datos.porUnidad}
          clave={(u) => u.unidad}
          exportar='estadistica-005a'
          pie={
            <tr>
              <CeldaPie>Total</CeldaPie>
              <CeldaPie alinear='der'>{datos.porUnidad.reduce((s, u) => s + u.mujeres, 0)}</CeldaPie>
              <CeldaPie alinear='der'>{datos.porUnidad.reduce((s, u) => s + u.hombres, 0)}</CeldaPie>
              <CeldaPie alinear='der'>{datos.total}</CeldaPie>
              <CeldaPie alinear='der'>100 %</CeldaPie>
              <CeldaPie alinear='der'>{cop(datos.porUnidad.reduce((s, u) => s + u.nomina, 0))}</CeldaPie>
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
