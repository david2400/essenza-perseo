"use client";

import { Barras, BarrasH, CeldaPie, Dona, Estado, GrillaKpi, Kpi, Linea, MESES, Pagina, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import type { IIncapacidad, IInformeIncapacidades } from "../models/incapacidades.interface";

/** Indicadores de ausentismo por incapacidades: días y valor por mes, tipo, diagnóstico y entidad. */
export function InformeIncapacidadesManager({ datos, incapacidades }: { datos: IInformeIncapacidades; incapacidades: IIncapacidad[] }) {
  const dias = datos.diasPorMes.reduce((s, v) => s + v, 0);
  const valor = datos.valorPorMes.reduce((s, v) => s + v, 0);
  const saldo = incapacidades.reduce((s, x) => s + x.saldo, 0);
  const columnas: Columna<IIncapacidad>[] = [
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "n", titulo: "Nombre", valor: (x) => x.nombre, celda: (x) => <span className='font-medium text-foreground'>{x.nombre}</span> },
    { id: "t", titulo: "Tipo", valor: (x) => x.tipo },
    { id: "f", titulo: "Desde – hasta", valor: (x) => x.fechaInicial, celda: (x) => `${fecha(x.fechaInicial)} – ${fecha(x.fechaFinal)}` },
    { id: "d", titulo: "Días", valor: (x) => x.dias, alinear: "der" },
    { id: "dg", titulo: "Diagnóstico", valor: (x) => x.diagnostico, celda: (x) => <span className='line-clamp-1'>{x.diagnostico}</span> },
    { id: "en", titulo: "Entidad", valor: (x) => x.entidad },
    { id: "v", titulo: "Valor", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (x) => x.estado, celda: (x) => <Estado valor={x.estado} /> },
  ];
  return (
    <Pagina eyebrow='Informes' titulo='Informe de incapacidades' descripcion='Ausentismo por incapacidades y licencias durante 2026.' demo>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Días de incapacidad en el año' valor={num(dias)} />
        <Kpi etiqueta='Valor reconocido' valor={cop(valor)} />
        <Kpi etiqueta='Incapacidades del periodo' valor={num(incapacidades.length)} />
        <Kpi etiqueta='Saldo por recobrar' valor={cop(saldo)} tono='advertencia' />
      </GrillaKpi>
      <div className='grid gap-5 lg:grid-cols-2'>
        <Tarjeta titulo='Días de incapacidad por mes'>
          <Linea titulo='Días de incapacidad por mes' etiquetas={MESES.map((m) => m.slice(0, 3))} valores={datos.diasPorMes} formato={num} />
        </Tarjeta>
        <Tarjeta titulo='Valor por mes'>
          <Barras titulo='Valor de incapacidades por mes' etiquetas={MESES.map((m) => m.slice(0, 3))} series={[{ nombre: "Valor", valores: datos.valorPorMes }]} />
        </Tarjeta>
      </div>
      <div className='grid gap-5 lg:grid-cols-3'>
        <Tarjeta titulo='Por tipo'>
          <Dona titulo='Incapacidades por tipo' items={datos.porTipo} centro={num(datos.porTipo.reduce((s, x) => s + x.valor, 0))} subtitulo='casos' />
        </Tarjeta>
        <Tarjeta titulo='Diagnósticos más frecuentes'>
          <BarrasH items={datos.porDiagnostico} formato={num} />
        </Tarjeta>
        <Tarjeta titulo='Por entidad'>
          <BarrasH items={datos.porEntidad} formato={num} />
        </Tarjeta>
      </div>
      <Tarjeta titulo='Incapacidades del periodo'>
        <Tabla
          columnas={columnas}
          filas={incapacidades}
          clave={(x) => x.id}
          buscar='Buscar funcionario o diagnóstico'
          exportar='informe-incapacidades'
          pie={
            <tr>
              <CeldaPie colSpan={4}>Total</CeldaPie>
              <CeldaPie alinear='der'>{num(incapacidades.reduce((s, x) => s + x.dias, 0))}</CeldaPie>
              <CeldaPie colSpan={2} />
              <CeldaPie alinear='der'>{cop(incapacidades.reduce((s, x) => s + x.valor, 0))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
