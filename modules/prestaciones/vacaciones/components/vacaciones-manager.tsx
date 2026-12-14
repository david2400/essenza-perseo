"use client";

import * as React from "react";
import { HiOutlineArrowUturnLeft, HiOutlineCheckCircle } from "react-icons/hi2";
import { Boton, Entrada, Pagina, PestanaContenido, Pestanas, Persona, Pill, Selector, Tabla, Tarjeta, fecha, type Columna, type Tono } from "@/components/perseo";
import { Link } from "@/shared/i18n/routing";
import { cambiarEstadoVacacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEstadoVacaciones, IVacacionProgramada } from "../models/prestacion.interface";

const TONO: Record<IVacacionProgramada["estado"], Tono> = { Programada: "advertencia", Asentada: "exito", Reintegrada: "info" };
const OPERADORES = [">=", "=", "<="] as const;

/** Estado de vacaciones por funcionario, programaciones por asentar y reintegros. */
export function VacacionesManager({ estado, programadas: iniciales }: { estado: IEstadoVacaciones[]; programadas: IVacacionProgramada[] }) {
  const [programadas, setProgramadas] = React.useState(iniciales);
  const [unidad, setUnidad] = React.useState("");
  const [op, setOp] = React.useState<(typeof OPERADORES)[number]>(">=");
  const [periodos, setPeriodos] = React.useState(1);
  const [marcadas, setMarcadas] = React.useState<number[]>([]);
  const unidades = [...new Set(estado.map((e) => e.unidad))].sort();
  const cumple = (n: number) => (op === ">=" ? n >= periodos : op === "<=" ? n <= periodos : n === periodos);
  const filas = estado.filter((e) => (!unidad || e.unidad === unidad) && cumple(e.periodosPendientes));
  const marcar = (id: number) => setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  const cambiar = async (estadoNuevo: "Asentada" | "Reintegrada") => {
    const r = await ejecutarAccion(() => cambiarEstadoVacacionesServerAction(marcadas, estadoNuevo), estadoNuevo === "Asentada" ? "Vacaciones asentadas." : "Reintegro registrado.");
    if (r) {
      setProgramadas(r);
      setMarcadas([]);
    }
  };

  const colEstado: Columna<IEstadoVacaciones>[] = [
    { id: "n", titulo: "Funcionario", valor: (e) => `${e.nombre} ${e.cedula}`, celda: (e) => <Link href={`/informes/vacaciones?empleado=${e.empleadoId}`} className='hover:underline'><Persona nombre={e.nombre} detalle={`CC ${e.cedula}`} /></Link>, fija: true },
    { id: "u", titulo: "Unidad", valor: (e) => e.unidad },
    { id: "a", titulo: "Área", valor: (e) => e.area },
    { id: "c", titulo: "Cargo", valor: (e) => e.cargo },
    { id: "ic", titulo: "Ini. contrato", valor: (e) => e.inicioContrato, celda: (e) => fecha(e.inicioContrato) },
    { id: "ip", titulo: "Periodo vac.", valor: (e) => e.inicioPeriodo, celda: (e) => `${fecha(e.inicioPeriodo)} – ${fecha(e.finPeriodo)}` },
    { id: "pp", titulo: "Periodos pend.", valor: (e) => e.periodosPendientes, celda: (e) => <Pill tono={e.periodosPendientes >= 2 ? "peligro" : e.periodosPendientes ? "advertencia" : "exito"}>{e.periodosPendientes}</Pill>, alinear: "der" },
    { id: "dp", titulo: "Días pend.", valor: (e) => e.diasPendientes, alinear: "der" },
  ];
  const colProg = (seleccionables: boolean): Columna<IVacacionProgramada>[] => [
    ...(seleccionables
      ? [{ id: "sel", titulo: <span className='sr-only'>Seleccionar</span>, ordenable: false, ancho: "2.5rem", celda: (v: IVacacionProgramada) => <input type='checkbox' aria-label={`Seleccionar ${v.nombre}`} className='h-4 w-4 accent-[hsl(var(--primary))]' checked={marcadas.includes(v.id)} onChange={() => marcar(v.id)} /> } satisfies Columna<IVacacionProgramada>]
      : []),
    { id: "n", titulo: "Funcionario", valor: (v) => `${v.nombre} ${v.cedula}`, celda: (v) => <Persona nombre={v.nombre} detalle={`CC ${v.cedula}`} /> },
    { id: "d", titulo: "Desde", valor: (v) => v.desde, celda: (v) => fecha(v.desde) },
    { id: "h", titulo: "Hasta", valor: (v) => v.hasta, celda: (v) => fecha(v.hasta) },
    { id: "dh", titulo: "Días hábiles", valor: (v) => v.diasHabiles, alinear: "der" },
    { id: "dd", titulo: "Días en dinero", valor: (v) => v.diasDinero, alinear: "der" },
    { id: "e", titulo: "Estado", valor: (v) => v.estado, celda: (v) => <Pill tono={TONO[v.estado]}>{v.estado}</Pill> },
  ];

  return (
    <Pagina eyebrow='Prestaciones sociales' titulo='Programación de vacaciones' descripcion='Periodos pendientes por funcionario, vacaciones programadas por asentar y reintegros.' demo>
      <Pestanas
        alCambiar={() => setMarcadas([])}
        items={[
          { valor: "estado", texto: "Estado de vacaciones" },
          { valor: "asentar", texto: "Programadas por asentar", conteo: programadas.filter((p) => p.estado === "Programada").length },
          { valor: "reintegro", texto: "Posibilidad de reintegro", conteo: programadas.filter((p) => p.estado === "Asentada").length },
        ]}>
        <PestanaContenido valor='estado'>
          <Tarjeta>
            <Tabla
              columnas={colEstado}
              filas={filas}
              clave={(e) => e.empleadoId}
              buscar='Buscar funcionario'
              exportar='estado-vacaciones'
              densa
              barra={
                <>
                  <Selector aria-label='Unidad' className='w-48' value={unidad} onChange={(e) => setUnidad(e.target.value)} opciones={unidades} vacio='Todas las unidades' />
                  <span className='text-sm text-muted-foreground'>Periodos pendientes</span>
                  <Selector aria-label='Operador' className='w-20' value={op} onChange={(e) => setOp(e.target.value as (typeof OPERADORES)[number])} opciones={[...OPERADORES]} />
                  <Entrada aria-label='Periodos' type='number' min={0} className='w-20' value={periodos} onChange={(e) => setPeriodos(Number(e.target.value))} />
                </>
              }
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='asentar'>
          <Tarjeta
            acciones={
              <Boton variante='primario' icono={HiOutlineCheckCircle} disabled={!marcadas.length} onClick={() => cambiar("Asentada")}>
                Asentar {marcadas.length ? `(${marcadas.length})` : ""}
              </Boton>
            }
            titulo='Vacaciones programadas pendientes por asentar'>
            <Tabla columnas={colProg(true)} filas={programadas.filter((p) => p.estado === "Programada")} clave={(v) => v.id} buscar='Buscar funcionario' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='reintegro'>
          <Tarjeta
            titulo='Funcionarios con posibilidad de reintegro'
            descripcion='Vacaciones asentadas que pueden interrumpirse y reintegrar los días no disfrutados.'
            acciones={
              <Boton icono={HiOutlineArrowUturnLeft} disabled={!marcadas.length} onClick={() => cambiar("Reintegrada")}>
                Registrar reintegro
              </Boton>
            }>
            <Tabla columnas={colProg(true)} filas={programadas.filter((p) => p.estado === "Asentada")} clave={(v) => v.id} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
