"use client";

import * as React from "react";
import { HiOutlineBanknotes, HiOutlineClipboardDocumentList, HiOutlineExclamationCircle, HiOutlineUsers } from "react-icons/hi2";
import { CeldaPie, Entrada, GrillaKpi, Kpi, Pagina, Persona, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna, type Tono } from "@/components/perseo";
import type { IIncapacidad } from "../models/incapacidad.interface";

const TONO: Record<IIncapacidad["estado"], Tono> = { Radicada: "info", "Por radicar": "advertencia", Pagada: "exito", Negada: "peligro" };

/** Cartera de incapacidades: valor reconocido por EPS/ARL, pagado y saldo por cobrar. */
export function IncapacidadesManager({ initialData }: { initialData: IIncapacidad[] }) {
  const [entidad, setEntidad] = React.useState("");
  const [tipo, setTipo] = React.useState("");
  const [estado, setEstado] = React.useState("");
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const entidades = [...new Set(initialData.map((i) => i.entidad))].sort();
  const filas = initialData.filter(
    (i) => (!entidad || i.entidad === entidad) && (!tipo || i.tipo === tipo) && (!estado || i.estado === estado) && (!desde || i.fechaInicial >= desde) && (!hasta || i.fechaInicial <= hasta),
  );
  const suma = (k: "valor" | "pagado" | "saldo") => filas.reduce((s, i) => s + i[k], 0);

  const columnas: Columna<IIncapacidad>[] = [
    { id: "n", titulo: "Funcionario", valor: (i) => `${i.nombre} ${i.cedula}`, celda: (i) => <Persona nombre={i.nombre} detalle={`CC ${i.cedula}`} />, fija: true },
    { id: "t", titulo: "Tipo", valor: (i) => i.tipo },
    { id: "c", titulo: "Clase", valor: (i) => i.clase },
    { id: "i", titulo: "Inicio", valor: (i) => i.fechaInicial, celda: (i) => fecha(i.fechaInicial) },
    { id: "f", titulo: "Fin", valor: (i) => i.fechaFinal, celda: (i) => fecha(i.fechaFinal) },
    { id: "d", titulo: "Días", valor: (i) => i.dias, alinear: "der" },
    { id: "dx", titulo: "Diagnóstico", valor: (i) => i.diagnostico },
    { id: "e", titulo: "EPS / ARL", valor: (i) => i.entidad },
    { id: "v", titulo: "Valor", valor: (i) => i.valor, celda: (i) => cop(i.valor), alinear: "der" },
    { id: "p", titulo: "Pagado", valor: (i) => i.pagado, celda: (i) => cop(i.pagado), alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (i) => i.saldo, celda: (i) => cop(i.saldo), alinear: "der" },
    { id: "es", titulo: "Estado IC", valor: (i) => i.estado, celda: (i) => <Pill tono={TONO[i.estado]}>{i.estado}</Pill> },
  ];

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Cartera de incapacidades' descripcion='Seguimiento al cobro de incapacidades y licencias ante EPS y ARL.' demo>
      <GrillaKpi>
        <Kpi etiqueta='Incapacidades' valor={filas.length} icono={HiOutlineClipboardDocumentList} />
        <Kpi etiqueta='Valor de incapacidades' valor={cop(suma("valor"))} icono={HiOutlineBanknotes} tono='info' />
        <Kpi etiqueta='Saldo por cobrar' valor={cop(suma("saldo"))} icono={HiOutlineExclamationCircle} tono='advertencia' />
        <Kpi etiqueta='Funcionarios incapacitados (dic.)' valor={new Set(filas.filter((i) => i.fechaInicial.startsWith("2026-12")).map((i) => i.empleadoId)).size} icono={HiOutlineUsers} tono='exito' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(i) => i.id}
          buscar='Buscar funcionario o diagnóstico'
          exportar='cartera-incapacidades'
          densa
          barra={
            <>
              <Selector aria-label='EPS / ARL' className='w-44' value={entidad} onChange={(e) => setEntidad(e.target.value)} opciones={entidades} vacio='EPS / ARL' />
              <Selector aria-label='Tipo' className='w-48' value={tipo} onChange={(e) => setTipo(e.target.value)} opciones={["Enfermedad general", "Laboral", "Licencia de maternidad", "Licencia de paternidad"]} vacio='Todos los tipos' />
              <Selector aria-label='Estado' className='w-36' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={Object.keys(TONO)} vacio='Estado IC' />
              <Entrada type='date' aria-label='Desde' className='w-40' value={desde} onChange={(e) => setDesde(e.target.value)} />
              <Entrada type='date' aria-label='Hasta' className='w-40' value={hasta} onChange={(e) => setHasta(e.target.value)} />
            </>
          }
          pie={
            <tr>
              <CeldaPie colSpan={8}>Totales</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("valor"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("pagado"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("saldo"))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
