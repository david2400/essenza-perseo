"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineChartBar, HiOutlineCog6Tooth, HiOutlineLockClosed, HiOutlineMagnifyingGlass, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, Campo, Confirmar, Datos, GrillaKpi, Kpi, MESES, Pagina, PanelLateral, Selector, Tabla, TablasReporte, Tarjeta, cop, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import {
  archivoCesantiasFondoServerAction,
  archivoTransferenciaServerAction,
  borrarBorradoresTransferenciaServerAction,
  cerrarCesantiasFondoServerAction,
  cerrarTransferenciaServerAction,
  consultarCesantiasFondoServerAction,
  consultarTransferenciaServerAction,
  encabezadosTransferenciaMesServerAction,
  generarCesantiasFondoServerAction,
  generarTransferenciaServerAction,
  monitorTransferenciaServerAction,
} from "@/app/[locale]/(protected)/archivos/transferencias/actions";
import { descargarBase64 } from "@/modules/shared/utils/descarga";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type {
  IEncabezadoTransferenciaMes,
  IErrorSalida,
  ILineaFondoCesantias,
  ILineaTransferencia,
  IResultadoFondoCesantias,
  IResultadoTransferencia,
  ITablaReporte,
  PeriodoTransferencia,
} from "../models/transferencias.interface";

const hoy = new Date();
const ANIOS = Array.from({ length: 5 }, (_, i) => String(hoy.getFullYear() - i));
const PERIODOS: { valor: PeriodoTransferencia; texto: string }[] = [
  { valor: "1", texto: "1 (primera quincena)" },
  { valor: "2", texto: "2 (segunda quincena)" },
  { valor: "0", texto: "Prima" },
  { valor: "99", texto: "Liquidaciones" },
  { valor: "C", texto: "Cesantías" },
];
const textoPeriodo = (p: number) => (p === 0 ? "Prima" : p === 99 ? "Liquidaciones" : String(p));
const etiqueta = (k: string) => k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

type Confirmacion = "cerrar" | "borrar" | null;

/**
 * Estructura de transferencias (ArchivosPlanos del PHP, origen transferencias y cesantías): por año, mes, periodo y
 * unidad de pago se consulta o genera, se revisa el encabezado y el detallado, se descarga el plano y se cierra.
 */
