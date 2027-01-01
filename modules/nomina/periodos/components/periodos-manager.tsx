"use client";

import * as React from "react";
import { HiOutlineArrowRight, HiOutlineCalculator, HiOutlineNoSymbol } from "react-icons/hi2";
import { Boton, CeldaPie, Confirmar, Datos, GrillaKpi, Kpi, Pagina, PanelLateral, Pasos, Pill, Selector, Tabla, Tarjeta, cop, fecha, num, type Columna, type Tono } from "@/components/perseo";
import { anularPeriodoServerAction, avanzarPeriodoServerAction, vistaPreviaCalculoServerAction } from "@/app/[locale]/(protected)/nomina/periodos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ACCION_PERIODO, FLUJO_PERIODO, type EstadoPeriodo, type IPeriodo, type IResultadoCalculo } from "../models/periodo.interface";

export const TONO_PERIODO: Record<EstadoPeriodo, Tono> = {
  Abierto: "info",
  Precalculado: "info",
  Calculado: "advertencia",
  Validado: "primario",
  Aprobado: "primario",
  Pagado: "exito",
  Cerrado: "neutro",
  Anulado: "peligro",
};

/** Periodos de nómina y su máquina de estados (Abierto → Cerrado). */
export function PeriodosManager({ demo = true, initialData, nombres = {} }: { demo?: boolean; initialData: IPeriodo[]; nombres?: Record<number, string> }) {
  const [previa, setPrevia] = React.useState<IResultadoCalculo[] | null>(null);
  const [detalle, setDetalle] = React.useState<IResultadoCalculo | null>(null);
  const [calculando, setCalculando] = React.useState(false);
  const [avanzando, setAvanzando] = React.useState(false);
  const [filas, setFilas] = React.useState(initialData);
  const [selId, setSelId] = React.useState<number | null>(initialData[0]?.id ?? null);
  const [estado, setEstado] = React.useState("");
  const [anular, setAnular] = React.useState(false);
  const sel = filas.find((p) => p.id === selId) ?? null;
  const actualizar = (p: IPeriodo) => setFilas((fs) => fs.map((x) => (x.id === p.id ? p : x)));

  const avanzar = async () => {
    if (!sel || avanzando) return;
    setAvanzando(true);
    const r = await ejecutarAccion(() => avanzarPeriodoServerAction(sel.id), `Periodo ${sel.nombre}: ${ACCION_PERIODO[sel.estado]?.toLowerCase()} realizado.`);
    setAvanzando(false);
    if (r) actualizar(r);
  };

  const columnas: Columna<IPeriodo>[] = [
    { id: "n", titulo: "Periodo", valor: (p) => p.nombre, celda: (p) => <span className='font-medium text-foreground'>{p.nombre}</span> },
    { id: "f", titulo: "Frecuencia", valor: (p) => p.frecuencia },
    { id: "i", titulo: "Inicio corte", valor: (p) => p.fechaInicio, celda: (p) => fecha(p.fechaInicio) },
    { id: "ff", titulo: "Fin corte", valor: (p) => p.fechaFin, celda: (p) => fecha(p.fechaFin) },
    { id: "e", titulo: "Empleados", valor: (p) => p.empleados, alinear: "der" },
    { id: "neto", titulo: "Neto", valor: (p) => p.neto, celda: (p) => cop(p.neto), alinear: "der" },
    { id: "est", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <Pill tono={TONO_PERIODO[p.estado]}>{p.estado}</Pill> },
  ];

  const actual = filas.find((p) => !["Cerrado", "Anulado"].includes(p.estado));
  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Periodos de nómina' descripcion='Estado de cada periodo y las acciones que lo llevan de abierto a cerrado.' demo={demo}>
      <GrillaKpi>
        <Kpi etiqueta='Periodo en curso' valor={actual?.nombre ?? "—"} detalle={actual?.estado} />
        <Kpi etiqueta='Empleados en el periodo' valor={num(actual?.empleados)} tono='info' />
        <Kpi etiqueta='Devengado' valor={cop(actual?.devengado)} tono='exito' />
        <Kpi etiqueta='Neto a pagar' valor={cop(actual?.neto)} tono='advertencia' />
      </GrillaKpi>
      {sel ? (
        <Tarjeta
          titulo={`Periodo ${sel.nombre}`}
          descripcion={`${fecha(sel.fechaInicio)} – ${fecha(sel.fechaFin)} · ${sel.frecuencia}`}
          acciones={
            <>
              {!["Aprobado", "Pagado", "Cerrado", "Anulado"].includes(sel.estado) ? (
                <Boton variante='peligro' icono={HiOutlineNoSymbol} onClick={() => setAnular(true)}>
                  Anular
                </Boton>
              ) : null}
              {!["Cerrado", "Anulado"].includes(sel.estado) ? (
                <Boton
                  icono={HiOutlineCalculator}
                  disabled={calculando}
                  onClick={async () => {
                    setCalculando(true);
                    const r = await ejecutarAccion(() => vistaPreviaCalculoServerAction(sel.id));
                    setCalculando(false);
                    if (r) setPrevia(r);
                  }}>
                  Vista previa del cálculo
                </Boton>
              ) : null}
              {ACCION_PERIODO[sel.estado] ? (
                <Boton variante='primario' icono={HiOutlineArrowRight} disabled={avanzando} aria-busy={avanzando} onClick={avanzar}>
                  {avanzando ? "Procesando…" : ACCION_PERIODO[sel.estado]}
                </Boton>
              ) : null}
            </>
          }>
          <div className='flex flex-col gap-5'>
            {sel.estado === "Anulado" ? <Pill tono='peligro'>Periodo anulado</Pill> : <Pasos pasos={FLUJO_PERIODO} actual={FLUJO_PERIODO.indexOf(sel.estado)} />}
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Empleados", valor: num(sel.empleados) },
                { etiqueta: "Devengado", valor: cop(sel.devengado) },
                { etiqueta: "Deducido", valor: cop(sel.deducido) },
                { etiqueta: "Neto", valor: cop(sel.neto) },
              ]}
            />
          </div>
        </Tarjeta>
      ) : null}
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas.filter((p) => !estado || p.estado === estado)}
          clave={(p) => p.id}
          seleccionada={selId}
          alSeleccionar={(p) => setSelId(p.id)}
          buscar='Buscar periodo'
          exportar='periodos-nomina'
          barra={<Selector aria-label='Estado' className='w-40' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={Object.keys(TONO_PERIODO)} vacio='Todos los estados' />}
        />
      </Tarjeta>
      <PanelLateral
        abierto={!!previa}
        alCambiar={(v) => {
          if (!v) {
            setPrevia(null);
            setDetalle(null);
          }
        }}
        titulo={detalle ? `Cálculo · ${nombres[detalle.empleadoId] ?? `empleado ${detalle.empleadoId}`}` : `Vista previa del cálculo · ${sel?.nombre ?? ""}`}
        descripcion='Cálculo en memoria: no guarda la liquidación ni cambia el estado del periodo.'
        ancho='xl'>
        {previa && !detalle ? (
          <Tabla
            densa
            buscar
            exportar='vista-previa-calculo'
            clave={(c) => c.contratoId}
            filas={previa}
            alSeleccionar={setDetalle}
            columnas={[
              { id: "e", titulo: "Empleado", valor: (c) => nombres[c.empleadoId] ?? c.empleadoId },
              { id: "d", titulo: "Devengado", valor: (c) => c.devengado, celda: (c) => cop(c.devengado), alinear: "der" },
              { id: "x", titulo: "Deducciones", valor: (c) => c.deducciones, celda: (c) => cop(c.deducciones), alinear: "der" },
              { id: "n", titulo: "Neto", valor: (c) => c.neto, celda: (c) => <span className='font-medium text-foreground'>{cop(c.neto)}</span>, alinear: "der" },
              { id: "a", titulo: "Aportes empresa", valor: (c) => c.aportesEmpresa, celda: (c) => cop(c.aportesEmpresa), alinear: "der" },
              { id: "p", titulo: "Provisiones", valor: (c) => c.provisiones, celda: (c) => cop(c.provisiones), alinear: "der" },
            ]}
            pie={
              <tr>
                <CeldaPie>{num(previa.length)} contrato(s)</CeldaPie>
                <CeldaPie alinear='der'>{cop(previa.reduce((s, c) => s + c.devengado, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(previa.reduce((s, c) => s + c.deducciones, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(previa.reduce((s, c) => s + c.neto, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(previa.reduce((s, c) => s + c.aportesEmpresa, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(previa.reduce((s, c) => s + c.provisiones, 0))}</CeldaPie>
              </tr>
            }
          />
        ) : null}
        {detalle ? (
          <div className='space-y-3'>
            <Boton tamano='sm' onClick={() => setDetalle(null)}>
              Volver al listado
            </Boton>
            <Tabla
              densa
              clave={(l) => `${l.conceptoId}-${l.fase}-${l.referencia}`}
              filas={detalle.lineas}
              columnas={[
                { id: "f", titulo: "Fase", valor: (l) => l.fase },
                { id: "c", titulo: "Concepto", valor: (l) => l.concepto },
                { id: "t", titulo: "Tipo", valor: (l) => l.tipo },
                { id: "q", titulo: "Cantidad", valor: (l) => l.cantidad ?? "", alinear: "der" },
                { id: "b", titulo: "Base", valor: (l) => l.base ?? "", celda: (l) => (l.base === null ? "—" : cop(l.base)), alinear: "der" },
                { id: "r", titulo: "Tasa", valor: (l) => l.tasa ?? "", alinear: "der" },
                { id: "v", titulo: "Valor", valor: (l) => l.valor, celda: (l) => cop(l.valor), alinear: "der" },
              ]}
            />
          </div>
        ) : null}
      </PanelLateral>
      <Confirmar
        abierto={anular}
        alCambiar={setAnular}
        titulo='Anular periodo'
        mensaje={`Se anulará el periodo ${sel?.nombre ?? ""}. Los cálculos del periodo dejarán de ser válidos.`}
        textoAccion='Anular'
        variante='peligro'
        alConfirmar={async () => {
          if (!sel) return;
          const r = await ejecutarAccion(() => anularPeriodoServerAction(sel.id), "Periodo anulado.");
          if (r) actualizar(r);
        }}
      />
    </Pagina>
  );
}
