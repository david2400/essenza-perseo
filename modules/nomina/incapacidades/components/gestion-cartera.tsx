"use client";

import * as React from "react";
import { HiOutlineArrowUturnLeft, HiOutlineBanknotes, HiOutlineCheck, HiOutlineEye, HiOutlineMagnifyingGlass, HiOutlineXCircle } from "react-icons/hi2";
import { AreaTexto, Boton, BotonIcono, Campo, Casilla, CeldaPie, Confirmar, Entrada, PanelLateral, Pill, Selector, Tabla, Tarjeta, cop, fecha, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import {
  anularGestionIcServerAction,
  detalleGestionIcServerAction,
  devolverSinPagarIcServerAction,
  gestionIcServerAction,
  pagoGestionIcServerAction,
} from "@/app/[locale]/(protected)/nomina/incapacidades/actions";
import { camposFaltantes, ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ESTADOS_IC, TIPOS_IC, type EstadoIc, type IFiltroGestionIc, type IGestionIc, type IPagoIc, type TipoIc } from "../models/incapacidad.interface";
import { ESTADO_PAGO, opcionesAdmin, useIc } from "./comun";

const debe = (g: IGestionIc) => g.total - g.cobrado;

/** Gestión de cartera IC (consultarCarteraIc, guardarPagoManualGB, devolverCarteraSinPagar, anularGestion del PHP). */
export function GestionCartera() {
  const { administradoras, nombre } = useIc();
  const [f, setF] = React.useState({ estadoIc: "AB" as EstadoIc, eps: "", arl: "", centro: "", subcentro: "", tipo: "1", desde: "", hasta: "" });
  const [consulta, setConsulta] = React.useState<IFiltroGestionIc | null>(null);
  const [filas, setFilas] = React.useState<IGestionIc[] | null>(null);
  const [gestionar, setGestionar] = React.useState<IGestionIc | null>(null);
  const [detalle, setDetalle] = React.useState<IGestionIc | null>(null);
  const [devolver, setDevolver] = React.useState<IGestionIc | null>(null);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  const cargar = React.useCallback(async (filtro: IFiltroGestionIc) => {
    setFilas(await ejecutarAccion(() => gestionIcServerAction(filtro)));
  }, []);
  const consultar = () => {
    if ((f.centro.trim() && !f.subcentro.trim()) || (!f.centro.trim() && f.subcentro.trim())) return notificar("Indique el centro y el subcentro juntos.", "error");
    const filtro: IFiltroGestionIc = { estadoIc: f.estadoIc, eps: f.eps ? [Number(f.eps)] : [], arl: f.arl ? [Number(f.arl)] : [], centro: f.centro, subcentro: f.subcentro, tipo: Number(f.tipo) as TipoIc, desde: f.desde, hasta: f.hasta };
    setConsulta(filtro);
    void cargar(filtro);
  };
  const recargar = () => consulta && cargar(consulta);

  const confirmarDevolucion = async () => {
    if (!devolver) return;
    const r = await ejecutarAccion(() => devolverSinPagarIcServerAction(devolver.novedadId, devolver.empleadoId), "Acción ejecutada con éxito");
    setDevolver(null);
    if (r !== null) await recargar();
  };

  const pagada = consulta?.estadoIc === "PA";
  const columnas: Columna<IGestionIc>[] = [
    { id: "c", titulo: "Cédula", valor: (g) => g.cedula },
    { id: "n", titulo: "Nombre", valor: (g) => nombre(g.empleadoId, g.cedula), celda: (g) => <span className='font-medium text-foreground'>{nombre(g.empleadoId, g.cedula)}</span> },
    { id: "id", titulo: "Id nov", valor: (g) => g.novedadId, alinear: "der" },
    { id: "pp", titulo: "Id nov ppal", valor: (g) => g.novedadPrincipalId ?? "", alinear: "der" },
    { id: "k", titulo: "Tipo INC", valor: (g) => g.clase },
    { id: "o", titulo: "Observación", valor: (g) => g.observacion, celda: (g) => <span className='line-clamp-1'>{g.observacion}</span> },
    { id: "f", titulo: "Inicio – fin INC", valor: (g) => g.inicio || g.inicioReal, celda: (g) => `${fecha(g.inicio || g.inicioReal)} – ${fecha(g.fin || g.finReal)}` },
    { id: "t", titulo: "Valor total", valor: (g) => g.total, celda: (g) => cop(g.total), alinear: "der" },
    { id: "vn", titulo: "Valor nómina", valor: (g) => g.pagadoNomina, celda: (g) => cop(g.pagadoNomina), alinear: "der" },
    { id: "vp", titulo: "Valor pagado", valor: (g) => g.cobrado, celda: (g) => cop(g.cobrado), alinear: "der" },
    { id: "vd", titulo: "Valor debe", valor: (g) => debe(g), celda: (g) => <span className={debe(g) > 0 ? "font-medium text-foreground" : ""}>{cop(debe(g))}</span>, alinear: "der" },
    { id: "eps", titulo: "EPS", valor: (g) => g.eps },
    { id: "arl", titulo: "ARL", valor: (g) => g.arl },
    { id: "ce", titulo: "Centro", valor: (g) => g.centro },
    { id: "sc", titulo: "Subcentro", valor: (g) => g.subcentro },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (g) => (
        <div className='flex justify-end gap-1'>
          {!pagada ? <BotonIcono icono={HiOutlineBanknotes} etiqueta='Gestionar cartera' onClick={() => setGestionar(g)} /> : null}
          {pagada && g.novedadPrincipalId === null ? <BotonIcono icono={HiOutlineArrowUturnLeft} etiqueta='Devolver a cartera sin pagar' tono='peligro' onClick={() => setDevolver(g)} /> : null}
          {consulta?.tipo !== 4 ? <BotonIcono icono={HiOutlineEye} etiqueta='Detalle de gestiones' onClick={() => setDetalle(g)} /> : null}
        </div>
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <Tarjeta titulo='Gestión de cartera IC'>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          <Campo etiqueta='Estado IC' htmlFor='gc-estado' requerido>
            <Selector id='gc-estado' opciones={ESTADOS_IC} value={f.estadoIc} onChange={(e) => set("estadoIc", e.target.value)} />
          </Campo>
          <Campo etiqueta='Tipo incapacidad' htmlFor='gc-tipo' requerido>
            <Selector id='gc-tipo' opciones={TIPOS_IC.map((t) => ({ valor: String(t.valor), texto: t.texto }))} value={f.tipo} onChange={(e) => set("tipo", e.target.value)} />
          </Campo>
          <Campo etiqueta='EPS' htmlFor='gc-eps'>
            <Selector id='gc-eps' opciones={opcionesAdmin(administradoras.filter((a) => a.tipo === "EPS"))} vacio='Todas' value={f.eps} onChange={(e) => set("eps", e.target.value)} />
          </Campo>
          <Campo etiqueta='ARL' htmlFor='gc-arl'>
            <Selector id='gc-arl' opciones={opcionesAdmin(administradoras.filter((a) => a.tipo === "ARL"))} vacio='Todas' value={f.arl} onChange={(e) => set("arl", e.target.value)} />
          </Campo>
          <Campo etiqueta='Centro' htmlFor='gc-centro' ayuda='Código; se filtra junto con el subcentro.'>
            <Entrada id='gc-centro' value={f.centro} onChange={(e) => set("centro", e.target.value)} />
          </Campo>
          <Campo etiqueta='Subcentro' htmlFor='gc-sub'>
            <Entrada id='gc-sub' value={f.subcentro} onChange={(e) => set("subcentro", e.target.value)} />
          </Campo>
          <Campo etiqueta='Fecha inicial desde' htmlFor='gc-desde'>
            <Entrada id='gc-desde' type='date' value={f.desde} onChange={(e) => set("desde", e.target.value)} />
          </Campo>
          <Campo etiqueta='Fecha inicial hasta' htmlFor='gc-hasta'>
            <Entrada id='gc-hasta' type='date' value={f.hasta} onChange={(e) => set("hasta", e.target.value)} />
          </Campo>
        </div>
        <div className='mt-4 flex justify-end'>
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={consultar}>
            Consultar
          </Boton>
        </div>
      </Tarjeta>
      {filas || consulta ? null : (
        <Indicacion titulo='Consulte la cartera'>
          Elija el estado y el tipo de incapacidad y pulse Consultar.
        </Indicacion>
      )}
      {filas ? (
        <Tarjeta titulo={pagada ? "Cartera pagada" : "Cartera con saldo pendiente"} descripcion={`${filas.length} incapacidad(es)`} sinPadding>
          <Tabla
            densa
            columnas={columnas}
            filas={filas}
            clave={(g) => `${g.novedadId}-${g.empleadoId}`}
            buscar
            exportar='gestion-cartera-ic'
            porPagina={25}
            vacio='Sin incapacidades para el filtro.'
            pie={
              <tr>
                <CeldaPie colSpan={7}>Total</CeldaPie>
                <CeldaPie alinear='der'>{cop(filas.reduce((s, g) => s + g.total, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(filas.reduce((s, g) => s + g.pagadoNomina, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(filas.reduce((s, g) => s + g.cobrado, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(filas.reduce((s, g) => s + debe(g), 0))}</CeldaPie>
                <CeldaPie colSpan={5} />
              </tr>
            }
          />
        </Tarjeta>
      ) : null}
      <PagoGestion
        fila={gestionar}
        alCerrar={() => setGestionar(null)}
        alGuardar={async () => {
          setGestionar(null);
          await recargar();
        }}
      />
      <DetalleGestion fila={detalle} pagada={pagada} alCerrar={() => setDetalle(null)} alAnular={recargar} />
      <Confirmar
        abierto={!!devolver}
        alCambiar={(v) => !v && setDevolver(null)}
        titulo='Devolver a cartera sin pagar'
        mensaje={devolver ? `Se anularán los pagos de la novedad ${devolver.novedadId} con saldo cero y la incapacidad volverá a "con saldo pendiente".` : ""}
        textoAccion='Devolver'
        variante='peligro'
        alConfirmar={confirmarDevolucion}
      />
    </div>
  );
}

function PagoGestion({ fila, alCerrar, alGuardar }: { fila: IGestionIc | null; alCerrar: () => void; alGuardar: () => void }) {
  const { nombre } = useIc();
  const VACIO = { valor: "", fecha: "", obs: "", pagada: false };
  const [form, setForm] = React.useState(VACIO);
  const [errores, setErrores] = React.useState<Partial<Record<"valor" | "fecha", string>>>({});
  const [ocupado, setOcupado] = React.useState(false);
  React.useEffect(() => {
    setForm(VACIO);
    setErrores({});
  }, [fila]); // eslint-disable-line react-hooks/exhaustive-deps

  const guardar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!fila) return;
    const faltan = camposFaltantes({ valor: ["Valor pagado", form.valor !== ""], fecha: ["Fecha pago o gestión IC", !!form.fecha] });
    setErrores(faltan ?? {});
    if (faltan) return;
    setOcupado(true);
    const r = await ejecutarAccion(
      () => pagoGestionIcServerAction(fila.novedadId, { empleadoId: fila.empleadoId, valor: Number(form.valor), observacion: form.obs, fechaPago: form.fecha, pagadaTotal: form.pagada }),
      "Gestión registrada.",
    );
    setOcupado(false);
    if (r) alGuardar();
  };
  return (
    <PanelLateral
      abierto={!!fila}
      alCambiar={(v) => !v && alCerrar()}
      titulo='Gestionar cartera'
      descripcion={fila ? `${nombre(fila.empleadoId, fila.cedula)} · novedad ${fila.novedadId} · debe ${cop(debe(fila))}` : undefined}>
      <form onSubmit={guardar} className='space-y-4'>
        <Campo etiqueta='Valor pagado' htmlFor='pg-valor' requerido error={errores.valor}>
          <Entrada id='pg-valor' type='number' min={0} step='1' className='text-right' value={form.valor} onChange={(e) => setForm((f) => ({ ...f, valor: e.target.value }))} />
        </Campo>
        <Campo etiqueta='Fecha pago o gestión IC' htmlFor='pg-fecha' requerido error={errores.fecha}>
          <Entrada id='pg-fecha' type='date' value={form.fecha} onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))} />
        </Campo>
        <Campo etiqueta='Observaciones' htmlFor='pg-obs'>
          <AreaTexto id='pg-obs' rows={3} maxLength={2000} value={form.obs} onChange={(e) => setForm((f) => ({ ...f, obs: e.target.value }))} />
        </Campo>
        <Casilla etiqueta='Cambiar estado a cartera pagada' checked={form.pagada} onChange={(e) => setForm((f) => ({ ...f, pagada: e.target.checked }))} />
        {form.pagada && fila ? <p className='text-xs text-muted-foreground'>Se registra el valor que se debe ({cop(debe(fila))}) y la incapacidad queda como cartera pagada.</p> : null}
        <Boton type='submit' variante='primario' icono={HiOutlineCheck} disabled={ocupado}>
          Guardar pago
        </Boton>
      </form>
    </PanelLateral>
  );
}

function DetalleGestion({ fila, pagada, alCerrar, alAnular }: { fila: IGestionIc | null; pagada: boolean; alCerrar: () => void; alAnular: () => void }) {
  const [pagos, setPagos] = React.useState<IPagoIc[] | null>(null);
  const [anular, setAnular] = React.useState<IPagoIc | null>(null);
  const cargar = React.useCallback(async () => {
    if (!fila) return setPagos(null);
    setPagos(await ejecutarAccion(() => detalleGestionIcServerAction(fila.novedadId, fila.empleadoId)));
  }, [fila]);
  React.useEffect(() => {
    void cargar();
  }, [cargar]);

  const confirmarAnulacion = async () => {
    if (!fila || !anular) return;
    const r = await ejecutarAccion(() => anularGestionIcServerAction(fila.novedadId, anular.id), "Gestión anulada.");
    setAnular(null);
    if (r) {
      await cargar();
      alAnular();
    }
  };
  const columnas: Columna<IPagoIc>[] = [
    { id: "id", titulo: "Id", valor: (p) => p.id },
    { id: "f", titulo: "Fecha pago", valor: (p) => p.pagadoEn, celda: (p) => (p.pagadoEn ? fecha(p.pagadoEn.slice(0, 10)) : "—") },
    { id: "v", titulo: "Valor", valor: (p) => p.valor, celda: (p) => cop(p.valor), alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (p) => p.saldo ?? "", celda: (p) => (p.saldo === null ? "—" : cop(p.saldo)), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <Pill tono='neutro'>{ESTADO_PAGO[p.estado] ?? p.estado}</Pill> },
    { id: "o", titulo: "Observación", valor: (p) => p.observacion },
    { id: "u", titulo: "Registró", valor: (p) => p.creadoPor },
    ...(!pagada
      ? [{ id: "a", titulo: <span className='sr-only'>Anular</span>, alinear: "der" as const, celda: (p: IPagoIc) => <BotonIcono icono={HiOutlineXCircle} etiqueta='Anular gestión' tono='peligro' onClick={() => setAnular(p)} /> }]
      : []),
  ];
  return (
    <>
      <PanelLateral abierto={!!fila} alCambiar={(v) => !v && alCerrar()} titulo={`Gestiones de la novedad ${fila?.novedadId ?? ""}`} descripcion='Pagos y gestiones registrados en la cartera de la incapacidad.' ancho='xl'>
        {pagos ? (
          <>
            <Tabla densa columnas={columnas} filas={pagos} clave={(p) => p.id} vacio='Sin gestiones registradas.' />
            <p className='mt-3 text-xs text-muted-foreground'>Total gestionado: {cop(pagos.reduce((s, p) => s + p.valor, 0))} en {num(pagos.length)} registro(s). Solo se puede anular la gestión más reciente.</p>
          </>
        ) : null}
      </PanelLateral>
      <Confirmar
        abierto={!!anular}
        alCambiar={(v) => !v && setAnular(null)}
        titulo='Anular gestión'
        mensaje={anular ? `Se anulará la gestión ${anular.id} por ${cop(anular.valor)}.` : ""}
        textoAccion='Anular'
        variante='peligro'
        alConfirmar={confirmarAnulacion}
      />
    </>
  );
}
