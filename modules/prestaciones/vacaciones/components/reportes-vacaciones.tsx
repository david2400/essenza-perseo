"use client";

import * as React from "react";
import { HiOutlineMagnifyingGlass, HiOutlinePrinter } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Casilla, Entrada, Persona, Selector, Tabla, Tarjeta, cop, fecha, notificar, num, type Columna } from "@/components/perseo";
import { impresionVacacionesServerAction, reporteAsentadasVacacionesServerAction, reporteVacacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { VariablesPlantilla } from "@/modules/prestaciones/consultas";
import { BuscadorEmpleado } from "./buscador";
import type { IEmpleadoVacaciones, IFilaReporteAsentadas, IFilaReporteVacaciones } from "../models/prestacion.interface";

/** Reporte de vacaciones (pestaña 4 del PHP, buscarReporte) por fecha de disfrute o de periodo. */
export function ReporteVacaciones({ empleados }: { empleados: IEmpleadoVacaciones[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoVacaciones | null>(null);
  const [tipo, setTipo] = React.useState<"1" | "2">("1");
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [filas, setFilas] = React.useState<IFilaReporteVacaciones[] | null>(null);
  const [plantilla, setPlantilla] = React.useState<{ titulo: string; v: Record<string, string> } | null>(null);

  const buscar = async () => {
    if (!desde || !hasta) return notificar("Indique el inicio y el fin", "error");
    setFilas((await ejecutarAccion(() => reporteVacacionesServerAction(empleado?.id ?? null, Number(tipo) as 1 | 2, desde, hasta))) ?? []);
  };
  const imprimir = async (f: IFilaReporteVacaciones, p: 1 | 3) => {
    if (!f.novedadVacacionId) return;
    const r = await ejecutarAccion(() => impresionVacacionesServerAction(f.novedadVacacionId!, p));
    if (r) setPlantilla({ titulo: p === 1 ? "Confirmación de vacaciones" : "Liquidación de vacaciones", v: r });
  };

  const columnas: Columna<IFilaReporteVacaciones>[] = [
    { id: "n", titulo: "Funcionario", valor: (f) => `${f.nombre} ${f.cedula}`, celda: (f) => <Persona nombre={f.nombre} detalle={`CC ${f.cedula}`} /> },
    { id: "pi", titulo: "Periodo ini.", valor: (f) => f.inicioPeriodo, celda: (f) => fecha(f.inicioPeriodo) },
    { id: "pf", titulo: "Periodo fin", valor: (f) => f.finPeriodo, celda: (f) => fecha(f.finPeriodo) },
    { id: "dp", titulo: "Días pagados", valor: (f) => f.dias, celda: (f) => num(f.dias), alinear: "der" },
    { id: "pe", titulo: "Días pendientes", valor: (f) => f.diasPendientes, celda: (f) => num(f.diasPendientes), alinear: "der" },
    { id: "di", titulo: "Ini. disfrute", valor: (f) => f.inicioDisfrute, celda: (f) => fecha(f.inicioDisfrute) },
    { id: "df", titulo: "Fin disfrute", valor: (f) => f.finDisfrute, celda: (f) => fecha(f.finDisfrute) },
    { id: "pm", titulo: "Periodo modificado", valor: (f) => f.periodoModificado },
    {
      id: "acc",
      titulo: "",
      alinear: "der",
      celda: (f) =>
        f.novedadVacacionId ? (
          <div className='flex justify-end gap-1'>
            <BotonIcono icono={HiOutlinePrinter} etiqueta='Confirmación (plantilla 1)' onClick={() => void imprimir(f, 1)} />
            <BotonIcono icono={HiOutlinePrinter} etiqueta='Liquidación (plantilla 3)' onClick={() => void imprimir(f, 3)} />
          </div>
        ) : null,
    },
  ];

  return (
    <Tarjeta titulo='Reporte' sinPadding>
      <div className='grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_10rem_10rem_auto] lg:items-end'>
        <Campo etiqueta='Funcionario' htmlFor='vr-emp'>
          <BuscadorEmpleado id='vr-emp' empleados={empleados} alElegir={setEmpleado} />
        </Campo>
        <Campo etiqueta='Tipo' htmlFor='vr-tipo'>
          <Selector id='vr-tipo' value={tipo} onChange={(e) => setTipo(e.target.value as "1" | "2")} opciones={[{ valor: "1", texto: "Fecha disfrute inicial" }, { valor: "2", texto: "Periodo inicial" }]} />
        </Campo>
        <Campo etiqueta='Inicio' htmlFor='vr-desde'>
          <Entrada id='vr-desde' type='date' value={desde} onChange={(e) => setDesde(e.target.value)} />
        </Campo>
        <Campo etiqueta='Fin' htmlFor='vr-hasta'>
          <Entrada id='vr-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </Campo>
        <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={buscar}>
          Buscar
        </Boton>
      </div>
      {filas ? <Tabla densa columnas={columnas} filas={filas} clave={(f) => `${f.cedula}-${f.vacacionId ?? ""}-${f.inicioDisfrute}`} buscar exportar='reporte-vacaciones' vacio='Sin resultados.' /> : null}
      <VariablesPlantilla titulo={plantilla?.titulo ?? ""} variables={plantilla?.v ?? null} alCerrar={() => setPlantilla(null)} />
    </Tarjeta>
  );
}

const ESTADOS = [
  { valor: "A", texto: "Activos" },
  { valor: "X", texto: "Por retirar" },
  { valor: "R", texto: "Retirados" },
];

/** Informe de vacaciones asentadas en nómina (reporte2 del PHP). */
export function ReporteAsentadas({ empleados }: { empleados: IEmpleadoVacaciones[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoVacaciones | null>(null);
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [estados, setEstados] = React.useState<string[]>(["A"]);
  const [filas, setFilas] = React.useState<IFilaReporteAsentadas[] | null>(null);

  const buscar = async () => {
    if (!desde || !hasta) return notificar("Indique desde y hasta", "error");
    if (estados.length === 0) return notificar("Seleccione al menos un estado", "error");
    setFilas((await ejecutarAccion(() => reporteAsentadasVacacionesServerAction(desde, hasta, estados, empleado?.id ?? null))) ?? []);
  };

  const columnas: Columna<IFilaReporteAsentadas>[] = [
    { id: "e", titulo: "Estado", valor: (f) => f.estado },
    { id: "n", titulo: "Funcionario", valor: (f) => `${f.nombre} ${f.cedula}`, celda: (f) => <Persona nombre={f.nombre} detalle={`CC ${f.cedula}`} /> },
    { id: "u", titulo: "Unidad", valor: (f) => f.unidad },
    { id: "a", titulo: "Área", valor: (f) => f.area },
    { id: "i", titulo: "Inicio", valor: (f) => f.inicio, celda: (f) => fecha(f.inicio) },
    { id: "f", titulo: "Fin", valor: (f) => f.fin, celda: (f) => fecha(f.fin) },
    { id: "dp", titulo: "Días pendientes", valor: (f) => f.diasPendientes, celda: (f) => num(f.diasPendientes), alinear: "der" },
    { id: "p", titulo: "Pagado", valor: (f) => f.pagado, celda: (f) => cop(f.pagado), alinear: "der" },
    { id: "pp", titulo: "Periodo pagado", valor: (f) => f.inicioPeriodoPagado, celda: (f) => `${fecha(f.inicioPeriodoPagado)} – ${fecha(f.finPeriodoPagado)}` },
  ];

  return (
    <Tarjeta titulo='Vacaciones asentadas' sinPadding>
      <div className='grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-[1fr_10rem_10rem_auto_auto] lg:items-end'>
        <Campo etiqueta='Funcionario' htmlFor='va-emp'>
          <BuscadorEmpleado id='va-emp' empleados={empleados} alElegir={setEmpleado} />
        </Campo>
        <Campo etiqueta='Desde' htmlFor='va-desde'>
          <Entrada id='va-desde' type='date' value={desde} onChange={(e) => setDesde(e.target.value)} />
        </Campo>
        <Campo etiqueta='Hasta' htmlFor='va-hasta'>
          <Entrada id='va-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </Campo>
        <div className='flex h-9 items-center gap-3'>
          {ESTADOS.map((e) => (
            <Casilla key={e.valor} etiqueta={e.texto} checked={estados.includes(e.valor)} onChange={() => setEstados((s) => (s.includes(e.valor) ? s.filter((x) => x !== e.valor) : [...s, e.valor]))} />
          ))}
        </div>
        <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={buscar}>
          Buscar
        </Boton>
      </div>
      {filas ? <Tabla densa columnas={columnas} filas={filas} clave={(f) => `${f.cedula}-${f.novedadId ?? ""}-${f.inicio}`} buscar exportar='vacaciones-asentadas' vacio='Sin resultados.' /> : null}
    </Tarjeta>
  );
}
