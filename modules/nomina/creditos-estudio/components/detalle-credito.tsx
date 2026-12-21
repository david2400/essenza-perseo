"use client";

import * as React from "react";
import { HiOutlineBanknotes, HiOutlineCalculator, HiOutlineNoSymbol } from "react-icons/hi2";
import { AreaTexto, Boton, Campo, Confirmar, Datos, Entrada, PanelLateral, Pestanas, PestanaContenido, Pill, Tabla, cop, fecha, notificar, type Columna } from "@/components/perseo";
import { abonarCreditoServerAction, cancelarCreditoServerAction, detalleCreditoServerAction, planAbonoCreditoServerAction } from "@/app/[locale]/(protected)/nomina/creditos-estudio/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { MODALIDADES } from "./nuevo-credito";
import { PlanCredito } from "./plan-credito";
import type { IAbonoCredito, ICreditoActivo, IDetalleCreditoEstudio, IPlanCredito, ModalidadCredito } from "../models/credito.interface";

type Cuota = IDetalleCreditoEstudio["cuotas"][number];
type Abono = IDetalleCreditoEstudio["abonos"][number];

const ESTADOS_NOVEDAD: Record<string, { texto: string; tono: "exito" | "advertencia" | "neutro" | "peligro" | "info" }> = {
  P: { texto: "Pendiente", tono: "advertencia" },
  A: { texto: "Aplicada", tono: "info" },
  L: { texto: "Liquidada", tono: "exito" },
  C: { texto: "Cruzada", tono: "neutro" },
  T: { texto: "Tesorería", tono: "neutro" },
  I: { texto: "Anulada", tono: "peligro" },
};
const estadoNovedad = (e: string) => ESTADOS_NOVEDAD[e] ?? { texto: e || "—", tono: "neutro" as const };
const textoModalidad = (m: string) => MODALIDADES.find((x) => x.valor === m)?.texto ?? m;

const colCuotas: Columna<Cuota>[] = [
  { id: "fecha", titulo: "Fecha", valor: (c) => c.fecha, celda: (c) => fecha(c.fecha) },
  { id: "aplica", titulo: "Aplica en", valor: (c) => (c.aplicaEn === "P" || c.aplicaEn === "PR" ? "Prima" : "Nómina") },
  { id: "concepto", titulo: "Concepto", valor: (c) => c.concepto ?? "" },
  { id: "valor", titulo: "Valor", valor: (c) => c.valor, celda: (c) => cop(c.valor), alinear: "der" },
  { id: "saldo", titulo: "Saldo", valor: (c) => c.saldo, celda: (c) => cop(c.saldo), alinear: "der" },
  { id: "estado", titulo: "Estado", valor: (c) => estadoNovedad(c.estado).texto, celda: (c) => <Pill tono={estadoNovedad(c.estado).tono}>{estadoNovedad(c.estado).texto}</Pill> },
];
const colAbonos: Columna<Abono>[] = [
  { id: "fecha", titulo: "Fecha", valor: (a) => a.fecha, celda: (a) => fecha(a.fecha) },
  { id: "valor", titulo: "Capital", valor: (a) => a.valor, celda: (a) => cop(a.valor), alinear: "der" },
  { id: "interes", titulo: "Interés", valor: (a) => a.interes, celda: (a) => cop(a.interes), alinear: "der" },
  { id: "total", titulo: "Total", valor: (a) => a.total, celda: (a) => cop(a.total), alinear: "der" },
];

