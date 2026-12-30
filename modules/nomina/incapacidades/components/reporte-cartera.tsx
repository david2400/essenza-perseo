"use client";

import * as React from "react";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Boton, Campo, CeldaPie, Entrada, GrillaKpi, Kpi, Pill, Tabla, Tarjeta, cop, fecha, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import { reporteCarteraIcServerAction } from "@/app/[locale]/(protected)/nomina/incapacidades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFilaReporteIc, IReporteCarteraIc } from "../models/incapacidad.interface";
import { tonoEstadoIc, tonoSemaforo, useIc } from "./comun";

const TITULO_KPI: Record<number, string> = { 1: "IC Enfermedad", 2: "IC Profesional", 3: "Licencias" };

/** Reporte IC (buscarIC + traerKPICartera del PHP): saldo pendiente frente al total desde 2019, por tipo. */
export function ReporteCartera() {
  const { nombre } = useIc();
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [datos, setDatos] = React.useState<IReporteCarteraIc | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async () => {
    if (!desde || !hasta) return notificar("Indique la fecha inicial real desde y hasta.", "error");
    setOcupado(true);
    setDatos(await ejecutarAccion(() => reporteCarteraIcServerAction(desde, hasta)));
    setOcupado(false);
  };

  const columnas: Columna<IFilaReporteIc>[] = [
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "n", titulo: "Nombre", valor: (f) => nombre(f.empleadoId, f.cedula), celda: (f) => <span className='font-medium text-foreground'>{nombre(f.empleadoId, f.cedula)}</span> },
    { id: "e", titulo: "Estado", valor: (f) => f.estado },
    { id: "id", titulo: "Id IC", valor: (f) => f.novedadId, alinear: "der" },
    { id: "pp", titulo: "Id ppal", valor: (f) => f.novedadPrincipalId ?? "", alinear: "der" },
    { id: "u", titulo: "Unidad", valor: (f) => f.unidad },
    { id: "a", titulo: "Área", valor: (f) => f.area },
    { id: "o", titulo: "Origen", valor: (f) => f.origen },
    { id: "k", titulo: "Clase", valor: (f) => f.clase },
    { id: "f", titulo: "Inicio – fin real", valor: (f) => f.inicioReal, celda: (f) => `${fecha(f.inicioReal)} – ${fecha(f.finReal)}` },
    { id: "d", titulo: "Días", valor: (f) => f.dias, alinear: "der" },
    { id: "dg", titulo: "Diagnóstico", valor: (f) => f.diagnostico },
    { id: "v", titulo: "Valor", valor: (f) => f.valor, celda: (f) => cop(f.valor), alinear: "der" },
    { id: "ab", titulo: "Abonado", valor: (f) => f.abonado, celda: (f) => cop(f.abonado), alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (f) => f.saldo, celda: (f) => cop(f.saldo), alinear: "der" },
    { id: "ei", titulo: "Estado IC", valor: (f) => f.estadoIc, celda: (f) => (f.estadoIc ? <Pill tono={tonoEstadoIc(f.estadoIc)}>{f.estadoIc}</Pill> : null) },
    { id: "ob", titulo: "Observación", valor: (f) => f.observacion, celda: (f) => <span className='line-clamp-1'>{f.observacion}</span> },
  ];
  const filas = datos?.filas ?? [];

  return (
    <div className='space-y-4'>
      <Tarjeta titulo='Reporte de cartera IC' descripcion='Incapacidades por fecha inicial real; los indicadores comparan el saldo pendiente del rango con el total desde 2019.'>
        <div className='grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end'>
          <Campo etiqueta='Fecha inicial real desde' htmlFor='ric-desde' requerido>
            <Entrada id='ric-desde' type='date' value={desde} onChange={(e) => setDesde(e.target.value)} />
          </Campo>
          <Campo etiqueta='Fecha inicial real hasta' htmlFor='ric-hasta' requerido>
            <Entrada id='ric-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {datos || ocupado ? null : (
        <Indicacion titulo='Consulte la cartera'>
          Elija el rango de fechas y pulse Buscar.
        </Indicacion>
      )}
      {datos ? (
        <>
          <GrillaKpi columnas={3}>
            {datos.kpis.map((k) => (
              <React.Fragment key={k.tipo}>
                <Kpi etiqueta={`${TITULO_KPI[k.tipo] ?? `Tipo ${k.tipo}`} · valor`} valor={cop(k.valor)} tono={tonoSemaforo(k.colorValor)} detalle={k.pctValor === null ? "Sin total de referencia" : `${k.pctValor}% de ${cop(k.valorTotal)}`} />
              </React.Fragment>
            ))}
            {datos.kpis.map((k) => (
              <React.Fragment key={`c${k.tipo}`}>
                <Kpi etiqueta={`${TITULO_KPI[k.tipo] ?? `Tipo ${k.tipo}`} · cantidad`} valor={num(k.cantidad)} tono={tonoSemaforo(k.colorCantidad)} detalle={k.pctCantidad === null ? "Sin total de referencia" : `${k.pctCantidad}% de ${num(k.cantidadTotal)}`} />
              </React.Fragment>
            ))}
          </GrillaKpi>
          <Tarjeta titulo='Incapacidades' descripcion={`${filas.length} registro(s)`} sinPadding>
            <Tabla
              densa
              columnas={columnas}
              filas={filas}
              clave={(f) => `${f.novedadId}-${f.empleadoId}`}
              buscar='Buscar cédula, nombre o diagnóstico'
              exportar='reporte-cartera-ic'
              porPagina={25}
              pie={
                <tr>
                  <CeldaPie colSpan={10}>Total</CeldaPie>
                  <CeldaPie alinear='der'>{num(filas.reduce((s, f) => s + f.dias, 0))}</CeldaPie>
                  <CeldaPie />
                  <CeldaPie alinear='der'>{cop(filas.reduce((s, f) => s + f.valor, 0))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(filas.reduce((s, f) => s + f.abonado, 0))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(filas.reduce((s, f) => s + f.saldo, 0))}</CeldaPie>
                  <CeldaPie colSpan={2} />
                </tr>
              }
            />
          </Tarjeta>
        </>
      ) : null}
    </div>
  );
}