export function TransferenciasManager({ demo = true, unidades }: { demo?: boolean; unidades: { valor: string; texto: string }[] }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [periodo, setPeriodo] = React.useState<PeriodoTransferencia>("1");
  const [unidad, setUnidad] = React.useState("");
  const [resultado, setResultado] = React.useState<IResultadoTransferencia | null>(null);
  const [fondo, setFondo] = React.useState<IResultadoFondoCesantias | null>(null);
  const [generadasMes, setGeneradasMes] = React.useState<IEncabezadoTransferenciaMes[] | null>(null);
  const [monitor, setMonitor] = React.useState<ITablaReporte[] | null>(null);
  const [confirmar, setConfirmar] = React.useState<Confirmacion>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const cesantias = periodo === "C";
  const a = Number(anio);
  const m = Number(mes);
  const p = Number(periodo);
  const u = Number(unidad);
  const filtroCompleto = () => {
    if (!anio || !mes || !periodo || !unidad) {
      notificar("Seleccione año, mes, período y unidad de pago", "error");
      return false;
    }
    return true;
  };

  const limpiar = () => {
    setResultado(null);
    setFondo(null);
  };
  const cargarGeneradas = async () => {
    const r = await encabezadosTransferenciaMesServerAction(a, m);
    setGeneradasMes(r.success ? r.data : null);
  };

  const procesar = async (accion: "C" | "G") => {
    if (!filtroCompleto()) return;
    setOcupado(true);
    limpiar();
    if (cesantias) {
      const r = await ejecutarAccion(() => (accion === "G" ? generarCesantiasFondoServerAction(a, m, u) : consultarCesantiasFondoServerAction(a, u)), accion === "G" ? "Estructura de cesantías generada." : undefined);
      setFondo(r);
    } else {
      const r = await ejecutarAccion(() => (accion === "G" ? generarTransferenciaServerAction(a, m, p, u) : consultarTransferenciaServerAction(a, m, p, u)));
      setResultado(r);
      if (r && accion === "G" && !r.cerrado && r.errores.length === 0) notificar("Estructura de transferencias generada.");
      void cargarGeneradas();
    }
    setOcupado(false);
  };

  const descargar = async () => {
    const r = await ejecutarAccion(() => (cesantias ? archivoCesantiasFondoServerAction(a, u) : archivoTransferenciaServerAction(a, m, p, u)));
    if (r) descargarBase64(r.nombre, r.base64);
  };

  const ejecutarConfirmacion = async () => {
    const c = confirmar;
    setConfirmar(null);
    if (c === "cerrar") {
      const ok = await ejecutarAccion(() => (cesantias ? cerrarCesantiasFondoServerAction(a) : cerrarTransferenciaServerAction(a, m, p, u)), "Cierre ok, después del cierre los datos solo pueden ser consultados.");
      if (ok !== null) void procesar("C");
    } else if (c === "borrar") {
      const n = await ejecutarAccion(() => borrarBorradoresTransferenciaServerAction(a, m, p));
      if (n !== null) {
        notificar(n ? `Se eliminaron ${num(n)} registro(s) del borrador.` : "No había borrador para eliminar.");
        limpiar();
        void cargarGeneradas();
      }
    }
  };

  const verMonitor = async () => {
    if (!filtroCompleto()) return;
    const r = await ejecutarAccion(() => monitorTransferenciaServerAction(a, m, p, u));
    if (r) setMonitor(r);
  };

  const hayDatos = (resultado?.lineas.length ?? 0) > 0 || (fondo?.lineas.length ?? 0) > 0;
  const cerrado = resultado?.cerrado || fondo?.cerrado;

  return (
    <Pagina eyebrow='Archivos planos' titulo='Estructura de transferencias' descripcion='Plano de pago de nómina, prima, liquidaciones y cesantías por unidad de pago.' demo={demo}>
      <Tarjeta sinPadding>
        <div className='grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[8rem_10rem_13rem_1fr_auto_auto] lg:items-end'>
          <Campo etiqueta='Año' htmlFor='tr-anio'>
            <Selector id='tr-anio' value={anio} onChange={(e) => (setAnio(e.target.value), limpiar())} opciones={ANIOS} />
          </Campo>
          <Campo etiqueta='Mes' htmlFor='tr-mes'>
            <Selector id='tr-mes' value={mes} onChange={(e) => (setMes(e.target.value), limpiar())} opciones={MESES.map((x, i) => ({ valor: String(i + 1), texto: x }))} />
          </Campo>
          <Campo etiqueta='Período' htmlFor='tr-per'>
            <Selector id='tr-per' value={periodo} onChange={(e) => (setPeriodo(e.target.value as PeriodoTransferencia), limpiar())} opciones={PERIODOS} />
          </Campo>
          <Campo etiqueta='Unidad de pago' htmlFor='tr-uni'>
            <Selector id='tr-uni' value={unidad} vacio='Seleccione' onChange={(e) => (setUnidad(e.target.value), limpiar())} opciones={unidades} />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={() => void procesar("C")} disabled={ocupado}>
            Consultar
          </Boton>
          <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => void procesar("G")} disabled={ocupado}>
            Generar
          </Boton>
        </div>
        <div className='flex flex-wrap gap-2 border-t px-4 py-3'>
          <Boton variante='secundario' icono={HiOutlineArrowDownTray} onClick={descargar} disabled={!hayDatos || fondo?.duplicados}>
            Descargar plano
          </Boton>
          <Boton variante='secundario' icono={HiOutlineLockClosed} onClick={() => filtroCompleto() && setConfirmar("cerrar")} disabled={ocupado}>
            Cerrar
          </Boton>
          {!cesantias ? (
            <Boton variante='secundario' icono={HiOutlineChartBar} onClick={verMonitor}>
              Monitor
            </Boton>
          ) : null}
          {periodo === "1" || periodo === "2" ? (
            <Boton variante='peligro' icono={HiOutlineTrash} onClick={() => setConfirmar("borrar")}>
              Eliminar borrador transferencia
            </Boton>
          ) : null}
        </div>
      </Tarjeta>

      {cerrado ? <Aviso tono='info' titulo='Mes cerrado' icono={HiOutlineLockClosed} className='mt-4'>Solo se puede consultar.</Aviso> : null}

      {resultado || fondo || ocupado ? null : (
        <Indicacion titulo='Consulte una estructura' className='mt-4'>
          Elija el año, el mes, el período y la unidad de pago. Consultar muestra lo ya generado y Generar crea la estructura.
        </Indicacion>
      )}
      {resultado ? <ResultadoTransferencia r={resultado} /> : null}
      {fondo ? <ResultadoFondo r={fondo} /> : null}

      {generadasMes && generadasMes.length > 0 && !cesantias ? (
        <Tarjeta titulo={`Transferencias generadas en ${MESES[m - 1]} ${anio}`} sinPadding className='mt-4'>
          <Tabla
            densa
            columnas={[
              { id: "u", titulo: "Unidad", valor: (f) => f.unidad },
              { id: "p", titulo: "Período", valor: (f) => f.periodo, celda: (f) => textoPeriodo(f.periodo) },
              { id: "al", titulo: "Alcance", valor: (f) => f.alcance },
              { id: "e", titulo: "Empleados", valor: (f) => f.empleados, celda: (f) => num(f.empleados), alinear: "der" },
              { id: "t", titulo: "Valor", valor: (f) => f.total, celda: (f) => cop(f.total), alinear: "der" },
            ] as Columna<IEncabezadoTransferenciaMes>[]}
            filas={generadasMes}
            clave={(f) => `${f.unidadId}-${f.periodo}-${f.alcance}`}
          />
        </Tarjeta>
      ) : null}

      <PanelLateral abierto={monitor !== null} alCambiar={(v) => !v && setMonitor(null)} titulo='Monitor de transferencias' descripcion={`${MESES[m - 1]} ${anio} · período ${textoPeriodo(p)}`} ancho='xl'>
        {monitor ? <TablasReporte tablas={monitor} /> : null}
      </PanelLateral>

      <Confirmar
        abierto={confirmar === "cerrar"}
        alCambiar={(v) => !v && setConfirmar(null)}
        titulo={cesantias ? "Cerrar cesantías" : "Cerrar transferencias"}
        mensaje={cesantias ? `Se cierra el plano de cesantías de ${anio} para todas las unidades. Después del cierre los datos solo pueden ser consultados.` : "Después del cierre los datos solo pueden ser consultados."}
        textoAccion='Cerrar'
        alConfirmar={ejecutarConfirmacion}
      />
      <Confirmar
        abierto={confirmar === "borrar"}
        alCambiar={(v) => !v && setConfirmar(null)}
        titulo='Eliminar borrador de transferencia'
        mensaje={`Se eliminan los registros en borrador de nómina de ${MESES[m - 1]} ${anio}, período ${periodo}, de todas las unidades.`}
        textoAccion='Eliminar'
        variante='peligro'
        alConfirmar={ejecutarConfirmacion}
      />
    </Pagina>
  );
}

