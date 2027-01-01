"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineListBullet, HiOutlinePlus, HiOutlineStopCircle, HiOutlineXCircle } from "react-icons/hi2";
import { AreaTexto, Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, GrillaKpi, Indicacion, Kpi, Pagina, PanelLateral, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna, type Tono } from "@/components/perseo";
import {
  anularPrestamoAnteriorServerAction,
  anularPrestamoServerAction,
  pagosPrestamoServerAction,
  prestamosEmpleadoServerAction,
  previsualizarPrestamoServerAction,
  registrarPrestamoServerAction,
  terminarPrestamoServerAction,
} from "@/app/[locale]/(protected)/nomina/prestamos/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { camposFaltantes, ejecutarAccion } from "@/modules/shared/utils/feedback";
import { numeroCuotas } from "@/server/domains/nomina/prestamos/reglas";
import type { IConceptoPrestamo, IEmpleadoPrestamo, INuevoPrestamo, IPagoPrestamo, IPrestamo, IPrestamoAnterior, IPrestamosEmpleado } from "../models/prestamo.interface";
import { hoyColombia } from "@/components/perseo/formato";

const TONO: Record<IPrestamo["estado"], Tono> = { Pendiente: "neutro", Activo: "advertencia", Saldado: "exito", Terminado: "neutro" };
const CLASE: Record<string, string> = { N: "Nómina", P: "Prima" };
const abierto = (p: IPrestamo) => p.estado === "Pendiente" || p.estado === "Activo";

type Accion = { tipo: "anular" | "terminar"; prestamo: IPrestamo };

