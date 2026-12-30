"use client";

import * as React from "react";
import { HiOutlinePencilSquare, HiOutlinePlus } from "react-icons/hi2";
import { AreaTexto, Boton, BotonIcono, Campo, CeldaPie, Entrada, Estado, Formulario, GrillaKpi, Kpi, MESES, PanelLateral, Pagina, Selector, Tabla, Tarjeta, cop, fecha, usePanel, type Columna, hoyColombia } from "@/components/perseo";
import { estadoPagoTesoreriaServerAction, guardarPagoTesoreriaServerAction } from "@/app/[locale]/(protected)/servicios/tesoreria/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { IPagoTesoreria, IPagoTesoreriaForm } from "../models/tesoreria.interface";

const LIQ: IPagoTesoreria["liquidacion"][] = ["Nómina", "Prima", "Vacaciones", "Liquidación definitiva"];
/** Pago nuevo: por defecto, el año y el mes actuales. */
const vacio = (): IPagoTesoreriaForm => ({ empleadoId: 0, anio: Number(hoyColombia().slice(0, 4)), mes: Number(hoyColombia().slice(5, 7)), periodo: "Q2", liquidacion: "Nómina", valorTesoreria: 0, valorAjuste: 0, observacion: "" });

/** Pagos a funcionarios que se giran por tesorería (no por la transferencia de nómina). */
export function PagosTesoreriaManager({ demo = true, initialData, empleados }: { demo?: boolean; initialData: IPagoTesoreria[]; empleados: Pick<IEmpleado, "id" | "cedula" | "nombre">[] }) {
  const [pagos, setPagos] = React.useState(initialData);
  const panel = usePanel<IPagoTesoreria>();
  const [anios] = React.useState(() => [1, 0, -1].map((d) => String(Number(hoyColombia().slice(0, 4)) + d)));
  const [f, setF] = React.useState<IPagoTesoreriaForm>(vacio);
  const activos = pagos.filter((p) => p.estado === "A");
  const abrir = (p: IPagoTesoreria | null) => {
    setF(p ? { id: p.id, empleadoId: p.empleadoId, anio: p.anio, mes: p.mes, periodo: p.periodo, liquidacion: p.liquidacion, valorTesoreria: p.valorTesoreria, valorAjuste: p.valorAjuste, observacion: p.observacion } : vacio());
    panel.abrir(p);
  };
  const guardar = async () => {
    const r = await ejecutarAccion(() => guardarPagoTesoreriaServerAction(f), "Pago por tesorería guardado.");
    if (r) {
      setPagos((xs) => (xs.some((x) => x.id === r.id) ? xs.map((x) => (x.id === r.id ? r : x)) : [r, ...xs]));
      panel.alCambiar(false);
    }
  };
  const alternar = async (p: IPagoTesoreria) => {
    const estado = p.estado === "A" ? "I" : "A";
    const r = await ejecutarAccion(() => estadoPagoTesoreriaServerAction(p.id, estado), estado === "I" ? "Pago inactivado." : "Pago activado.");
    if (r !== null) setPagos((xs) => xs.map((x) => (x.id === p.id ? { ...x, estado } : x)));
  };

  const columnas: Columna<IPagoTesoreria>[] = [
    { id: "c", titulo: "Identificación", valor: (p) => p.cedula },
    { id: "n", titulo: "Empleado", valor: (p) => p.nombre, celda: (p) => <span className='font-medium text-foreground'>{p.nombre}</span> },
    { id: "p", titulo: "Periodo / liquidación", valor: (p) => `${p.anio}-${p.mes}`, celda: (p) => `${MESES[p.mes - 1]} ${p.anio} · ${p.periodo} · ${p.liquidacion}` },
    { id: "vt", titulo: "Valor tesorería", valor: (p) => p.valorTesoreria, celda: (p) => cop(p.valorTesoreria), alinear: "der" },
    { id: "va", titulo: "Valor ajuste", valor: (p) => p.valorAjuste, celda: (p) => (p.valorAjuste ? cop(p.valorAjuste) : "—"), alinear: "der" },
    { id: "o", titulo: "Observación", valor: (p) => p.observacion, celda: (p) => <span className='line-clamp-1 text-muted-foreground'>{p.observacion}</span> },
    { id: "u", titulo: "Creado", valor: (p) => p.fecCrea, celda: (p) => <span className='text-xs text-muted-foreground'>{p.usrCrea} · {fecha(p.fecCrea)}</span> },
    { id: "e", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <button type='button' onClick={() => void alternar(p)} title='Cambiar estado' className='focus-ring inline-flex min-h-6 items-center rounded-full pointer-coarse:min-h-11'><Estado valor={p.estado} /></button> },
    { id: "a", titulo: "", alinear: "der", celda: (p) => <BotonIcono etiqueta='Editar' icono={HiOutlinePencilSquare} onClick={() => abrir(p)} /> },
  ];

  return (
    <Pagina
      eyebrow='Tesorería'
      titulo='Pagos por tesorería'
      descripcion='Valores que se pagan directamente por tesorería y se descuentan del plano de transferencias.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => abrir(null)}>
          Registrar pago
        </Boton>
      }>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Pagos activos' valor={activos.length} />
        <Kpi etiqueta='Valor tesorería' valor={cop(activos.reduce((s, p) => s + p.valorTesoreria, 0))} />
        <Kpi etiqueta='Ajustes' valor={cop(activos.reduce((s, p) => s + p.valorAjuste, 0))} tono='advertencia' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={pagos}
          clave={(p) => p.id}
          buscar='Buscar empleado'
          exportar='pagos-tesoreria'
          pie={
            <tr>
              <CeldaPie colSpan={3}>Total activos</CeldaPie>
              <CeldaPie alinear='der'>{cop(activos.reduce((s, p) => s + p.valorTesoreria, 0))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(activos.reduce((s, p) => s + p.valorAjuste, 0))}</CeldaPie>
              <CeldaPie colSpan={4} />
            </tr>
          }
        />
      </Tarjeta>
      <PanelLateral
        abierto={panel.abierto}
        alCambiar={panel.alCambiar}
        titulo={panel.registro ? "Editar pago por tesorería" : "Registrar pago por tesorería"}
        pie={
          <>
            <Boton onClick={() => panel.alCambiar(false)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!f.empleadoId || f.valorTesoreria <= 0} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        <Formulario columnas={2}>
          <Campo etiqueta='Empleado' requerido className='sm:col-span-2'>
            <Selector value={f.empleadoId ? String(f.empleadoId) : ""} onChange={(e) => setF({ ...f, empleadoId: Number(e.target.value) })} vacio='Seleccione' opciones={empleados.map((e) => ({ valor: String(e.id), texto: `${e.nombre} · ${e.cedula}` }))} />
          </Campo>
          <Campo etiqueta='Año'>
            <Selector value={String(f.anio)} onChange={(e) => setF({ ...f, anio: Number(e.target.value) })} opciones={anios.includes(String(f.anio)) ? anios : [...anios, String(f.anio)]} />
          </Campo>
          <Campo etiqueta='Mes'>
            <Selector value={String(f.mes)} onChange={(e) => setF({ ...f, mes: Number(e.target.value) })} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </Campo>
          <Campo etiqueta='Periodo'>
            <Selector value={f.periodo} onChange={(e) => setF({ ...f, periodo: e.target.value })} opciones={["Q1", "Q2"]} />
          </Campo>
          <Campo etiqueta='Liquidación'>
            <Selector value={f.liquidacion} onChange={(e) => setF({ ...f, liquidacion: e.target.value as IPagoTesoreria["liquidacion"] })} opciones={LIQ} />
          </Campo>
          <Campo etiqueta='Valor tesorería' requerido>
            <Entrada type='number' min={0} step={1000} value={f.valorTesoreria || ""} onChange={(e) => setF({ ...f, valorTesoreria: Number(e.target.value) || 0 })} />
          </Campo>
          <Campo etiqueta='Valor ajuste'>
            <Entrada type='number' step={1000} value={f.valorAjuste || ""} onChange={(e) => setF({ ...f, valorAjuste: Number(e.target.value) || 0 })} />
          </Campo>
          <Campo etiqueta='Observación' className='sm:col-span-2'>
            <AreaTexto rows={3} value={f.observacion} onChange={(e) => setF({ ...f, observacion: e.target.value })} />
          </Campo>
        </Formulario>
      </PanelLateral>
    </Pagina>
  );
}
