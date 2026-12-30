"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineListBullet, HiOutlinePlus, HiOutlineXCircle } from "react-icons/hi2";
import { AreaTexto, Aviso, Boton, BotonIcono, Campo, Entrada, GrillaKpi, Kpi, Pagina, PanelLateral, Pill, Selector, Tabla, Tarjeta, cop, fecha, notificar, type Columna, type Tono, Indicacion } from "@/components/perseo";
import { abrirPrestamoServerAction, cancelarPrestamoServerAction, movimientosPrestamoServerAction, prestamosEmpleadoServerAction } from "@/app/[locale]/(protected)/nomina/prestamos/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IConceptoPrestamo, IContratoPrestamo, IEmpleadoPrestamo, IMovimientoPrestamo, IPrestamo } from "../models/prestamo.interface";
import { hoyColombia } from "@/components/perseo/formato";

const ESTADO: Record<string, { texto: string; tono: Tono }> = {
  ACTIVO: { texto: "Activo", tono: "advertencia" },
  SALDADO: { texto: "Saldado", tono: "exito" },
  ANULADO: { texto: "Anulado", tono: "neutro" },
};
const MOVIMIENTO: Record<string, string> = { APERTURA: "Apertura", CUOTA_APLICADA: "Cuota aplicada", SALDADO: "Saldado", ANULADO: "Anulado" };
const estado = (e: string) => ESTADO[e] ?? { texto: e, tono: "neutro" as Tono };
const activo = (p: IPrestamo) => p.estado === "ACTIVO";
const hoy = hoyColombia;

