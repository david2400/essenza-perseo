"use client";

import * as React from "react";
import { HiOutlineArrowRight } from "react-icons/hi2";
import { Aviso, Boton, CeldaPie, Confirmar, Datos, Pagina, Pasos, Persona, Pill, Tabla, Tarjeta, cop, fecha, num } from "@/components/perseo";
import type { IContrato } from "@/server/domains/gestion-humana/contratos/types";
import { avanzarLiquidacionServerAction, detalleLiquidacionServerAction, indemnizacionLiquidacionServerAction, regenerarLiquidacionServerAction } from "@/app/[locale]/(protected)/nomina/liquidacion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IIndemnizacionForm, ILiquidacion } from "../models/liquidacion.interface";
import { IndemnizacionLiquidacion } from "./indemnizacion-liquidacion";

const PASOS_DEMO = ["Simular", "Generar", "Asentar"];
const PASOS = ["Retiro registrado", "Generar", "Indemnización", "Asentar"];
const PASO = { Simulada: 0, Generada: 1, Asentada: 2 } as const;

const pasoReal = (l: ILiquidacion) => (l.estado === "Asentada" ? 4 : l.estado === "Simulada" ? 1 : l.indemnizacion ? 3 : 2);

/** Liquidación definitiva de contratos retirados: simular → generar → asentar. */
export function LiquidacionManager({ demo = true, pendientes, inicial }: { demo?: boolean; pendientes: IContrato[]; inicial: ILiquidacion | null }) {
  const [liq, setLiq] = React.useState(inicial);
  const [confirmar, setConfirmar] = React.useState(false);
  const [cargando, setCargando] = React.useState(false);

  const abrir = async (c: IContrato) => {
    setCargando(true);
    const r = await ejecutarAccion(() => detalleLiquidacionServerAction(c.id));
    setCargando(false);
    if (r) setLiq(r);
  };
  const avanzar = async () => {
    if (!liq) return;
    setCargando(true);
    const r = await ejecutarAccion(() => avanzarLiquidacionServerAction(liq.contratoId), liq.estado === "Simulada" ? "Liquidación generada." : "Liquidación asentada.");
    setCargando(false);
    if (r) setLiq(r);
  };
  const regenerar = async () => {
    if (!liq) return;
    setCargando(true);
    const r = await ejecutarAccion(() => regenerarLiquidacionServerAction(liq.contratoId), "Liquidación generada de nuevo.");
    setCargando(false);
    if (r) setLiq(r);
  };
  const decidir = async (f: IIndemnizacionForm) => {
    if (!liq) return;
    setCargando(true);
    let r = await ejecutarAccion(() => indemnizacionLiquidacionServerAction(liq.contratoId, f), f.incluye ? "Indemnización registrada." : "Liquidación sin indemnización.");
    if (r) {
      setLiq(r);
      // La novedad entra a la liquidación al volver a generarla; si falla, la pantalla ofrece reintentar.
      if (f.incluye) r = await ejecutarAccion(() => regenerarLiquidacionServerAction(liq.contratoId), "Liquidación generada con la indemnización.");
      if (r) setLiq(r);
    }
    setCargando(false);
  };
  const faltaDecidir = !demo && liq?.estado === "Generada" && !liq.indemnizacion;
  const faltaRegenerar = !demo && liq?.estado === "Generada" && liq.indemnizacion === "S" && !liq.indemnizacionIncluida;

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Liquidación definitiva' descripcion='Liquidación de prestaciones e indemnización de los contratos retirados o en proceso de retiro.' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-[22rem_1fr]'>
        <Tarjeta titulo='Contratos por liquidar' sinPadding className='xl:self-start'>
          <ul className='scrollbar-thin max-h-[40rem] divide-y divide-border overflow-y-auto'>
            {pendientes.map((c) => (
              <li key={c.id}>
                <button type='button' onClick={() => abrir(c)} className={`focus-ring flex w-full items-center gap-3 px-4 py-3 text-left ${liq?.contratoId === c.id ? "bg-accent" : "hover:bg-muted"}`}>
                  <span className='min-w-0 flex-1'>
                    <Persona nombre={c.empleado} detalle={`Retiro ${fecha(c.fechaRetiro)} · ${c.motivoRetiro ?? "En proceso"}`} />
                  </span>
                  <Pill tono={c.estado === "X" ? "advertencia" : "neutro"}>{c.estado === "X" ? "En retiro" : "Retirado"}</Pill>
                </button>
              </li>
            ))}
            {pendientes.length === 0 ? <li className='px-4 py-8 text-center text-sm text-muted-foreground'>No hay contratos por liquidar.</li> : null}
          </ul>
        </Tarjeta>
        {liq ? (
          <div className='flex min-w-0 flex-col gap-4'>
            <Tarjeta
              titulo={liq.nombre}
              descripcion={`CC ${Number(liq.cedula).toLocaleString("es-CO")} · ${liq.cargo}`}
              acciones={
                liq.estado !== "Asentada" ? (
                  <div className='flex flex-wrap gap-2'>
                    {!demo && liq.estado === "Generada" ? (
                      <Boton disabled={cargando} onClick={regenerar}>
                        Volver a generar
                      </Boton>
                    ) : null}
                    <Boton variante='primario' icono={HiOutlineArrowRight} disabled={cargando || faltaDecidir || faltaRegenerar} onClick={() => (liq.estado === "Generada" ? setConfirmar(true) : avanzar())}>
                      {liq.estado === "Simulada" ? "Generar liquidación" : "Asentar liquidación"}
                    </Boton>
                  </div>
                ) : (
                  <Pill tono='exito'>Asentada</Pill>
                )
              }>
              <div className='flex flex-col gap-5'>
                <Pasos pasos={demo ? PASOS_DEMO : PASOS} actual={demo ? (liq.estado === "Asentada" ? 3 : PASO[liq.estado]) : pasoReal(liq)} />
                <Datos
                  columnas={4}
                  items={[
                    { etiqueta: "Tipo de contrato", valor: liq.tipoContrato },
                    { etiqueta: "Fecha de ingreso", valor: fecha(liq.fechaIngreso) },
                    { etiqueta: "Fecha de retiro", valor: fecha(liq.fechaRetiro) },
                    { etiqueta: "Motivo de retiro", valor: liq.motivoRetiro },
                    { etiqueta: "Días laborados", valor: num(liq.diasLaborados) },
                    { etiqueta: "Salario", valor: cop(liq.salario) },
                    ...(!demo && liq.indemnizacion ? [{ etiqueta: "Indemnización", valor: liq.indemnizacion === "N" ? "Sin indemnización" : cop(liq.valorIndemnizacion) }] : []),
                  ]}
                />
              </div>
            </Tarjeta>
            {!demo && liq.estado === "Simulada" ? (
              <Aviso tono='info'>Aún no se ha generado. Al generarla, Perseo calcula los valores y aparecen aquí para revisarlos antes de asentar.</Aviso>
            ) : null}
            {!demo && liq.estado !== "Simulada" && liq.secciones.length + liq.deducciones.length === 0 ? (
              <Aviso tono='advertencia'>No hay valores registrados para esta liquidación en el mes de retiro.</Aviso>
            ) : null}
            {faltaDecidir ? <IndemnizacionLiquidacion key={liq.contratoId} liq={liq} cargando={cargando} alDecidir={decidir} /> : null}
            {faltaRegenerar ? (
              <Aviso tono='advertencia' titulo='La indemnización aún no está en los valores'>
                Use «Volver a generar» para que entre a la liquidación antes de asentar.
              </Aviso>
            ) : null}
            {liq.secciones.map((s) => (
              <Tarjeta key={s.titulo} titulo={s.titulo} descripcion={`Subtotal ${cop(s.items.reduce((t, i) => t + i.valor, 0))}`}>
                <Tabla
                  densa
                  filas={s.items}
                  clave={(i) => i.id ?? i.concepto}
                  columnas={[
                    { id: "c", titulo: "Concepto", valor: (i) => i.concepto },
                    { id: "d", titulo: demo ? "Días" : "Cantidad", valor: (i) => i.dias, celda: (i) => num(i.dias), alinear: "der" },
                    { id: "b", titulo: "Base", valor: (i) => i.base, celda: (i) => cop(i.base), alinear: "der" },
                    { id: "v", titulo: "Valor", valor: (i) => i.valor, celda: (i) => cop(i.valor), alinear: "der" },
                  ]}
                />
              </Tarjeta>
            ))}
            {demo || liq.secciones.length + liq.deducciones.length > 0 ? (
              <Tarjeta titulo='Deducciones'>
                <Tabla
                  densa
                  filas={liq.deducciones}
                  clave={(i) => i.id ?? i.concepto}
                  columnas={[
                    { id: "c", titulo: "Concepto", valor: (i) => i.concepto },
                    { id: "b", titulo: "Base", valor: (i) => i.base, celda: (i) => cop(i.base), alinear: "der" },
                    { id: "v", titulo: "Valor", valor: (i) => i.valor, celda: (i) => cop(i.valor), alinear: "der" },
                  ]}
                  pie={
                    <tr>
                      <CeldaPie colSpan={2}>Neto a pagar</CeldaPie>
                      <CeldaPie alinear='der'>{cop(liq.total)}</CeldaPie>
                    </tr>
                  }
                />
              </Tarjeta>
            ) : null}
          </div>
        ) : (
          <Tarjeta>
            <Aviso tono='info'>Seleccione un contrato para ver su liquidación.</Aviso>
          </Tarjeta>
        )}
      </div>
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Asentar liquidación'
        mensaje='Al asentar, la liquidación queda en firme y se registra en la nómina. Esta acción no se puede deshacer.'
        textoAccion='Asentar'
        alConfirmar={avanzar}
      />
    </Pagina>
  );
}
