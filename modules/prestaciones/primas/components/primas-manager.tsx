"use client";

import * as React from "react";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
import { Boton, CeldaPie, Confirmar, Pagina, PestanaContenido, Pestanas, Persona, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import { generarPrimasServerAction } from "@/app/[locale]/(protected)/prestaciones/primas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPrima, IQuinquenio } from "../models/prestacion.interface";

const MESES_SEM = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

/** Prima de servicios, prima extralegal y quinquenios del año. */
export function PrimasManager({ primas, quinquenios }: { primas: IPrima[]; quinquenios: IQuinquenio[] }) {
  const [unidad, setUnidad] = React.useState("");
  const [confirmar, setConfirmar] = React.useState(false);
  const unidades = [...new Set(primas.map((p) => p.unidad))].sort();
  const filas = primas.filter((p) => !unidad || p.unidad === unidad);

  const colPrima: Columna<IPrima>[] = [
    { id: "n", titulo: "Funcionario", valor: (p) => `${p.nombre} ${p.cedula}`, celda: (p) => <Persona nombre={p.nombre} detalle={`CC ${p.cedula}`} />, fija: true },
    { id: "d", titulo: "Días", valor: (p) => p.dias, alinear: "der" },
    { id: "b", titulo: "Salario base", valor: (p) => p.salarioBase, celda: (p) => cop(p.salarioBase), alinear: "der" },
    ...MESES_SEM.map((m, i): Columna<IPrima> => ({ id: m, titulo: m, valor: (p) => p.meses[i] ?? 0, celda: (p) => cop(p.meses[i] ?? 0), alinear: "der" })),
    { id: "t", titulo: "Total", valor: (p) => p.total, celda: (p) => cop(p.total), alinear: "der" },
    { id: "pr", titulo: "Prima", valor: (p) => p.prima, celda: (p) => <span className='font-semibold'>{cop(p.prima)}</span>, alinear: "der" },
  ];
  const colExtra: Columna<IPrima>[] = [colPrima[0]!, colPrima[1]!, colPrima[2]!, { id: "e", titulo: "Prima extralegal", valor: (p) => p.extralegal, celda: (p) => cop(p.extralegal), alinear: "der" }];
  const colQ: Columna<IQuinquenio>[] = [
    { id: "n", titulo: "Funcionario", valor: (q) => `${q.nombre} ${q.cedula}`, celda: (q) => <Persona nombre={q.nombre} detalle={`CC ${q.cedula}`} /> },
    { id: "i", titulo: "Fecha de ingreso", valor: (q) => q.fechaIngreso, celda: (q) => fecha(q.fechaIngreso) },
    { id: "a", titulo: "Años", valor: (q) => q.anios, alinear: "der" },
    { id: "c", titulo: "Cumple en", valor: (q) => q.fechaCumple, celda: (q) => fecha(q.fechaCumple) },
    { id: "v", titulo: "Valor", valor: (q) => q.valor, celda: (q) => cop(q.valor), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (q) => q.estado, celda: (q) => <Pill tono={q.estado === "Pagado" ? "exito" : "advertencia"}>{q.estado}</Pill> },
  ];
  const barra = <Selector aria-label='Unidad' className='w-48' value={unidad} onChange={(e) => setUnidad(e.target.value)} opciones={unidades} vacio='Todas las unidades' />;

  return (
    <Pagina
      eyebrow='Prestaciones sociales'
      titulo='Primas y quinquenios'
      descripcion='Segundo semestre de 2026.'
      demo
      acciones={
        <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => setConfirmar(true)}>
          Generar primas
        </Boton>
      }>
      <Pestanas
        items={[
          { valor: "servicios", texto: "Prima de servicios" },
          { valor: "extralegal", texto: "Prima extralegal" },
          { valor: "quinquenios", texto: "Quinquenios del año", conteo: quinquenios.length },
        ]}>
        <PestanaContenido valor='servicios'>
          <Tarjeta>
            <Tabla
              columnas={colPrima}
              filas={filas}
              clave={(p) => p.empleadoId}
              buscar='Buscar funcionario'
              exportar='prima-servicios'
              densa
              barra={barra}
              pie={
                <tr>
                  <CeldaPie colSpan={10}>Total prima de servicios</CeldaPie>
                  <CeldaPie alinear='der'>{cop(filas.reduce((s, p) => s + p.prima, 0))}</CeldaPie>
                </tr>
              }
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='extralegal'>
          <Tarjeta>
            <Tabla columnas={colExtra} filas={filas.filter((p) => p.extralegal > 0)} clave={(p) => p.empleadoId} buscar='Buscar funcionario' exportar='prima-extralegal' barra={barra} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='quinquenios'>
          <Tarjeta>
            <Tabla columnas={colQ} filas={quinquenios} clave={(q) => q.id} buscar='Buscar funcionario' exportar='quinquenios' />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Generar primas del semestre'
        mensaje='Se generarán las novedades de prima de servicios y prima extralegal del segundo semestre de 2026.'
        textoAccion='Generar'
        alConfirmar={() => void ejecutarAccion(() => generarPrimasServerAction(2026, 2), "Primas generadas.")}
      />
    </Pagina>
  );
}