/** Préstamos de nómina por contrato: saldo, cuota que se descuenta al liquidar y movimientos. */
export function PrestamosManager({ demo = true, conceptos, empleados }: { demo?: boolean; conceptos: IConceptoPrestamo[]; empleados: IEmpleadoPrestamo[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoPrestamo | null>(null);
  const [datos, setDatos] = React.useState<{ contrato: IContratoPrestamo; prestamos: IPrestamo[] } | null>(null);
  const [nuevo, setNuevo] = React.useState(false);
  const [movs, setMovs] = React.useState<{ prestamo: IPrestamo; filas: IMovimientoPrestamo[] } | null>(null);
  const [cancelar, setCancelar] = React.useState<IPrestamo | null>(null);
  const [fechaCancel, setFechaCancel] = React.useState(hoy());
  const [ocupado, setOcupado] = React.useState(false);
  const concepto = (id: number) => conceptos.find((c) => c.id === id);

  const cargar = React.useCallback(async (e: IEmpleadoPrestamo | null) => {
    setDatos(null);
    if (e) setDatos(await ejecutarAccion(() => prestamosEmpleadoServerAction(e.id)));
  }, []);
  const elegir = (e: IEmpleadoPrestamo | null) => {
    setEmpleado(e);
    void cargar(e);
  };
  const verMovimientos = async (p: IPrestamo) => {
    const filas = await ejecutarAccion(() => movimientosPrestamoServerAction(p.id));
    if (filas) setMovs({ prestamo: p, filas });
  };
  const confirmarCancelacion = async () => {
    if (!cancelar) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => cancelarPrestamoServerAction(cancelar.id, fechaCancel), "Préstamo anulado.");
    setOcupado(false);
    if (r) {
      setCancelar(null);
      await cargar(empleado);
    }
  };

  const lista = datos?.prestamos ?? [];
  const columnas: Columna<IPrestamo>[] = [
    { id: "id", titulo: "Id", valor: (p) => p.id },
    { id: "c", titulo: "Concepto", valor: (p) => concepto(p.conceptoId)?.nombre ?? p.conceptoId, celda: (p) => `${concepto(p.conceptoId)?.codigo ?? p.conceptoId} · ${concepto(p.conceptoId)?.nombre ?? ""}` },
    { id: "f", titulo: "Apertura", valor: (p) => p.abiertoEn, celda: (p) => fecha(p.abiertoEn) },
    { id: "t", titulo: "Valor total", valor: (p) => p.total, celda: (p) => cop(p.total), alinear: "der" },
    { id: "q", titulo: "Cuota", valor: (p) => p.cuota, celda: (p) => cop(p.cuota), alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (p) => p.saldo, celda: (p) => <span className='font-medium text-foreground'>{cop(p.saldo)}</span>, alinear: "der" },
    { id: "e", titulo: "Estado", valor: (p) => estado(p.estado).texto, celda: (p) => <Pill tono={estado(p.estado).tono}>{estado(p.estado).texto}</Pill> },
    { id: "ci", titulo: "Cierre", valor: (p) => p.cerradoEn, celda: (p) => (p.cerradoEn ? fecha(p.cerradoEn) : "—") },
    { id: "m", titulo: "Motivo", valor: (p) => p.motivo, celda: (p) => <span className='line-clamp-1'>{p.motivo}</span> },
    {
      id: "a",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (p) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlineListBullet} etiqueta='Movimientos' onClick={() => verMovimientos(p)} />
          {activo(p) ? (
            <BotonIcono
              icono={HiOutlineXCircle}
              etiqueta='Anular préstamo'
              tono='peligro'
              onClick={() => {
                setFechaCancel(hoy());
                setCancelar(p);
              }}
            />
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <Pagina eyebrow='Nómina' titulo='Préstamos de nómina' descripcion='Préstamos por contrato: la cuota se descuenta en cada liquidación de nómina hasta agotar el saldo.' demo={demo}>
      <Tarjeta titulo='Funcionario'>
        <div className='max-w-xl'>
          <BuscadorEmpleado id='pr-emp' empleados={empleados} alElegir={elegir} />
        </div>
      </Tarjeta>
      {empleado ? null : (
        <Indicacion titulo='Seleccione un funcionario'>
          Busque por cédula o nombre para ver sus préstamos y registrar uno nuevo.
        </Indicacion>
      )}
      {empleado && datos ? (
        <>
          <GrillaKpi columnas={3}>
            <Kpi etiqueta='Préstamos activos' valor={String(lista.filter(activo).length)} />
            <Kpi etiqueta='Saldo por descontar' valor={cop(lista.filter(activo).reduce((s, p) => s + p.saldo, 0))} tono='advertencia' />
            <Kpi etiqueta='Cuota por nómina' valor={cop(lista.filter(activo).reduce((s, p) => s + p.cuota, 0))} />
          </GrillaKpi>
          <Tarjeta
            titulo='Préstamos'
            descripcion={`Contrato ${datos.contrato.id}${datos.contrato.inicio ? ` · desde ${fecha(datos.contrato.inicio)}` : ""}`}
            sinPadding
            acciones={
              <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setNuevo(true)}>
                Nuevo préstamo
              </Boton>
            }>
            <Tabla densa columnas={columnas} filas={lista} clave={(p) => p.id} vacio='El funcionario no tiene préstamos.' exportar='prestamos' />
          </Tarjeta>
        </>
      ) : null}
      <NuevoPrestamo
        abierto={nuevo}
        conceptos={conceptos}
        contratoId={datos?.contrato.id ?? null}
        alCerrar={() => setNuevo(false)}
        alGuardar={async () => {
          setNuevo(false);
          await cargar(empleado);
        }}
      />
      <PanelLateral abierto={!!movs} alCambiar={(v) => !v && setMovs(null)} titulo={`Movimientos del préstamo ${movs?.prestamo.id ?? ""}`} ancho='lg'>
        {movs ? (
          <Tabla
            densa
            clave={(m) => m.id}
            filas={movs.filas}
            vacio='Sin movimientos.'
            columnas={[
              { id: "f", titulo: "Fecha", valor: (m) => m.fecha, celda: (m) => fecha(m.fecha.slice(0, 10)) },
              { id: "t", titulo: "Tipo", valor: (m) => MOVIMIENTO[m.tipo] ?? m.tipo },
              { id: "p", titulo: "Periodo", valor: (m) => m.periodoId ?? "", celda: (m) => m.periodoId ?? "—" },
              { id: "v", titulo: "Valor", valor: (m) => m.valor, celda: (m) => cop(m.valor), alinear: "der" },
              { id: "r", titulo: "Referencia", valor: (m) => m.referencia },
            ]}
          />
        ) : null}
      </PanelLateral>
      <PanelLateral abierto={!!cancelar} alCambiar={(v) => !v && setCancelar(null)} titulo='Anular préstamo' descripcion={cancelar ? `Saldo pendiente ${cop(cancelar.saldo)}. Dejará de descontarse en la nómina.` : undefined}>
        <div className='space-y-4'>
          <Campo etiqueta='Fecha de anulación' htmlFor='pr-fc' requerido>
            <Entrada id='pr-fc' type='date' value={fechaCancel} onChange={(e) => setFechaCancel(e.target.value)} />
          </Campo>
          <Boton variante='peligro' icono={HiOutlineXCircle} onClick={confirmarCancelacion} disabled={ocupado || !fechaCancel}>
            Anular préstamo
          </Boton>
        </div>
      </PanelLateral>
    </Pagina>
  );
}

function NuevoPrestamo({ abierto, conceptos, contratoId, alCerrar, alGuardar }: { abierto: boolean; conceptos: IConceptoPrestamo[]; contratoId: number | null; alCerrar: () => void; alGuardar: () => void }) {
  const VACIO = { concepto: "", total: "", cuota: "", fecha: hoy(), motivo: "" };
  const [f, setF] = React.useState(VACIO);
  const [ocupado, setOcupado] = React.useState(false);
  React.useEffect(() => {
    if (abierto) setF(VACIO);
  }, [abierto]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = Number(f.total || 0);
  const cuota = Number(f.cuota || 0);
  const guardar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!contratoId) return;
    if (!f.concepto || !f.fecha || !(total > 0) || !(cuota > 0)) return notificar("Campo requerido", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() => abrirPrestamoServerAction(contratoId, { conceptoId: Number(f.concepto), total, cuota, abiertoEn: f.fecha, motivo: f.motivo }), "Préstamo registrado.");
    setOcupado(false);
    if (r) alGuardar();
  };
  return (
    <PanelLateral abierto={abierto} alCambiar={(v) => !v && alCerrar()} titulo='Nuevo préstamo'>
      <form onSubmit={guardar} className='space-y-4'>
        <Campo etiqueta='Concepto de deducción' htmlFor='np-con' requerido>
          <Selector id='np-con' opciones={conceptos.map((c) => ({ valor: String(c.id), texto: `${c.codigo} · ${c.nombre}` }))} vacio='Seleccione' value={f.concepto} onChange={(e) => setF((x) => ({ ...x, concepto: e.target.value }))} />
        </Campo>
        <div className='grid gap-3 sm:grid-cols-2'>
          <Campo etiqueta='Valor total' htmlFor='np-total' requerido>
            <Entrada id='np-total' type='number' min={1} step='1' className='text-right' value={f.total} onChange={(e) => setF((x) => ({ ...x, total: e.target.value }))} />
          </Campo>
          <Campo etiqueta='Cuota por nómina' htmlFor='np-cuota' requerido>
            <Entrada id='np-cuota' type='number' min={1} step='1' className='text-right' value={f.cuota} onChange={(e) => setF((x) => ({ ...x, cuota: e.target.value }))} />
          </Campo>
        </div>
        {total > 0 && cuota > 0 ? <Aviso tono='info'>Aproximadamente {Math.ceil(total / cuota)} cuota(s).</Aviso> : null}
        <Campo etiqueta='Fecha de apertura' htmlFor='np-fecha' requerido>
          <Entrada id='np-fecha' type='date' value={f.fecha} onChange={(e) => setF((x) => ({ ...x, fecha: e.target.value }))} />
        </Campo>
        <Campo etiqueta='Motivo' htmlFor='np-mot'>
          <AreaTexto id='np-mot' rows={3} value={f.motivo} onChange={(e) => setF((x) => ({ ...x, motivo: e.target.value }))} />
        </Campo>
        <Boton type='submit' variante='primario' icono={HiOutlineCheck} disabled={ocupado}>
          Registrar préstamo
        </Boton>
      </form>
    </PanelLateral>
  );
}