/** Préstamos: descuentos por cuotas de Novedades, con el saldo que va dejando la nómina asentada. */
export function PrestamosManager({ demo = true, conceptos, empleados }: { demo?: boolean; conceptos: IConceptoPrestamo[]; empleados: IEmpleadoPrestamo[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoPrestamo | null>(null);
  const [datos, setDatos] = React.useState<IPrestamosEmpleado | null>(null);
  const [nuevo, setNuevo] = React.useState(false);
  const [resultado, setResultado] = React.useState<string[]>([]);
  const [pagos, setPagos] = React.useState<{ prestamo: IPrestamo; filas: IPagoPrestamo[] } | null>(null);
  const [accion, setAccion] = React.useState<Accion | null>(null);
  const [anterior, setAnterior] = React.useState<IPrestamoAnterior | null>(null);
  const elegido = React.useRef<number | null>(null);

  const cargar = async (e: IEmpleadoPrestamo | null) => {
    elegido.current = e?.id ?? null;
    if (!e) return setDatos(null);
    const r = await ejecutarAccion(() => prestamosEmpleadoServerAction(e.id));
    if (elegido.current === e.id) setDatos(r);
  };
  const elegir = (e: IEmpleadoPrestamo | null) => {
    setEmpleado(e);
    setDatos(null);
    setResultado([]);
    void cargar(e);
  };
  const verPagos = async (prestamo: IPrestamo) => {
    const filas = await ejecutarAccion(() => pagosPrestamoServerAction(prestamo.id));
    if (filas) setPagos({ prestamo, filas });
  };

  const lista = datos?.prestamos ?? [];
  const columnas: Columna<IPrestamo>[] = [
    { id: "id", titulo: "Novedad", valor: (p) => p.id },
    { id: "c", titulo: "Concepto", valor: (p) => p.concepto },
    { id: "f", titulo: "Desde", valor: (p) => p.inicio, celda: (p) => fecha(p.inicio) },
    { id: "t", titulo: "Valor total", valor: (p) => p.total, celda: (p) => cop(p.total), alinear: "der" },
    { id: "q", titulo: "Cuota", valor: (p) => p.cuota, celda: (p) => cop(p.cuota), alinear: "der" },
    { id: "n", titulo: "Cuotas", valor: (p) => p.cuotas, alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (p) => p.saldo, celda: (p) => <span className='font-medium text-foreground'>{cop(p.saldo)}</span>, alinear: "der" },
    { id: "e", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <Pill tono={TONO[p.estado]}>{p.estado}</Pill> },
    { id: "d", titulo: "Documento", valor: (p) => p.documento, celda: (p) => p.documento || "—" },
    { id: "m", titulo: "Observación", valor: (p) => p.observacion, celda: (p) => <span className='line-clamp-1'>{p.observacion}</span> },
    {
      id: "a",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (p) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlineListBullet} etiqueta='Ver cuotas descontadas' onClick={() => void verPagos(p)} />
          {p.terminable ? <BotonIcono icono={HiOutlineStopCircle} etiqueta='Terminar préstamo' tono='peligro' onClick={() => setAccion({ tipo: "terminar", prestamo: p })} /> : null}
          {p.anulable ? <BotonIcono icono={HiOutlineXCircle} etiqueta='Anular préstamo' tono='peligro' onClick={() => setAccion({ tipo: "anular", prestamo: p })} /> : null}
        </div>
      ),
    },
  ];

  return (
    <Pagina eyebrow='Nómina' titulo='Préstamos de nómina' descripcion='Descuentos por cuotas: Prenómina descuenta la cuota y, al asentar la nómina, baja el saldo.' demo={demo}>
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
      {resultado.length ? (
        <Aviso tono='advertencia' titulo='El préstamo se guardó. Tenga en cuenta:'>
          <Avisos lista={resultado} />
        </Aviso>
      ) : null}
      {empleado && datos ? (
        <>
          <GrillaKpi columnas={3}>
            <Kpi etiqueta='Préstamos por pagar' valor={String(lista.filter(abierto).length)} />
            <Kpi etiqueta='Saldo por descontar' valor={cop(lista.filter(abierto).reduce((s, p) => s + p.saldo, 0))} tono='advertencia' />
            <Kpi etiqueta='Suma de las cuotas' valor={cop(lista.filter(abierto).reduce((s, p) => s + Math.min(p.cuota, p.saldo), 0))} />
          </GrillaKpi>
          <Tarjeta
            titulo='Préstamos'
            descripcion='También aparecen los descuentos por cuotas registrados en Novedades.'
            sinPadding
            acciones={
              <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setNuevo(true)}>
                Nuevo préstamo
              </Boton>
            }>
            <Tabla densa columnas={columnas} filas={lista} clave={(p) => p.id} vacio='El funcionario no tiene préstamos.' exportar='prestamos' />
          </Tarjeta>
          {datos.anteriores === null ? <Aviso tono='info'>No tiene permiso para ver los préstamos registrados antes en Periodos.</Aviso> : null}
          {datos.anteriores?.length ? (
            <Tarjeta titulo='Préstamos registrados antes en Periodos' descripcion='Prenómina no los descuenta. Para que lo haga, regístrelos arriba con el saldo pendiente y anúlelos aquí.' sinPadding>
              <Tabla
                densa
                clave={(p) => p.id}
                filas={datos.anteriores}
                columnas={[
                  { id: "id", titulo: "Id", valor: (p) => p.id },
                  { id: "c", titulo: "Concepto", valor: (p) => conceptos.find((c) => c.id === p.conceptoId)?.nombre ?? `Concepto ${p.conceptoId}` },
                  { id: "f", titulo: "Apertura", valor: (p) => p.abiertoEn, celda: (p) => fecha(p.abiertoEn) },
                  { id: "t", titulo: "Valor total", valor: (p) => p.total, celda: (p) => cop(p.total), alinear: "der" },
                  { id: "q", titulo: "Cuota", valor: (p) => p.cuota, celda: (p) => cop(p.cuota), alinear: "der" },
                  { id: "s", titulo: "Saldo", valor: (p) => p.saldo, celda: (p) => cop(p.saldo), alinear: "der" },
                  { id: "m", titulo: "Motivo", valor: (p) => p.motivo },
                  { id: "a", titulo: <span className='sr-only'>Acciones</span>, alinear: "der", celda: (p) => <BotonIcono icono={HiOutlineXCircle} etiqueta='Anular préstamo de Periodos' tono='peligro' onClick={() => setAnterior(p)} /> },
                ]}
              />
            </Tarjeta>
          ) : null}
        </>
      ) : null}
      <NuevoPrestamo
        abierto={nuevo}
        conceptos={conceptos}
        empleadoId={empleado?.id ?? null}
        alCerrar={() => setNuevo(false)}
        alGuardar={async (avisos) => {
          setNuevo(false);
          setResultado(avisos);
          await cargar(empleado);
        }}
      />
      <PanelLateral abierto={!!pagos} alCambiar={(v) => !v && setPagos(null)} titulo='Cuotas descontadas' descripcion={pagos ? `${pagos.prestamo.concepto}, novedad ${pagos.prestamo.id}. Saldo ${cop(pagos.prestamo.saldo)}.` : undefined} ancho='lg'>
        {pagos ? (
          <Tabla
            densa
            clave={(m) => `${m.anio}-${m.mes}-${m.periodo}-${m.clase}-${m.fecha}`}
            filas={pagos.filas}
            vacio='La nómina asentada no ha descontado cuotas.'
            columnas={[
              { id: "p", titulo: "Periodo", valor: (m) => `${m.anio}-${String(m.mes).padStart(2, "0")} · ${m.periodo}` },
              { id: "c", titulo: "Pagada en", valor: (m) => CLASE[m.clase] ?? m.clase },
              { id: "f", titulo: "Fecha", valor: (m) => m.fecha, celda: (m) => fecha(m.fecha) },
              { id: "v", titulo: "Valor", valor: (m) => m.valor, celda: (m) => cop(m.valor), alinear: "der" },
            ]}
          />
        ) : null}
      </PanelLateral>
      <Confirmar
        abierto={accion !== null}
        alCambiar={(v) => !v && setAccion(null)}
        titulo={accion?.tipo === "terminar" ? "Terminar préstamo" : "Anular préstamo"}
        mensaje={accion ? (accion.tipo === "terminar" ? `Se dejará de descontar y quedará un saldo de ${cop(accion.prestamo.saldo)} sin cobrar. Las cuotas ya descontadas no cambian.` : "Aún no se ha descontado ninguna cuota. El préstamo dejará de aparecer.") : ""}
        textoAccion={accion?.tipo === "terminar" ? "Terminar préstamo" : "Anular préstamo"}
        alConfirmar={async () => {
          if (!accion) return;
          const { tipo, prestamo } = accion;
          const r = await ejecutarAccion(() => (tipo === "terminar" ? terminarPrestamoServerAction(prestamo.id) : anularPrestamoServerAction(prestamo.id)), tipo === "terminar" ? "Préstamo terminado." : "Préstamo anulado.");
          if (r) await cargar(empleado);
        }}
      />
      <Confirmar
        abierto={anterior !== null}
        alCambiar={(v) => !v && setAnterior(null)}
        titulo='Anular préstamo de Periodos'
        mensaje={anterior ? `Tiene un saldo de ${cop(anterior.saldo)}. Dejará de descontarse en Periodos de nómina.` : ""}
        textoAccion='Anular préstamo'
        alConfirmar={async () => {
          if (!anterior) return;
          const r = await ejecutarAccion(() => anularPrestamoAnteriorServerAction(anterior.id, hoyColombia()), "Préstamo anulado.");
          if (r) await cargar(empleado);
        }}
      />
    </Pagina>
  );
}

