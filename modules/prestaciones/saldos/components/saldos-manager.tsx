"use client";

import * as React from "react";
import { Aviso, Datos, GrillaKpi, Indicacion, Kpi, Pagina, Pill, Tabla, Tarjeta, clasesBoton, cop, fecha, num, type Columna } from "@/components/perseo";
import { saldosPrestacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/saldos/actions";
import { Link } from "@/shared/i18n/routing";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleadoSaldo, IMovimientoPrestacion, ISaldosPrestaciones } from "../models/saldos.interface";
import { SaldosPeriodos } from "./saldos-periodos";

const CLASE: Record<string, string> = { N: "Nómina", P: "Primas", C: "Cesantías", L: "Liquidación final" };
const PRIMA = 31;
const COLUMNAS: Columna<IMovimientoPrestacion>[] = [
  { id: "p", titulo: "Nómina", valor: (m) => `${m.anio}-${String(m.mes).padStart(2, "0")}` },
  { id: "c", titulo: "Concepto", valor: (m) => m.concepto },
  { id: "k", titulo: "Clase", valor: (m) => CLASE[m.clase] ?? m.clase },
  { id: "r", titulo: "Desde – hasta", valor: (m) => m.desde, celda: (m) => `${fecha(m.desde)} – ${fecha(m.hasta)}` },
  { id: "d", titulo: "Cantidad", valor: (m) => m.dias, celda: (m) => num(m.dias), alinear: "der" },
  { id: "v", titulo: "Devengado", valor: (m) => m.devengado, celda: (m) => cop(m.devengado), alinear: "der" },
  { id: "x", titulo: "Deducido", valor: (m) => m.deducido, celda: (m) => cop(m.deducido), alinear: "der" },
  { id: "e", titulo: "Estado", valor: (m) => (m.asentado ? "Asentado" : "En Prenómina"), celda: (m) => <Pill tono={m.asentado ? "exito" : "advertencia"}>{m.asentado ? "Asentado" : "En Prenómina"}</Pill> },
];
const Ir = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className={clasesBoton("secundario", "sm")}>
    {children}
  </Link>
);

