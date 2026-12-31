"use client";

import * as React from "react";
import { HiOutlineArrowPath } from "react-icons/hi2";
import { BarrasH, Boton, Campo, CeldaPie, Entrada, GrillaKpi, Kpi, MESES, Pagina, PanelLateral, Pill, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import { horasEjecucionServerAction } from "@/app/[locale]/(protected)/informes/horas-ejecucion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFiltroHorasEjecucion, IGrupoHorasEjecucion, IReporteHorasEjecucion } from "@/server/domains/informes/horas-ejecucion/types";

const AGRUPAR = [
  { valor: "area", texto: "Área" },
  { valor: "servicio", texto: "Servicio" },
  { valor: "jefe", texto: "Jefe" },
];
const MEDIDA = [
  { valor: "valor", texto: "Valor" },
  { valor: "horas", texto: "Horas" },
];
const pctTexto = (p: number | null) => (p === null ? "—" : `${p > 0 ? "+" : ""}${p.toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`);
const pctTono = (p: number | null) => (p === null ? "neutro" : p > 0 ? "peligro" : p < -10 ? "advertencia" : "exito");
const pct = (e: number, p: number) => (p ? Math.min(100, Math.round(((e * 100) / p - 100) * 10) / 10) : null);

/**
 * Programación contra ejecución de horas de la unidad Salud (ReporteHoras del PHP). Ejecutado sale del consolidado
 * mensual de turnos y programado del presupuesto; el porcentaje es la variación de la ejecución, con tope de 100.
 */
export function HorasEjecucionManager({ demo = true, filtroInicial, inicial }: { demo?: boolean; filtroInicial: IFiltroHorasEjecucion; inicial: IReporteHorasEjecucion }) {
  const [filtro, setFiltro] = React.useState(filtroInicial);
  const [datos, setDatos] = React.useState(inicial);
  const [medida, setMedida] = React.useState(filtroInicial.medida);
  const [ocupado, setOcupado] = React.useState(false);
  const [detalle, setDetalle] = React.useState<IGrupoHorasEjecucion | null>(null);
  const fmt = (v: number) => (medida === "valor" ? cop(v) : num(v));

  const consultar = async () => {
    setOcupado(true);
    const f = filtro;
    const r = await ejecutarAccion(() => horasEjecucionServerAction(f));
    setOcupado(false);
    if (r) {
      setDatos(r);
      setMedida(f.medida);
    }
  };

  const ejecutado = datos.grupos.reduce((s, g) => s + g.ejecutado, 0);
  const programado = datos.grupos.reduce((s, g) => s + g.programado, 0);
  const columnas: Columna<IGrupoHorasEjecucion>[] = [
    { id: "g", titulo: "Grupo", valor: (g) => g.grupo, fija: true },
    { id: "n", titulo: "Nombre", valor: (g) => g.nombre },
    { id: "p", titulo: "Programado", valor: (g) => g.programado, celda: (g) => fmt(g.programado), alinear: "der" },
    { id: "e", titulo: "Ejecutado", valor: (g) => g.ejecutado, celda: (g) => fmt(g.ejecutado), alinear: "der" },
    { id: "d", titulo: "Diferencia", valor: (g) => g.ejecutado - g.programado, celda: (g) => fmt(g.ejecutado - g.programado), alinear: "der" },
    { id: "v", titulo: "Variación", valor: (g) => g.porcentaje ?? "", celda: (g) => <Pill tono={pctTono(g.porcentaje)}>{pctTexto(g.porcentaje)}</Pill>, alinear: "der" },
  ];

  return (
    <Pagina eyebrow='Informes' titulo='Programación vs. ejecución de horas' descripcion='Unidad Salud: horas o valor programado en el presupuesto contra lo ejecutado en el mes.' demo={demo}>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Año'>
            <Entrada type='number' className='w-24' min={2000} max={2100} value={filtro.anio} onChange={(e) => setFiltro({ ...filtro, anio: Number(e.target.value) })} />
          </Campo>
          <Campo etiqueta='Mes'>
            <Selector className='w-36' value={String(filtro.mes)} onChange={(e) => setFiltro({ ...filtro, mes: Number(e.target.value) })} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </Campo>
          <Campo etiqueta='Agrupar por'>
            <Selector className='w-36' value={filtro.agrupar} onChange={(e) => setFiltro({ ...filtro, agrupar: e.target.value as IFiltroHorasEjecucion["agrupar"] })} opciones={AGRUPAR} />
          </Campo>
          <Campo etiqueta='Medida'>
            <Selector className='w-28' value={filtro.medida} onChange={(e) => setFiltro({ ...filtro, medida: e.target.value as IFiltroHorasEjecucion["medida"] })} opciones={MEDIDA} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineArrowPath} disabled={ocupado} onClick={consultar}>
            {ocupado ? "Consultando…" : "Consultar"}
          </Boton>
        </div>
      </Tarjeta>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Programado' valor={fmt(programado)} />
        <Kpi etiqueta='Ejecutado' valor={fmt(ejecutado)} />
        <Kpi etiqueta='Variación' valor={pctTexto(pct(ejecutado, programado))} tono={ejecutado > programado ? "peligro" : "exito"} />
      </GrillaKpi>
      <div className='grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        <Tarjeta sinPadding titulo={datos.titulo || "Programación vs. ejecución"} descripcion='Seleccione un grupo para ver el detalle por concepto.'>
          <Tabla
            columnas={columnas}
            filas={datos.grupos}
            clave={(g) => g.grupo}
            buscar='Buscar grupo'
            exportar={`programacion-ejecucion-${filtro.anio}-${filtro.mes}`}
            alSeleccionar={setDetalle}
            porPagina={25}
            vacio='No hay programación ni ejecución para el mes.'
            pie={
              datos.grupos.length ? (
                <tr>
                  <CeldaPie colSpan={2}>Total</CeldaPie>
                  <CeldaPie alinear='der'>{fmt(programado)}</CeldaPie>
                  <CeldaPie alinear='der'>{fmt(ejecutado)}</CeldaPie>
                  <CeldaPie alinear='der'>{fmt(ejecutado - programado)}</CeldaPie>
                  <CeldaPie alinear='der'>{pctTexto(pct(ejecutado, programado))}</CeldaPie>
                </tr>
              ) : undefined
            }
          />
        </Tarjeta>
        <Tarjeta titulo={`Ejecutado por grupo (${datos.ejeY || (medida === "valor" ? "Valor" : "Cantidad")})`}>
          <BarrasH items={[...datos.grupos].sort((a, b) => b.ejecutado - a.ejecutado).slice(0, 12).map((g) => ({ texto: g.nombre || g.grupo, valor: g.ejecutado }))} />
        </Tarjeta>
      </div>

      <PanelLateral abierto={!!detalle} alCambiar={(v) => !v && setDetalle(null)} ancho='lg' titulo={detalle ? detalle.nombre || detalle.grupo : ""} descripcion={detalle ? `${MESES[filtro.mes - 1]} ${filtro.anio} · variación ${pctTexto(detalle.porcentaje)}` : ""}>
        {detalle ? (
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b border-border text-left text-xs text-muted-foreground'>
                <th className='px-2 py-2 font-medium'>Concepto</th>
                <th className='px-2 py-2 text-right font-medium'>Programado</th>
                <th className='px-2 py-2 text-right font-medium'>Ejecutado</th>
                <th className='px-2 py-2 text-right font-medium'>Variación</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {detalle.conceptos.map((c) => (
                <tr key={c.concepto}>
                  <td className='px-2 py-2'>{c.concepto}</td>
                  <td className='px-2 py-2 text-right tabular-nums'>{fmt(c.programado)}</td>
                  <td className='px-2 py-2 text-right tabular-nums'>{fmt(c.ejecutado)}</td>
                  <td className='px-2 py-2 text-right tabular-nums'>{pctTexto(pct(c.ejecutado, c.programado))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </PanelLateral>
    </Pagina>
  );
}