function TablaErrores({ errores }: { errores: IErrorSalida[] }) {
  return (
    <Tarjeta titulo='Errores generados en el procesamiento' descripcion='No se generó la estructura: corrija estos casos y vuelva a generar.' sinPadding className='mt-4'>
      <Tabla
        densa
        columnas={[
          { id: "e", titulo: "Error", valor: (f) => f.error },
          { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
          { id: "n", titulo: "Nombre", valor: (f) => f.nombre },
          { id: "v", titulo: "Valor", valor: (f) => f.valor },
        ] as Columna<IErrorSalida>[]}
        filas={errores}
        clave={(f) => `${f.empleadoId}-${f.error}`}
        exportar='errores-transferencia'
      />
    </Tarjeta>
  );
}

function ResultadoTransferencia({ r }: { r: IResultadoTransferencia }) {
  if (r.errores.length) return <TablaErrores errores={r.errores} />;
  if (r.lineas.length === 0) return <Aviso tono='advertencia' className='mt-4'>No hay estructura para el filtro seleccionado. Use Generar para crearla.</Aviso>;
  const columnas: Columna<ILineaTransferencia>[] = [
    { id: "r", titulo: "Referencia", valor: (f) => f.referencia, celda: (f) => <span className='font-mono text-xs'>{f.referencia}</span> },
    { id: "ti", titulo: "Tipo id.", valor: (f) => f.tipoIdentificacion },
    { id: "c", titulo: "Cuenta", valor: (f) => f.cuenta, celda: (f) => <span className='font-mono text-xs'>{f.cuenta}</span> },
    { id: "tc", titulo: "Tipo cta.", valor: (f) => f.tipoCuenta },
    { id: "b", titulo: "Banco", valor: (f) => f.banco },
    { id: "cl", titulo: "Clase", valor: (f) => f.clase },
    { id: "v", titulo: "Valor", valor: (f) => f.valor, celda: (f) => cop(f.valor), alinear: "der" },
  ];
  return (
    <>
      <div className='mt-4'>
        <GrillaKpi columnas={2}>
          <Kpi etiqueta='Cantidad' valor={num(r.empleados)} detalle='Registros de la estructura' />
          <Kpi etiqueta='Valor total' valor={cop(r.total)} tono='primario' />
        </GrillaKpi>
      </div>
      {r.encabezado ? (
        <Tarjeta titulo='Encabezado' className='mt-4'>
          <Datos columnas={4} items={Object.entries(r.encabezado).map(([k, v]) => ({ etiqueta: etiqueta(k), valor: <span className='font-mono text-xs'>{v || "—"}</span> }))} />
        </Tarjeta>
      ) : null}
      <Tarjeta titulo='Detallado' sinPadding className='mt-4'>
        <Tabla densa columnas={columnas} filas={r.lineas} clave={(f) => `${f.empleadoId}-${f.clase}-${f.cuenta}`} buscar exportar='transferencias-detallado' porPagina={25} />
      </Tarjeta>
    </>
  );
}

function ResultadoFondo({ r }: { r: IResultadoFondoCesantias }) {
  if (r.duplicados) return <Aviso tono='peligro' titulo='Cesantías duplicadas' className='mt-4'>Hay cesantías duplicadas en 2020: no se puede sacar el plano hasta depurarlas.</Aviso>;
  if (r.lineas.length === 0) return <Aviso tono='advertencia' className='mt-4'>No hay estructura de cesantías para el filtro seleccionado. Use Generar para crearla.</Aviso>;
  const total = r.lineas.reduce((s, l) => s + l.aporte, 0);
  const columnas: Columna<ILineaFondoCesantias>[] = [
    { id: "td", titulo: "Tipo doc.", valor: (f) => f.tipoDocumento },
    { id: "c", titulo: "Documento", valor: (f) => f.cedula },
    { id: "n", titulo: "Nombre", valor: (f) => f.nombre },
    { id: "s", titulo: "Salario", valor: (f) => f.salario, celda: (f) => cop(f.salario), alinear: "der" },
    { id: "a", titulo: "Aporte", valor: (f) => f.aporte, celda: (f) => cop(f.aporte), alinear: "der" },
    { id: "f", titulo: "Fondo", valor: (f) => f.fondo },
  ];
  return (
    <>
      <div className='mt-4'>
        <GrillaKpi columnas={2}>
          <Kpi etiqueta='Cantidad' valor={num(r.lineas.length)} detalle='Funcionarios en el plano' />
          <Kpi etiqueta='Valor total' valor={cop(total)} tono='primario' />
        </GrillaKpi>
      </div>
      <Tarjeta titulo='Detallado cesantías' sinPadding className='mt-4'>
        <Tabla densa columnas={columnas} filas={r.lineas} clave={(f) => `${f.empleadoId}-${f.fondo}`} buscar exportar='cesantias-fondos' porPagina={25} />
      </Tarjeta>
    </>
  );
}