/** Saldos de prestaciones de un funcionario con los valores de los módulos que siguen al PHP (solo consulta). */
export function SaldosManager({ demo = true, empleados }: { demo?: boolean; empleados: IEmpleadoSaldo[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoSaldo | null>(null);
  const [datos, setDatos] = React.useState<ISaldosPrestaciones | null>(null);
  const [cargando, setCargando] = React.useState(false);
  const pedido = React.useRef(0);

  const cargar = async (e: IEmpleadoSaldo | null) => {
    const turno = ++pedido.current;
    setEmpleado(e);
    setDatos(null);
    setCargando(!!e);
    if (!e) return;
    const r = await ejecutarAccion(() => saldosPrestacionesServerAction(e.id));
    if (turno !== pedido.current) return;
    setDatos(r);
    setCargando(false);
  };
  const c = datos?.cesantias.datos;
  const v = datos?.vacaciones.datos;
  const movimientos = datos?.movimientos.datos;
  const prima = movimientos?.find((m) => m.asentado && m.codigo === PRIMA);

  return (
    <Pagina eyebrow='Prestaciones' titulo='Saldos de prestaciones' descripcion='Cesantías, vacaciones y primas de un funcionario, con los valores que calculan los módulos de Prestaciones.' demo={demo}>
      <Tarjeta titulo='Funcionario'>
        <div className='max-w-xl'>
          <BuscadorEmpleado id='sp-emp' empleados={empleados} alElegir={(e) => void cargar(e)} />
        </div>
      </Tarjeta>
      {empleado ? null : (
        <Indicacion titulo='Seleccione un funcionario'>
          Busque por cédula o nombre para ver sus saldos.
        </Indicacion>
      )}
      {cargando ? <p role='status' className='text-sm text-muted-foreground'>Consultando los saldos…</p> : null}
      {datos && empleado ? (
        <>
          <GrillaKpi columnas={4}>
            <Kpi etiqueta='Cesantías disponibles' valor={c ? cop(c.cesantiasDisponible) : "—"} detalle={c ? `Al ${fecha(c.corte)}` : undefined} />
            <Kpi etiqueta='Intereses disponibles' valor={c ? cop(c.interesesDisponible) : "—"} detalle={c ? `Al ${fecha(c.corte)}` : undefined} />
            <Kpi etiqueta='Días de vacaciones pendientes' valor={v ? num(v.dias) : "—"} detalle={v ? `Al ${fecha(datos.hasta)}` : undefined} />
            <Kpi etiqueta='Última prima asentada' valor={prima ? cop(prima.devengado) : "—"} detalle={prima ? `${fecha(prima.desde)} – ${fecha(prima.hasta)}` : undefined} />
          </GrillaKpi>
          <div className='grid gap-4 lg:grid-cols-2'>
            <Tarjeta titulo='Cesantías e intereses' descripcion='Causado hasta la última nómina asentada, menos los anticipos.' acciones={<Ir href='/prestaciones/anticipos'>Anticipos</Ir>}>
              {c ? (
                <Datos
                  columnas={2}
                  items={[
                    { etiqueta: "Periodo", valor: `${fecha(c.desde)} – ${fecha(c.hasta)}` },
                    { etiqueta: "Días", valor: c.diasSancion ? `${num(c.dias)}, sin contar ${num(c.diasSancion)} de sanción` : num(c.dias) },
                    { etiqueta: "Salario base", valor: cop(c.salarioBase) },
                    { etiqueta: "Saldo de cesantías del último anticipo", valor: cop(c.cesantiasAnterior) },
                    { etiqueta: "Saldo de intereses del último anticipo", valor: cop(c.interesesAnterior) },
                  ]}
                />
              ) : (
                <Aviso tono='info'>{datos.cesantias.aviso}</Aviso>
              )}
            </Tarjeta>
            <Tarjeta titulo='Vacaciones' descripcion='Periodos sin disfrutar a la fecha de hoy.' acciones={<Ir href='/prestaciones/vacaciones'>Vacaciones</Ir>}>
              {v ? (
                <Datos
                  columnas={2}
                  items={[
                    { etiqueta: "Periodos pendientes", valor: num(v.periodos) },
                    { etiqueta: "Días por disfrutar", valor: num(v.dias) },
                    { etiqueta: "Último periodo", valor: v.inicioUltimoPeriodo ? `${fecha(v.inicioUltimoPeriodo)} – ${fecha(v.finUltimoPeriodo)}` : "Ninguno" },
                    { etiqueta: "Días sin disfrutar del último periodo", valor: num(v.diasPendientes) },
                    { etiqueta: "Inicio del contrato", valor: fecha(v.inicioContrato) },
                  ]}
                />
              ) : (
                <Aviso tono='info'>{datos.vacaciones.aviso}</Aviso>
              )}
            </Tarjeta>
          </div>
          <Tarjeta
            titulo='Primas, cesantías e intereses liquidados'
            descripcion='Lo asentado en la nómina y lo que está en Prenómina sin asentar.'
            sinPadding={!!movimientos}
            acciones={
              <div className='flex flex-wrap gap-2'>
                <Ir href='/prestaciones/primas'>Primas</Ir>
                <Ir href='/prestaciones/cesantias'>Cesantías</Ir>
                <Ir href='/nomina/simulador'>Simular retiro</Ir>
              </div>
            }>
            {movimientos ? <Tabla densa columnas={COLUMNAS} filas={movimientos.map((m, i) => ({ ...m, i }))} clave={(m) => (m as IMovimientoPrestacion & { i: number }).i} vacio='No tiene primas ni cesantías liquidadas.' /> : <Aviso tono='info'>{datos.movimientos.aviso}</Aviso>}
          </Tarjeta>
          <SaldosPeriodos key={empleado.id} empleadoId={empleado.id} />
        </>
      ) : null}
    </Pagina>
  );
}