/** Detalle de un crédito vigente: cuotas en nómina, abonos de tesorería, nuevo abono y anulación. */
export function DetalleCredito({ credito, alCerrar, alCambiar }: { credito: ICreditoActivo | null; alCerrar: () => void; alCambiar: () => void }) {
  const [detalle, setDetalle] = React.useState<IDetalleCreditoEstudio | null>(null);
  const [valor, setValor] = React.useState("");
  const [fechaPago, setFechaPago] = React.useState("");
  const [comprobante, setComprobante] = React.useState("");
  const [observacion, setObservacion] = React.useState("");
  const [plan, setPlan] = React.useState<IPlanCredito | null>(null);
  const [anular, setAnular] = React.useState(false);
  const [ocupado, setOcupado] = React.useState(false);

  React.useEffect(() => {
    setDetalle(null);
    setPlan(null);
    setValor("");
    setFechaPago("");
    setComprobante("");
    setObservacion("");
    if (!credito) return;
    let vigente = true;
    ejecutarAccion(() => detalleCreditoServerAction(credito.creditoId)).then((d) => vigente && setDetalle(d));
    return () => {
      vigente = false;
    };
  }, [credito]);

  if (!credito) return null;

  // El abono reliquida el saldo con los datos del crédito, en cuota fija (liquidar_pago del PHP).
  const abono = (): IAbonoCredito | null => {
    if (!valor) return notificar("Debe ingresar valor pago de abono", "error"), null;
    if (!fechaPago) return notificar("Debe ingresar fecha de abono", "error"), null;
    if (!observacion.trim()) return notificar("Debe ingresar una observación de abono", "error"), null;
    return {
      valor: Number(valor),
      fecha: fechaPago,
      observacion: observacion.trim(),
      comprobante: comprobante ? Number(comprobante) : null,
      modalidad: (credito.modalidad || "S") as ModalidadCredito,
      cuotasSalario: credito.cuotasSalario ?? 0,
      tipoCuota: "F",
      cuotasManuales: [],
    };
  };

  const liquidarAbono = async () => {
    const a = abono();
    if (!a) return;
    setOcupado(true);
    setPlan(await ejecutarAccion(() => planAbonoCreditoServerAction(credito.creditoId, a)));
    setOcupado(false);
  };

  const registrarAbono = async () => {
    const a = abono();
    if (!a) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => abonarCreditoServerAction(credito.creditoId, a), "Abono registrado.");
    setOcupado(false);
    if (r) {
      alCambiar();
      alCerrar();
    }
  };

  const confirmarAnulacion = async () => {
    setAnular(false);
    const r = await ejecutarAccion(() => cancelarCreditoServerAction(credito.creditoId));
    if (r) {
      notificar(r);
      alCambiar();
      alCerrar();
    }
  };

  return (
    <PanelLateral
      abierto
      alCambiar={(v) => !v && alCerrar()}
      ancho='xl'
      titulo={`Crédito #${credito.creditoId}`}
      descripcion={`${credito.tipo} · ${textoModalidad(credito.modalidad)} · saldo ${cop(credito.saldo)}`}
      pie={
        credito.cancelable ? (
          <Boton variante='peligro' icono={HiOutlineNoSymbol} onClick={() => setAnular(true)}>
            Anular crédito
          </Boton>
        ) : null
      }>
      <Datos
        columnas={3}
        items={[
          { etiqueta: "Fecha de solicitud", valor: fecha(credito.fechaSolicitud) },
          { etiqueta: "Beneficiario", valor: credito.beneficiario || "—" },
          { etiqueta: "Tipo de cuota", valor: credito.tipoCuota === "V" ? "Variable" : "Fija" },
          { etiqueta: "Cuotas salario", valor: `${credito.cuotasSalarioPagadas} de ${credito.cuotasSalario ?? 0}` },
          { etiqueta: "Cuotas prima", valor: credito.cuotasPrima ?? 0 },
          { etiqueta: "Primas", valor: `${cop(credito.prima1)} / ${cop(credito.prima2)}` },
          { etiqueta: "Descontado en nómina", valor: cop(credito.descontadoNomina) },
          { etiqueta: "Abonos de tesorería", valor: cop(credito.abonosTesoreria) },
          { etiqueta: "Último pago", valor: fecha(credito.ultimoPago) },
        ]}
      />
      <Pestanas
        className='mt-6'
        defecto='cuotas'
        items={[
          { valor: "cuotas", texto: "Cuotas", conteo: detalle?.cuotas.length },
          { valor: "abonos", texto: "Abonos", conteo: detalle?.abonos.length },
          { valor: "abonar", texto: "Registrar abono" },
        ]}>
        <PestanaContenido valor='cuotas'>
          <Tabla densa columnas={colCuotas} filas={detalle?.cuotas ?? []} clave={(c) => c.novedadId} porPagina={30} vacio={detalle ? "Sin cuotas registradas." : "Cargando…"} />
        </PestanaContenido>
        <PestanaContenido valor='abonos'>
          <Tabla densa columnas={colAbonos} filas={detalle?.abonos ?? []} clave={(a) => `${a.fecha}-${a.total}`} vacio={detalle ? "Sin abonos de tesorería." : "Cargando…"} />
        </PestanaContenido>
        <PestanaContenido valor='abonar'>
          <div className='grid gap-4 sm:grid-cols-3'>
            <Campo etiqueta='Valor del abono' requerido htmlFor='ab-valor'>
              <Entrada id='ab-valor' type='number' min={0} value={valor} onChange={(e) => (setValor(e.target.value), setPlan(null))} />
            </Campo>
            <Campo etiqueta='Fecha de pago' requerido htmlFor='ab-fecha' ayuda="No puede superar el día actual">
              <Entrada id='ab-fecha' type='date' value={fechaPago} onChange={(e) => (setFechaPago(e.target.value), setPlan(null))} />
            </Campo>
            <Campo etiqueta='Nro. comprobante' htmlFor='ab-nro'>
              <Entrada id='ab-nro' type='number' min={0} value={comprobante} onChange={(e) => setComprobante(e.target.value)} />
            </Campo>
            <Campo etiqueta='Observaciones' requerido htmlFor='ab-obs' className='sm:col-span-3'>
              <AreaTexto id='ab-obs' value={observacion} onChange={(e) => setObservacion(e.target.value)} />
            </Campo>
          </div>
          <div className='mt-4 flex justify-end gap-2'>
            <Boton variante='secundario' icono={HiOutlineCalculator} onClick={liquidarAbono} disabled={ocupado}>
              Liquidar abono
            </Boton>
            <Boton variante='primario' icono={HiOutlineBanknotes} onClick={registrarAbono} disabled={!plan || ocupado}>
              Registrar abono
            </Boton>
          </div>
          {plan ? (
            <div className='mt-6 border-t pt-4'>
              <PlanCredito plan={plan} abono />
            </div>
          ) : null}
        </PestanaContenido>
      </Pestanas>
      <Confirmar
        abierto={anular}
        alCambiar={setAnular}
        titulo='Anular crédito'
        mensaje={`Se anularán las cuotas pendientes del crédito #${credito.creditoId}. Solo es posible si no tiene descuentos en nómina ni abonos de tesorería.`}
        textoAccion='Anular'
        variante='peligro'
        alConfirmar={confirmarAnulacion}
      />
    </PanelLateral>
  );
}