function Avisos({ lista }: { lista: string[] }) {
  return (
    <ul className='list-disc pl-4'>
      {lista.map((a) => (
        <li key={a}>{a}</li>
      ))}
    </ul>
  );
}

function NuevoPrestamo({ abierto, conceptos, empleadoId, alCerrar, alGuardar }: { abierto: boolean; conceptos: IConceptoPrestamo[]; empleadoId: number | null; alCerrar: () => void; alGuardar: (avisos: string[]) => Promise<void> }) {
  const VACIO = { concepto: "", total: "", cuota: "", inicio: hoyColombia(), afectaEn: "N", documento: "", observacion: "" };
  const [f, setF] = React.useState(VACIO);
  const [errores, setErrores] = React.useState<Partial<Record<"concepto" | "total" | "cuota" | "inicio", string>>>({});
  const [porConfirmar, setPorConfirmar] = React.useState<{ datos: INuevoPrestamo; avisos: string[] } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  React.useEffect(() => {
    if (!abierto) return;
    setF(VACIO);
    setErrores({});
    setPorConfirmar(null);
  }, [abierto]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = Number(f.total || 0);
  const cuota = Number(f.cuota || 0);
  const cambiar = (k: keyof typeof VACIO) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  const guardar = async (datos: INuevoPrestamo) => {
    setOcupado(true);
    const avisos = await ejecutarAccion(() => registrarPrestamoServerAction(datos), "Préstamo registrado.");
    setOcupado(false);
    if (avisos) await alGuardar(avisos);
  };
  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!empleadoId || ocupado) return;
    const faltan = camposFaltantes({ concepto: ["Concepto de descuento", !!f.concepto], total: ["Valor total", total > 0], cuota: ["Valor de la cuota", cuota > 0], inicio: ["Fecha inicial", !!f.inicio] });
    const errs = faltan ?? (cuota > total ? { cuota: "La cuota debe ser menor o igual al total." } : {});
    setErrores(errs);
    if (Object.keys(errs).length) return;
    const datos: INuevoPrestamo = { empleadoId, conceptoId: Number(f.concepto), total, cuota, inicio: f.inicio, afectaEn: f.afectaEn, documento: f.documento, observacion: f.observacion };
    setOcupado(true);
    const avisos = await ejecutarAccion(() => previsualizarPrestamoServerAction(datos));
    setOcupado(false);
    if (!avisos) return;
    if (avisos.length) setPorConfirmar({ datos, avisos });
    else await guardar(datos);
  };

  return (
    <PanelLateral abierto={abierto} alCambiar={(v) => !v && alCerrar()} titulo='Nuevo préstamo'>
      <form onSubmit={(e) => void enviar(e)} className='space-y-4'>
        <Campo etiqueta='Concepto de descuento' htmlFor='np-con' requerido error={errores.concepto}>
          <Selector id='np-con' opciones={conceptos.map((c) => ({ valor: String(c.id), texto: `${c.codigo} · ${c.nombre}` }))} vacio='Seleccione' value={f.concepto} onChange={cambiar("concepto")} />
        </Campo>
        <div className='grid gap-3 sm:grid-cols-2'>
          <Campo etiqueta='Valor total' htmlFor='np-total' requerido error={errores.total}>
            <Entrada id='np-total' type='number' min={1} step='1' className='text-right' value={f.total} onChange={cambiar("total")} />
          </Campo>
          <Campo etiqueta='Valor de la cuota' htmlFor='np-cuota' requerido error={errores.cuota}>
            <Entrada id='np-cuota' type='number' min={1} step='1' className='text-right' value={f.cuota} onChange={cambiar("cuota")} />
          </Campo>
        </div>
        {total > 0 && cuota > 0 && cuota <= total ? <Aviso tono='info'>Son {numeroCuotas(total, cuota)} cuota(s).</Aviso> : null}
        <div className='grid gap-3 sm:grid-cols-2'>
          <Campo etiqueta='Descontar desde' htmlFor='np-fecha' requerido error={errores.inicio}>
            <Entrada id='np-fecha' type='date' value={f.inicio} onChange={cambiar("inicio")} />
          </Campo>
          <Campo etiqueta='Descontar en' htmlFor='np-afecta'>
            <Selector id='np-afecta' value={f.afectaEn} onChange={cambiar("afectaEn")} opciones={[{ valor: "N", texto: "Nómina" }, { valor: "P", texto: "Prima" }, { valor: "NP", texto: "Nómina y prima" }]} />
          </Campo>
        </div>
        <Campo etiqueta='Nro. documento' htmlFor='np-doc'>
          <Entrada id='np-doc' maxLength={20} value={f.documento} onChange={cambiar("documento")} />
        </Campo>
        <Campo etiqueta='Observación' htmlFor='np-obs'>
          <AreaTexto id='np-obs' rows={3} maxLength={1000} value={f.observacion} onChange={cambiar("observacion")} />
        </Campo>
        <Boton type='submit' variante='primario' icono={HiOutlineCheck} disabled={ocupado}>
          Registrar préstamo
        </Boton>
      </form>
      <Confirmar
        abierto={porConfirmar !== null}
        alCambiar={(v) => !v && setPorConfirmar(null)}
        titulo='Antes de guardar'
        mensaje={<Avisos lista={porConfirmar?.avisos ?? []} />}
        textoAccion='Guardar de todos modos'
        alConfirmar={async () => {
          if (porConfirmar) await guardar(porConfirmar.datos);
        }}
      />
    </PanelLateral>
  );
}
