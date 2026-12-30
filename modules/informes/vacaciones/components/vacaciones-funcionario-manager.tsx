"use client";

import * as React from "react";
import { Aviso, Avatar, Campo, Datos, GrillaKpi, Kpi, Pagina, Pill, Tabla, Tarjeta, fecha, num, type Columna, Indicacion } from "@/components/perseo";
import { informeVacacionesFuncionarioServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFilaReporteVacaciones, IInformeVacacionesFuncionario } from "../models/vacaciones.interface";

type Empleado = { id: number; cedula: string; nombre: string };
const rango = (a: string, b: string) => (a ? `${fecha(a)} – ${b ? fecha(b) : "…"}` : "—");

/**
 * Informe de vacaciones por funcionario (buscarReporte y getVacacionesPendientes del PHP): estado
 * causado a hoy y cada periodo con los días que consumió cada novedad de vacaciones.
 */
export function VacacionesFuncionarioManager({ demo = true, empleados, empleadoId: id0, informe: i0 }: { demo?: boolean; empleados: Empleado[]; empleadoId: number | null; informe: IInformeVacacionesFuncionario | null }) {
  const [id, setId] = React.useState<number | null>(id0);
  const [informe, setInforme] = React.useState(i0);
  const [cargando, setCargando] = React.useState(false);

  const elegir = async (e: Empleado | null) => {
    setId(e?.id ?? null);
    setInforme(null);
    if (!e) return window.history.replaceState(null, "", "?");
    window.history.replaceState(null, "", `?empleado=${e.id}`);
    setCargando(true);
    const r = await ejecutarAccion(() => informeVacacionesFuncionarioServerAction(e.id));
    setCargando(false);
    if (r) setInforme(r);
  };

  const periodos = informe?.periodos ?? [];
  const estado = informe?.estado ?? null;
  // Si el empleado no está en la lista (p. ej. retirado), se toma del propio informe.
  const elegido: Empleado | null =
    empleados.find((x) => x.id === id) ?? (id && (estado || periodos[0]) ? { id, cedula: estado?.cedula ?? periodos[0]!.cedula, nombre: estado?.nombre ?? periodos[0]!.nombre } : null);
  const diasTomados = periodos.reduce((s, p) => s + p.dias, 0);
  const columnas: Columna<IFilaReporteVacaciones>[] = [
    { id: "p", titulo: "Periodo causado", valor: (p) => p.inicioPeriodo, celda: (p) => rango(p.inicioPeriodo, p.finPeriodo) },
    { id: "d", titulo: "Disfrute / novedad", valor: (p) => p.inicioDisfrute, celda: (p) => (p.novedadVacacionId ? rango(p.inicioDisfrute, p.finDisfrute) : <Pill tono='advertencia'>Sin disfrute</Pill>) },
    { id: "dd", titulo: "Días tomados", valor: (p) => p.dias, celda: (p) => num(p.dias), alinear: "der" },
    { id: "dp", titulo: "Días pendientes", valor: (p) => p.diasPendientes, celda: (p) => num(p.diasPendientes), alinear: "der" },
    { id: "m", titulo: "Periodo modificado", valor: (p) => p.periodoModificado, celda: (p) => p.periodoModificado || "—" },
  ];

  return (
    <Pagina eyebrow='Informes' titulo='Vacaciones por funcionario' descripcion='Periodos de vacaciones causados, días tomados por novedad y días pendientes a hoy.' demo={demo}>
      <Tarjeta>
        <div className='grid gap-4 md:grid-cols-[minmax(0,24rem)_1fr] md:items-center'>
          <Campo etiqueta='Funcionario'>
            <BuscadorEmpleado id='vac-funcionario' empleados={empleados} alElegir={(e) => void elegir(e)} />
          </Campo>
          {elegido ? (
            <div className='flex min-w-0 items-center gap-3'>
              <Avatar nombre={elegido.nombre} />
              <div className='min-w-0 text-sm'>
                <p className='truncate font-medium text-foreground'>{elegido.nombre}</p>
                <p className='truncate text-muted-foreground'>{estado ? [estado.cargo, estado.area].filter(Boolean).join(" · ") : elegido.cedula}</p>
              </div>
            </div>
          ) : null}
        </div>
      </Tarjeta>
      {elegido || cargando ? null : (
        <Indicacion titulo='Seleccione un funcionario'>
          Busque por cédula o nombre para ver sus periodos de vacaciones y los días pendientes.
        </Indicacion>
      )}
      {cargando ? <Aviso tono='info'>Consultando vacaciones…</Aviso> : null}
      {elegido && informe ? (
        <>
          <GrillaKpi columnas={4}>
            <Kpi etiqueta='Periodos registrados' valor={num(new Set(periodos.map((p) => p.inicioPeriodo)).size)} />
            <Kpi etiqueta='Días tomados' valor={num(diasTomados)} tono='exito' />
            <Kpi etiqueta='Periodos pendientes a hoy' valor={estado ? num(estado.periodos) : "—"} />
            <Kpi etiqueta='Días pendientes a hoy' valor={estado ? num(estado.diasPendientes) : "—"} tono={estado && estado.diasPendientes > 15 ? "peligro" : "advertencia"} />
          </GrillaKpi>
          {estado ? (
            <Tarjeta titulo='Estado a hoy'>
              <Datos
                columnas={3}
                items={[
                  { etiqueta: "Inicio de contrato", valor: fecha(estado.inicioContrato) },
                  { etiqueta: "Último periodo", valor: rango(estado.inicioUltimoPeriodo, estado.finUltimoPeriodo) },
                  { etiqueta: "Unidad", valor: estado.unidad || "—" },
                ]}
              />
            </Tarjeta>
          ) : (
            <Aviso tono='info'>El funcionario no tiene vacaciones pendientes a hoy.</Aviso>
          )}
          <Tarjeta titulo='Periodos' sinPadding>
            <Tabla columnas={columnas} filas={periodos} clave={(p) => `${p.inicioPeriodo}-${p.novedadVacacionId ?? "x"}-${p.vacacionId ?? "x"}-${p.inicioDisfrute}-${p.dias}`} exportar={`vacaciones-${elegido.cedula}`} densa vacio='Sin periodos registrados.' />
          </Tarjeta>
        </>
      ) : null}
    </Pagina>
  );
}
