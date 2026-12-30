"use client";

import * as React from "react";
import { HiOutlineCog6Tooth, HiOutlineLockClosed, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Aviso, Boton, Campo, Confirmar, Entrada, GrillaKpi, Kpi, Pagina, PanelLateral, Pill, TablaReporte, Tarjeta, cop, notificar, num, Indicacion } from "@/components/perseo";
import {
  cerrarEstadisticaServerAction,
  detalleEstadisticaServerAction,
  estadisticaCerradaServerAction,
  generarEstadisticaServerAction,
  parametrosEstadisticaServerAction,
  reporteEstadisticaServerAction,
} from "@/app/[locale]/(protected)/informes/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { hoy, n } from "@/modules/informes/compartido/utiles";
import type { IParametrosEstadistica, ITablaReporte } from "../models/funcionarios.interface";

const aLista = (v: string) => v.split(/[\s,;]+/).map(Number).filter((x) => Number.isInteger(x) && x > 0);
const aTexto = (xs: number[]) => xs.join(", ");

/**
 * Estadística 2005A del DANE (ReporteFuncionario::estadistica del PHP): con los conceptos de salario y de
 * prestaciones se genera el periodo, se consulta consolidada por centro, vinculación, sexo y nivel, y se cierra.
 */
export function EstadisticaFuncionariosManager({ demo = true }: { demo?: boolean }) {
  const [desde, setDesde] = React.useState(`${hoy.getFullYear()}-01-01`);
  const [hasta, setHasta] = React.useState(`${hoy.getFullYear()}-${hoy.getMonth() + 1 >= 7 ? "06-30" : "03-31"}`);
  const [salario, setSalario] = React.useState("");
  const [prestacional, setPrestacional] = React.useState("");
  const [bonificaciones, setBonificaciones] = React.useState("");
  const [tabla, setTabla] = React.useState<ITablaReporte | null>(null);
  const [cerrada, setCerrada] = React.useState<boolean | null>(null);
  const [detalle, setDetalle] = React.useState<{ titulo: string; tabla: ITablaReporte } | null>(null);
  const [confirmar, setConfirmar] = React.useState<"generar" | "cerrar" | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  React.useEffect(() => {
    void parametrosEstadisticaServerAction().then((r) => {
      if (!r.success) return;
      setSalario(aTexto(r.data.salario));
      setPrestacional(aTexto(r.data.prestacional));
      setBonificaciones(aTexto(r.data.bonificaciones));
    });
  }, []);

  const validar = () => {
    // Mismas validaciones que el backend (checkRange, igual que el PHP).
    if (!desde || !hasta) return notificar("Debe indicar fecha inicial y final", "error"), false;
    if (desde.slice(0, 7) === hasta.slice(0, 7)) return notificar("Debe seleccionar un mes diferente", "error"), false;
    if (desde.slice(0, 4) !== hasta.slice(0, 4)) return notificar("El reporte debe ser del mismo año", "error"), false;
    return true;
  };
  const buscar = async () => {
    if (!validar()) return;
    setOcupado(true);
    const [t, c] = await Promise.all([ejecutarAccion(() => reporteEstadisticaServerAction(desde, hasta)), ejecutarAccion(() => estadisticaCerradaServerAction(desde, hasta))]);
    setOcupado(false);
    setTabla(t);
    setCerrada(c);
  };
  const ejecutarConfirmacion = async () => {
    const c = confirmar;
    setConfirmar(null);
    setOcupado(true);
    if (c === "generar") {
      const p: IParametrosEstadistica = { salario: aLista(salario), prestacional: aLista(prestacional), bonificaciones: aLista(bonificaciones) };
      const filas = await ejecutarAccion(() => generarEstadisticaServerAction(desde, hasta, p));
      if (filas !== null) notificar(`Estadística generada: ${num(filas)} funcionario(s).`);
    } else if (c === "cerrar") {
      const r = await ejecutarAccion(() => cerrarEstadisticaServerAction(desde, hasta), "Estadística cerrada.");
      if (r !== null) setCerrada(true);
    }
    setOcupado(false);
    await buscar();
  };
  const abrirDetalle = async (f: Record<string, unknown>) => {
    const r = await ejecutarAccion(() => detalleEstadisticaServerAction({ desde, hasta, centro: n(f.centro), subcentro: n(f.subcentro), tipoVinculacion: String(f.tipo_vinculacion ?? ""), sexo: String(f.sexo ?? ""), nivel: n(f.nivel_remuneracion) }));
    if (r) setDetalle({ titulo: `Centro ${String(f.centro)} · ${String(f.tipo_vinculacion)} · ${String(f.sexo)} · nivel ${String(f.nivel_remuneracion)}`, tabla: r });
  };

  const personas = tabla?.filas.reduce((s, f) => s + n(f.personas), 0) ?? 0;
  const salarios = tabla?.filas.reduce((s, f) => s + n(f.vlr_salario), 0) ?? 0;
  const prestaciones = tabla?.filas.reduce((s, f) => s + n(f.vlr_prestacion), 0) ?? 0;

  return (
    <Pagina eyebrow='Informes' titulo='Estadística 2005A' descripcion='Personal ocupado y remuneraciones por centro, vinculación, sexo y nivel salarial.' demo={demo}>
      <Tarjeta titulo='Parámetros' descripcion='Ids de concepto del legado separados por coma.'>
        <div className='grid gap-3 lg:grid-cols-3'>
          <Campo etiqueta='Conceptos de salario' htmlFor='es-sal'>
            <Entrada id='es-sal' value={salario} onChange={(e) => setSalario(e.target.value)} />
          </Campo>
          <Campo etiqueta='Conceptos de prestaciones legales' htmlFor='es-pre'>
            <Entrada id='es-pre' value={prestacional} onChange={(e) => setPrestacional(e.target.value)} />
          </Campo>
          <Campo etiqueta='Conceptos de prestaciones extralegales' htmlFor='es-bon' ayuda='Se guardan, pero el cálculo usa siempre los conceptos 94, 95 y 96, como el procedimiento del PHP.'>
            <Entrada id='es-bon' value={bonificaciones} onChange={(e) => setBonificaciones(e.target.value)} />
          </Campo>
        </div>
        <div className='mt-4 flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Fecha inicial' htmlFor='es-desde' className='w-44'>
            <Entrada id='es-desde' type='date' value={desde} onChange={(e) => setDesde(e.target.value)} />
          </Campo>
          <Campo etiqueta='Fecha final' htmlFor='es-hasta' className='w-44'>
            <Entrada id='es-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
          <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => validar() && setConfirmar("generar")} disabled={ocupado || cerrada === true}>
            Generar
          </Boton>
          <Boton variante='secundario' icono={HiOutlineLockClosed} onClick={() => validar() && setConfirmar("cerrar")} disabled={ocupado || cerrada === true}>
            Cerrar estadística
          </Boton>
          {cerrada !== null ? <Pill tono={cerrada ? "neutro" : "advertencia"}>{cerrada ? "Cerrada" : "Abierta"}</Pill> : null}
        </div>
      </Tarjeta>

      {tabla || ocupado ? null : (
        <Indicacion titulo='Consulte la estadística' className='mt-4'>
          Indique la fecha inicial y la final. Buscar muestra la estadística ya generada y Generar la crea.
        </Indicacion>
      )}
      {tabla ? (
        <div className='mt-4 space-y-4'>
          {tabla.filas.length ? (
            <GrillaKpi columnas={3}>
              <Kpi etiqueta='Personas' valor={num(personas)} />
              <Kpi etiqueta='Salarios' valor={cop(salarios)} />
              <Kpi etiqueta='Prestaciones' valor={cop(prestaciones)} />
            </GrillaKpi>
          ) : (
            <Aviso tono='advertencia'>No hay estadística generada para el periodo. Use Generar.</Aviso>
          )}
          <Tarjeta titulo={tabla.titulo} descripcion='Pulse una fila para ver los funcionarios y conceptos.' sinPadding>
            <TablaReporte tabla={tabla} sinTarjeta exportar={`estadistica-2005a-${desde}-${hasta}`} alSeleccionar={(f) => void abrirDetalle(f)} />
          </Tarjeta>
        </div>
      ) : null}

      <PanelLateral abierto={detalle !== null} alCambiar={(v) => !v && setDetalle(null)} titulo='Detalle estadística' descripcion={detalle?.titulo} ancho='xl'>
        {detalle ? <TablaReporte tabla={detalle.tabla} sinTarjeta exportar='estadistica-2005a-detalle' /> : null}
      </PanelLateral>

      <Confirmar abierto={confirmar === "generar"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Generar estadística' mensaje='Se recalcula la estadística del periodo con los conceptos indicados (reemplaza el borrador).' textoAccion='Generar' alConfirmar={ejecutarConfirmacion} />
      <Confirmar abierto={confirmar === "cerrar"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Cerrar estadística' mensaje='Después del cierre la estadística del periodo solo se puede consultar.' textoAccion='Cerrar' alConfirmar={ejecutarConfirmacion} />
    </Pagina>
  );
}
