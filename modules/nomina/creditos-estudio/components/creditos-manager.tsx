"use client";

import * as React from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import { Boton, CeldaPie, Campo, Datos, Entrada, Formulario, GrillaKpi, Kpi, Pagina, PanelLateral, Persona, Pill, Progreso, Selector, Tabla, Tarjeta, cop, fecha, pct, type Columna } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import { crearCreditoEstudioServerAction } from "@/app/[locale]/(protected)/nomina/creditos-estudio/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICreditoEstudio } from "../models/credito.interface";

/** Créditos de estudio de los funcionarios con su tabla de amortización. */
export function CreditosManager({ initialData, empleados }: { initialData: ICreditoEstudio[]; empleados: IEmpleado[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [selId, setSelId] = React.useState<number | null>(initialData[0]?.id ?? null);
  const [nuevo, setNuevo] = React.useState(false);
  const sel = filas.find((c) => c.id === selId) ?? null;

  const crear = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "");
    const r = await ejecutarAccion(
      () =>
        crearCreditoEstudioServerAction({
          empleadoId: Number(v("empleadoId")),
          programa: v("programa"),
          valor: Number(v("valor")),
          tasa: Number(v("tasa")),
          plazo: Number(v("plazo")),
          fechaInicio: v("fechaInicio"),
          frecuencia: v("frecuencia") as ICreditoEstudio["frecuencia"],
        }),
      "Crédito de estudio creado.",
    );
    if (r) {
      setFilas((fs) => [r, ...fs]);
      setSelId(r.id);
      setNuevo(false);
    }
  };

  const columnas: Columna<ICreditoEstudio>[] = [
    { id: "n", titulo: "Funcionario", valor: (c) => `${c.nombre} ${c.cedula}`, celda: (c) => <Persona nombre={c.nombre} detalle={c.programa} />, fija: true },
    { id: "v", titulo: "Valor", valor: (c) => c.valor, celda: (c) => cop(c.valor), alinear: "der" },
    { id: "p", titulo: "Plazo", valor: (c) => c.plazo, celda: (c) => `${c.plazo} cuotas`, alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (c) => c.saldo, celda: (c) => cop(c.saldo), alinear: "der" },
    { id: "a", titulo: "Avance", valor: (c) => 1 - c.saldo / c.valor, celda: (c) => <Progreso valor={(1 - c.saldo / c.valor) * 100} tono='exito' />, ancho: "10rem" },
    { id: "e", titulo: "Estado", valor: (c) => c.estado, celda: (c) => <Pill tono={c.estado === "Vigente" ? "info" : "exito"}>{c.estado}</Pill> },
  ];
  const vigentes = filas.filter((c) => c.estado === "Vigente");

  return (
    <Pagina
      eyebrow='Movimientos de nómina'
      titulo='Créditos de estudio'
      descripcion='Créditos otorgados a funcionarios para estudios, descontados por nómina según su plan de pagos.'
      demo
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setNuevo(true)}>
          Nuevo crédito
        </Boton>
      }>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Créditos vigentes' valor={vigentes.length} />
        <Kpi etiqueta='Valor desembolsado' valor={cop(filas.reduce((s, c) => s + c.valor, 0))} tono='info' />
        <Kpi etiqueta='Saldo por cobrar' valor={cop(vigentes.reduce((s, c) => s + c.saldo, 0))} tono='advertencia' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla columnas={columnas} filas={filas} clave={(c) => c.id} seleccionada={selId} alSeleccionar={(c) => setSelId(c.id)} buscar='Buscar funcionario' exportar='creditos-estudio' />
      </Tarjeta>
      {sel ? (
        <Tarjeta titulo={`Liquidación del crédito · ${sel.nombre}`} descripcion={sel.programa}>
          <div className='flex flex-col gap-5'>
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Valor del crédito", valor: cop(sel.valor) },
                { etiqueta: "Tasa de interés", valor: `${pct(sel.tasa)} mensual` },
                { etiqueta: "Plazo", valor: `${sel.plazo} cuotas ${sel.frecuencia.toLowerCase()}es` },
                { etiqueta: "Fecha de inicio", valor: fecha(sel.fechaInicio) },
              ]}
            />
            <Tabla
              densa
              porPagina={12}
              filas={sel.cuotas}
              clave={(q) => q.nro}
              exportar={`credito-${sel.id}`}
              columnas={[
                { id: "n", titulo: "Nro.", valor: (q) => q.nro, alinear: "der", ancho: "4rem" },
                { id: "t", titulo: "Tipo", valor: (q) => q.tipo },
                { id: "f", titulo: "Fecha", valor: (q) => q.fecha, celda: (q) => fecha(q.fecha) },
                { id: "c", titulo: "Capital", valor: (q) => q.cuota, celda: (q) => cop(q.cuota), alinear: "der" },
                { id: "i", titulo: "Interés", valor: (q) => q.interes, celda: (q) => cop(q.interes), alinear: "der" },
                { id: "tt", titulo: "Total a pagar", valor: (q) => q.total, celda: (q) => cop(q.total), alinear: "der" },
                { id: "s", titulo: "Saldo", valor: (q) => q.saldo, celda: (q) => cop(q.saldo), alinear: "der" },
                { id: "e", titulo: "Estado", valor: (q) => q.estado, celda: (q) => <Pill tono={q.estado === "Pagada" ? "exito" : "neutro"}>{q.estado}</Pill> },
              ]}
              pie={
                <tr>
                  <CeldaPie colSpan={3}>Totales</CeldaPie>
                  <CeldaPie alinear='der'>{cop(sel.cuotas.reduce((s, q) => s + q.cuota, 0))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(sel.cuotas.reduce((s, q) => s + q.interes, 0))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(sel.cuotas.reduce((s, q) => s + q.total, 0))}</CeldaPie>
                  <CeldaPie colSpan={2} />
                </tr>
              }
            />
          </div>
        </Tarjeta>
      ) : null}
      <PanelLateral abierto={nuevo} alCambiar={setNuevo} titulo='Nuevo crédito de estudio'>
        <form onSubmit={crear}>
          <Formulario columnas={1}>
            <Campo etiqueta='Funcionario' requerido>
              <Selector name='empleadoId' required vacio='Seleccione…' opciones={empleados.map((e) => ({ valor: String(e.id), texto: `${e.nombre} · ${e.cedula}` }))} />
            </Campo>
            <Campo etiqueta='Programa de estudio' requerido>
              <Entrada name='programa' required />
            </Campo>
            <Campo etiqueta='Valor del crédito' requerido>
              <Entrada name='valor' type='number' min={1} step={1000} required />
            </Campo>
            <Campo etiqueta='Tasa de interés mensual (%)' requerido>
              <Entrada name='tasa' type='number' min={0} step={0.01} defaultValue={0.9} required />
            </Campo>
            <Campo etiqueta='Plazo (cuotas)' requerido>
              <Entrada name='plazo' type='number' min={1} defaultValue={12} required />
            </Campo>
            <Campo etiqueta='Fecha de inicio' requerido>
              <Entrada name='fechaInicio' type='date' defaultValue='2027-01-30' required />
            </Campo>
            <Campo etiqueta='Frecuencia'>
              <Selector name='frecuencia' opciones={["Mensual", "Quincenal"]} />
            </Campo>
          </Formulario>
          <div className='mt-5 flex justify-end gap-2'>
            <Boton onClick={() => setNuevo(false)}>Cancelar</Boton>
            <Boton type='submit' variante='primario'>
              Crear crédito
            </Boton>
          </div>
        </form>
      </PanelLateral>
    </Pagina>
  );
}
