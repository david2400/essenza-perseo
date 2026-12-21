"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineCog6Tooth, HiOutlineExclamationTriangle, HiOutlineLockClosed } from "react-icons/hi2";
import { Aviso, Boton, CeldaPie, Confirmar, Dona, Kpi, MESES, Pagina, Pill, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import {
  archivoPilaServerAction,
  cerrarPilaServerAction,
  consultarPilaServerAction,
  generarPilaServerAction,
  unidadesPilaServerAction,
} from "@/app/[locale]/(protected)/seguridad-social/pila/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAporteEmpleado, IPlanillaPila, IUnidadPila } from "../models/pila.interface";

/** Valor del selector de unidad para la planilla de pasantes (sin unidad de negocio). */
const PASANTES = "pasantes";

type Periodo = { anio: number; mes: number };

const SUBSISTEMAS: { texto: string; valor: (e: IAporteEmpleado) => number }[] = [
  { texto: "Pensión", valor: (e) => e.pension + e.solidaridad + e.subsistencia },
  { texto: "Salud", valor: (e) => e.salud },
  { texto: "Riesgos", valor: (e) => e.riesgos },
  { texto: "Caja", valor: (e) => e.caja },
  { texto: "SENA/ICBF", valor: (e) => e.sena + e.icbf },
];

const totalEmpleado = (e: IAporteEmpleado) => SUBSISTEMAS.reduce((s, x) => s + x.valor(e), 0);
const suma = (filas: IAporteEmpleado[], f: (e: IAporteEmpleado) => number) => filas.reduce((s, e) => s + f(e), 0);
const partes = (v: string): [number, number] => {
  const [a = 0, m = 0] = v.split("-").map(Number);
  return [a, m];
};
const etiquetaPeriodo = (p: Periodo) => `${MESES[p.mes - 1]} ${p.anio}`;

function descargarBase64(nombre: string, base64: string) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Planilla PILA por año, mes y unidad de negocio (o pasantes), como en el PHP:
 * generar la estructura, revisar encabezado y aportes, descargar el plano y cerrar el mes.
 */
export function PilaManager({
  demo = true,
  periodos,
  unidades: unidadesIniciales,
  inicial,
}: {
  demo?: boolean;
  periodos: Periodo[];
  unidades: IUnidadPila[];
  inicial: IPlanillaPila | null;
}) {
  const primero = periodos[0];
  const [periodo, setPeriodo] = React.useState(primero ? `${primero.anio}-${primero.mes}` : "");
  const [unidad, setUnidad] = React.useState(unidadesIniciales[0] ? String(unidadesIniciales[0].id) : PASANTES);
  const [unidades, setUnidades] = React.useState(unidadesIniciales);
  const [planilla, setPlanilla] = React.useState<IPlanillaPila | null>(inicial);
  const [cargando, setCargando] = React.useState(false);
  const [confirmarCierre, setConfirmarCierre] = React.useState(false);

  const [anio, mes] = partes(periodo);
  const unidadId = unidad === PASANTES ? null : Number(unidad);
  const esPasantes = unidadId === null;

  const consultar = async (p = periodo, u = unidad) => {
    if (!p) return;
    const [a, m] = partes(p);
    setCargando(true);
    const r = await ejecutarAccion(() => consultarPilaServerAction(a, m, u === PASANTES ? null : Number(u)));
    setCargando(false);
    setPlanilla(r);
  };

  const refrescarUnidades = async () => {
    const r = await ejecutarAccion(() => unidadesPilaServerAction());
    if (r) setUnidades(r);
  };

  const generar = async () => {
    if (unidadId === null) return;
    setCargando(true);
    const r = await ejecutarAccion(() => generarPilaServerAction(anio, mes, unidadId), "Planilla generada.");
    setCargando(false);
    if (r) {
      setPlanilla(r);
      void refrescarUnidades();
    }
  };

  const cerrar = async () => {
    setConfirmarCierre(false);
    if (unidadId === null) return;
    const r = await ejecutarAccion(() => cerrarPilaServerAction(anio, mes, unidadId), "Mes cerrado.");
    if (r) setPlanilla(r);
  };

  const plano = async () => {
    const r = await ejecutarAccion(() => archivoPilaServerAction(anio, mes, unidadId));
    if (r) descargarBase64(r.nombre, r.base64);
  };

  const filas = planilla?.empleados ?? [];
  const enc = planilla?.encabezado ?? {};
  const totalAportes = suma(filas, totalEmpleado);
  const nombrePeriodo = periodo ? etiquetaPeriodo({ anio, mes }) : "";

  const columnas: Columna<IAporteEmpleado>[] = [
    { id: "ced", titulo: "Cédula", valor: (e) => e.cedula },
    { id: "nom", titulo: "Empleado", valor: (e) => e.nombre },
    { id: "tc", titulo: "Tipo cot.", valor: (e) => e.tipoCotizante },
    { id: "eps", titulo: "EPS", valor: (e) => e.eps },
    { id: "afp", titulo: "AFP", valor: (e) => e.afp },
    { id: "pen", titulo: "Pensión", valor: (e) => e.pension, celda: (e) => cop(e.pension), alinear: "der" },
    { id: "fsp", titulo: "FSP", valor: (e) => e.solidaridad + e.subsistencia, celda: (e) => cop(e.solidaridad + e.subsistencia), alinear: "der" },
    { id: "sal", titulo: "Salud", valor: (e) => e.salud, celda: (e) => cop(e.salud), alinear: "der" },
    { id: "arl", titulo: "Riesgos", valor: (e) => e.riesgos, celda: (e) => cop(e.riesgos), alinear: "der" },
    { id: "ccf", titulo: "Caja", valor: (e) => e.caja, celda: (e) => cop(e.caja), alinear: "der" },
    { id: "par", titulo: "SENA/ICBF", valor: (e) => e.sena + e.icbf, celda: (e) => cop(e.sena + e.icbf), alinear: "der" },
    { id: "tot", titulo: "Total", valor: totalEmpleado, celda: (e) => cop(totalEmpleado(e)), alinear: "der" },
  ];

  const estado = !planilla?.generada ? (
    <Pill tono='advertencia'>Sin generar</Pill>
  ) : planilla.cerrada ? (
    <Pill tono='exito'>Cerrada</Pill>
  ) : (
    <Pill tono='info'>Abierta</Pill>
  );

  return (
    <Pagina
      eyebrow='Seguridad social'
      titulo='Aportes PILA'
      descripcion='Planilla integrada de aportes por periodo y unidad de negocio. Los pasantes se liquidan en planilla aparte.'
      demo={demo}
      acciones={
        <>
          <Boton icono={HiOutlineArrowDownTray} disabled={!planilla?.generada || cargando} onClick={plano}>
            Descargar plano
          </Boton>
          <Boton icono={HiOutlineLockClosed} disabled={esPasantes || !planilla?.generada || planilla.cerrada || cargando} onClick={() => setConfirmarCierre(true)}>
            Cerrar mes
          </Boton>
          <Boton variante='primario' icono={HiOutlineCog6Tooth} disabled={esPasantes || !periodo || !!planilla?.cerrada || cargando} onClick={generar}>
            {planilla?.generada ? "Regenerar" : "Generar"}
          </Boton>
        </>
      }>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Selector
            aria-label='Periodo'
            className='w-48'
            value={periodo}
            onChange={(e) => (setPeriodo(e.target.value), void consultar(e.target.value))}
            opciones={periodos.length ? periodos.map((p) => ({ valor: `${p.anio}-${p.mes}`, texto: etiquetaPeriodo(p) })) : [{ valor: "", texto: "Sin periodos abiertos" }]}
          />
          <Selector
            aria-label='Unidad de negocio'
            className='w-72'
            value={unidad}
            onChange={(e) => (setUnidad(e.target.value), void consultar(periodo, e.target.value))}
            opciones={[...unidades.map((u) => ({ valor: String(u.id), texto: `${u.nombre}${u.generada ? " ✓" : ""}` })), { valor: PASANTES, texto: "Pasantes" }]}
          />
          {estado}
          {cargando && <span className='text-sm text-slate-500'>Consultando…</span>}
        </div>
      </Tarjeta>

      {esPasantes && (
        <Aviso tono='info' titulo='Planilla de pasantes'>
          La planilla de pasantes se arma con el encabezado de pasantes del periodo; no se genera ni se cierra por unidad de negocio.
        </Aviso>
      )}

      {!!planilla?.advertencias.length && (
        <Aviso tono='advertencia' icono={HiOutlineExclamationTriangle} titulo={`${num(planilla.advertencias.length)} advertencias de la generación`}>
          <ul className='list-disc space-y-1 pl-5'>
            {planilla.advertencias.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </Aviso>
      )}

      {!planilla?.generada ? (
        <Tarjeta>
          <p className='py-10 text-center text-sm text-slate-500'>
            {esPasantes ? "No hay información de pasantes para este periodo." : "La planilla de esta unidad aún no se ha generado para el periodo. Use «Generar»."}
          </p>
        </Tarjeta>
      ) : (
        <>
          <div className='grid gap-4 lg:grid-cols-[1fr_22rem]'>
            <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
              <Kpi etiqueta='Razón social' valor={enc.razon_social || "—"} detalle={enc.tipo_planilla ? `Planilla tipo ${enc.tipo_planilla}` : undefined} />
              <Kpi etiqueta='Empleados' valor={num(Number(enc.nro_total_empleados ?? filas.length))} detalle={`${num(filas.length)} con aportes`} />
              <Kpi etiqueta='Valor nómina' valor={cop(Number(enc.valor_total_nomina ?? 0))} />
              {SUBSISTEMAS.slice(0, 2).map((s) => (
                <Kpi key={s.texto} etiqueta={s.texto} valor={cop(suma(filas, s.valor))} />
              ))}
              <Kpi etiqueta='Total aportes' valor={cop(totalAportes)} tono='exito' />
            </div>
            <Tarjeta titulo='Distribución'>
              <Dona titulo='Aportes por subsistema' items={SUBSISTEMAS.map((s) => ({ texto: s.texto, valor: suma(filas, s.valor) }))} />
            </Tarjeta>
          </div>
          <Tarjeta titulo={`Aportes por empleado · ${nombrePeriodo}`}>
            <Tabla
              columnas={columnas}
              filas={filas}
              clave={(e) => String(e.empleadoId)}
              exportar={`pila-${anio}-${mes}-${unidad}`}
              densa
              porPagina={50}
              pie={
                <tr>
                  <CeldaPie colSpan={5}>Total</CeldaPie>
                  <CeldaPie alinear='der'>{cop(suma(filas, (e) => e.pension))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(suma(filas, (e) => e.solidaridad + e.subsistencia))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(suma(filas, (e) => e.salud))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(suma(filas, (e) => e.riesgos))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(suma(filas, (e) => e.caja))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(suma(filas, (e) => e.sena + e.icbf))}</CeldaPie>
                  <CeldaPie alinear='der'>{cop(totalAportes)}</CeldaPie>
                </tr>
              }
            />
          </Tarjeta>
        </>
      )}

      <Confirmar
        abierto={confirmarCierre}
        alCambiar={setConfirmarCierre}
        titulo='Cerrar mes PILA'
        mensaje={`Se cerrará ${nombrePeriodo || "el periodo"} para la unidad seleccionada. Después no se podrá regenerar la planilla.`}
        textoAccion='Cerrar mes'
        alConfirmar={cerrar}
      />
    </Pagina>
  );
}
