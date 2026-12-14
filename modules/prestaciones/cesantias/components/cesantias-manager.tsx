"use client";

import * as React from "react";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
import { Boton, CeldaPie, Confirmar, GrillaKpi, Kpi, Pagina, Persona, Selector, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import { generarCesantiasServerAction } from "@/app/[locale]/(protected)/prestaciones/cesantias/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICesantia } from "../models/prestacion.interface";

/** Generación de cesantías e intereses del año por funcionario. */
export function CesantiasManager({ initialData }: { initialData: ICesantia[] }) {
  const [unidad, setUnidad] = React.useState("");
  const [fondo, setFondo] = React.useState("");
  const [confirmar, setConfirmar] = React.useState(false);
  const unidades = [...new Set(initialData.map((c) => c.unidad))].sort();
  const fondos = [...new Set(initialData.map((c) => c.fondo))].sort();
  const filas = initialData.filter((c) => (!unidad || c.unidad === unidad) && (!fondo || c.fondo === fondo));
  const suma = (k: "cesantias" | "intereses" | "anticipos") => filas.reduce((s, c) => s + c[k], 0);

  const columnas: Columna<ICesantia>[] = [
    { id: "n", titulo: "Funcionario", valor: (c) => `${c.nombre} ${c.cedula}`, celda: (c) => <Persona nombre={c.nombre} detalle={`CC ${c.cedula}`} />, fija: true },
    { id: "i", titulo: "Ini. contrato", valor: (c) => c.inicioContrato, celda: (c) => fecha(c.inicioContrato) },
    { id: "d", titulo: "Desde", valor: (c) => c.desde, celda: (c) => fecha(c.desde) },
    { id: "h", titulo: "Hasta", valor: (c) => c.hasta, celda: (c) => fecha(c.hasta) },
    { id: "di", titulo: "Días", valor: (c) => c.dias, alinear: "der" },
    { id: "b", titulo: "Salario base", valor: (c) => c.salarioBase, celda: (c) => cop(c.salarioBase), alinear: "der" },
    { id: "c", titulo: "Cesantías", valor: (c) => c.cesantias, celda: (c) => cop(c.cesantias), alinear: "der" },
    { id: "in", titulo: "Intereses", valor: (c) => c.intereses, celda: (c) => cop(c.intereses), alinear: "der" },
    { id: "a", titulo: "Anticipos", valor: (c) => c.anticipos, celda: (c) => cop(c.anticipos), alinear: "der" },
    { id: "f", titulo: "Fondo", valor: (c) => c.fondo },
  ];

  return (
    <Pagina
      eyebrow='Prestaciones sociales'
      titulo='Cesantías e intereses'
      descripcion='Cesantías del año 2026 por funcionario. La consignación al fondo vence el 14 de febrero; los intereses se pagan en enero.'
      demo
      acciones={
        <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => setConfirmar(true)}>
          Generar cesantías 2026
        </Boton>
      }>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Funcionarios que aplican' valor={num(filas.length)} />
        <Kpi etiqueta='Cesantías' valor={cop(suma("cesantias"))} tono='info' />
        <Kpi etiqueta='Intereses' valor={cop(suma("intereses"))} tono='exito' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(c) => c.empleadoId}
          buscar='Buscar funcionario'
          exportar='cesantias-2026'
          densa
          barra={
            <>
              <Selector aria-label='Unidad' className='w-48' value={unidad} onChange={(e) => setUnidad(e.target.value)} opciones={unidades} vacio='Todas las unidades' />
              <Selector aria-label='Fondo' className='w-48' value={fondo} onChange={(e) => setFondo(e.target.value)} opciones={fondos} vacio='Todos los fondos' />
            </>
          }
          pie={
            <tr>
              <CeldaPie colSpan={6}>Totales</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("cesantias"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("intereses"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("anticipos"))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Generar cesantías 2026'
        mensaje='Se registrarán las cesantías e intereses del año para todos los funcionarios que aplican.'
        textoAccion='Generar'
        alConfirmar={() => void ejecutarAccion(() => generarCesantiasServerAction(2026), "Cesantías 2026 generadas.")}
      />
    </Pagina>
  );
}
