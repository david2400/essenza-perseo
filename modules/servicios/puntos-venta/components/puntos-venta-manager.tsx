"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlineBuildingStorefront, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineXMark } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, CeldaPie, Confirmar, Entrada, Formulario, GrillaKpi, Kpi, PanelLateral, Pagina, Pill, Tabla, Tarjeta, cop, fecha, notificar, num, usePanel, type Columna } from "@/components/perseo";
import {
  creditosPuntosVentaServerAction,
  estadoPuntoVentaServerAction,
  guardarPuntoVentaServerAction,
  rechazarCreditoServerAction,
  registrarCreditosServerAction,
} from "@/app/[locale]/(protected)/servicios/puntos-venta/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICreditoPuntoVenta, IPuntoVenta, IPuntoVentaForm } from "../models/puntos-venta.interface";

const hora = (iso: string | null) => (iso ? `${fecha(iso.slice(0, 10))} ${iso.slice(11, 16)}` : "Sin registro");
const VACIO: IPuntoVentaForm = { nombre: "", caja: "", ip: "", usuario: "", variableClave: "" };

/** Puntos de venta de Comfenalco Quindío y créditos a funcionarios pendientes de registrar en novedades. */
export function PuntosVentaManager({ demo = true, puntos: p0, creditos: c0, rango: r0 }: { demo?: boolean; puntos: IPuntoVenta[]; creditos: ICreditoPuntoVenta[]; rango: { desde: string; hasta: string } }) {
  const [puntos, setPuntos] = React.useState(p0);
  const [creditos, setCreditos] = React.useState(c0);
  const [rango, setRango] = React.useState(r0);
  const [sel, setSel] = React.useState<Set<number>>(new Set());
  const [rechazo, setRechazo] = React.useState<ICreditoPuntoVenta | null>(null);
  const panel = usePanel<IPuntoVenta>();
  const [f, setF] = React.useState<IPuntoVentaForm>(VACIO);
  const totalSel = creditos.filter((c) => sel.has(c.id)).reduce((s, c) => s + c.valor, 0);

  const traer = async () => {
    const r = await ejecutarAccion(() => creditosPuntosVentaServerAction(rango.desde, rango.hasta));
    if (r) {
      setCreditos(r);
      setSel(new Set());
    }
  };
  const registrar = async () => {
    const ids = [...sel];
    const n = await ejecutarAccion(() => registrarCreditosServerAction(ids));
    if (n !== null) {
      notificar(`${n} créditos registrados en novedades de nómina.`);
      setCreditos((xs) => xs.filter((c) => !sel.has(c.id)));
      setSel(new Set());
    }
  };
  const guardar = async () => {
    const r = await ejecutarAccion(() => guardarPuntoVentaServerAction(f), "Punto de venta guardado.");
    if (r) {
      setPuntos((xs) => (xs.some((x) => x.id === r.id) ? xs.map((x) => (x.id === r.id ? r : x)) : [...xs, r]));
      panel.alCambiar(false);
    }
  };
  const alternar = async (p: IPuntoVenta) => {
    const estado = p.estado === "A" ? "I" : "A";
    const r = await ejecutarAccion(() => estadoPuntoVentaServerAction(p.id, estado), estado === "A" ? "Punto de venta activado." : "Punto de venta inactivado.");
    if (r !== null) setPuntos((xs) => xs.map((x) => (x.id === p.id ? { ...x, estado } : x)));
  };
  const todos = creditos.length > 0 && sel.size === creditos.length;

  const columnas: Columna<ICreditoPuntoVenta>[] = [
    {
      id: "s",
      titulo: <input type='checkbox' aria-label='Seleccionar todos' checked={todos} onChange={() => setSel(todos ? new Set() : new Set(creditos.map((c) => c.id)))} className='h-4 w-4 accent-[hsl(var(--primary))]' />,
      celda: (c) => <input type='checkbox' aria-label={`Seleccionar crédito ${c.nroCredito}`} checked={sel.has(c.id)} onChange={() => setSel((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })} className='h-4 w-4 accent-[hsl(var(--primary))]' />,
      ancho: "2.5rem",
    },
    { id: "pv", titulo: "Punto de venta", valor: (c) => c.puntoVenta },
    { id: "nc", titulo: "N.º crédito", valor: (c) => c.nroCredito, celda: (c) => <span className='font-mono text-xs'>{c.nroCredito}</span> },
    { id: "nf", titulo: "N.º factura", valor: (c) => c.nroFactura, celda: (c) => <span className='font-mono text-xs'>{c.nroFactura}</span> },
    { id: "ce", titulo: "Cédula", valor: (c) => c.cedula },
    { id: "n", titulo: "Nombre", valor: (c) => c.nombre },
    { id: "f", titulo: "Fecha crédito", valor: (c) => c.fecha, celda: (c) => fecha(c.fecha) },
    { id: "v", titulo: "Valor", valor: (c) => c.valor, celda: (c) => cop(c.valor), alinear: "der" },
    { id: "x", titulo: "", alinear: "der", celda: (c) => <BotonIcono etiqueta='Rechazar' tono='peligro' icono={HiOutlineXMark} onClick={() => setRechazo(c)} /> },
  ];

  return (
    <Pagina
      eyebrow='Bienestar'
      titulo='Puntos de venta'
      descripcion='Cajas de los puntos de venta de Comfenalco Quindío y créditos a funcionarios que se descuentan por nómina.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => { setF(VACIO); panel.abrir(null); }}>
          Crear punto de venta
        </Boton>
      }>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Puntos activos' valor={puntos.filter((p) => p.estado === "A").length} icono={HiOutlineBuildingStorefront} />
        <Kpi etiqueta='En línea' valor={`${puntos.filter((p) => p.enLinea).length} / ${puntos.filter((p) => p.estado === "A").length}`} tono='exito' />
        <Kpi etiqueta='Créditos sin registrar' valor={num(creditos.length)} tono='advertencia' />
        <Kpi etiqueta='Valor sin registrar' valor={cop(creditos.reduce((s, c) => s + c.valor, 0))} />
      </GrillaKpi>

      {demo ? null : <Aviso tono='info'>Por ahora los puntos de venta solo se pueden crear y consultar: el servidor aún no permite editarlos ni inactivarlos.</Aviso>}
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
        {puntos.map((p) => (
          <article key={p.id} className='rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-xs)]'>
            <header className='flex items-start justify-between gap-3'>
              <div className='min-w-0'>
                <h2 className='truncate text-sm font-semibold text-foreground'>{p.nombre}</h2>
                <p className='text-xs text-muted-foreground'>
                  {p.caja} · <span className='font-mono'>{p.ip}</span> · {p.usuario}
                </p>
              </div>
              {p.estado === "I" ? <Pill tono='neutro'>Inactivo</Pill> : p.enLinea ? <Pill tono='exito'>En línea</Pill> : <Pill tono='peligro'>Sin conexión</Pill>}
            </header>
            <dl className='mt-4 grid grid-cols-2 gap-3 text-sm'>
              <div>
                <dt className='text-xs text-muted-foreground'>Último ping</dt>
                <dd className='tabular-nums text-foreground'>{hora(p.ultimoPing)}</dd>
              </div>
              <div>
                <dt className='text-xs text-muted-foreground'>Último crédito</dt>
                <dd className='tabular-nums text-foreground'>{hora(p.ultimoCredito)}</dd>
              </div>
              <div>
                <dt className='text-xs text-muted-foreground'>Cnt. créditos</dt>
                <dd className='tabular-nums text-foreground'>{num(p.cntCreditos)}</dd>
              </div>
              <div>
                <dt className='text-xs text-muted-foreground'>Vlr. créditos</dt>
                <dd className='tabular-nums text-foreground'>{cop(p.vlrCreditos)}</dd>
              </div>
            </dl>
            {demo ? (
              <footer className='mt-4 flex justify-end gap-1 border-t border-border pt-3'>
                <Boton tamano='sm' variante='fantasma' onClick={() => void alternar(p)}>
                  {p.estado === "A" ? "Inactivar" : "Activar"}
                </Boton>
                <Boton tamano='sm' icono={HiOutlinePencilSquare} onClick={() => { setF({ id: p.id, nombre: p.nombre, caja: p.caja, ip: p.ip, usuario: p.usuario, variableClave: "" }); panel.abrir(p); }}>
                  Editar
                </Boton>
              </footer>
            ) : null}
          </article>
        ))}
      </div>

      <Tarjeta
        titulo='Créditos sin registrar en novedades'
        descripcion='Seleccione los créditos a grabar como novedad de nómina o rechace los que no correspondan.'
        acciones={
          <div className='flex flex-wrap items-center gap-2'>
            <Entrada aria-label='Fecha inicial' type='date' className='w-40' value={rango.desde} onChange={(e) => setRango({ ...rango, desde: e.target.value })} />
            <Entrada aria-label='Fecha final' type='date' className='w-40' value={rango.hasta} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} />
            <Boton icono={HiOutlineArrowPath} onClick={traer}>
              Traer registros
            </Boton>
            <Boton variante='primario' disabled={!sel.size} onClick={registrar}>
              Grabar novedades ({sel.size})
            </Boton>
          </div>
        }>
        <Tabla
          columnas={columnas}
          filas={creditos}
          clave={(c) => c.id}
          buscar='Buscar cédula, nombre o crédito'
          exportar='creditos-puntos-venta'
          porPagina={25}
          pie={
            <tr>
              <CeldaPie colSpan={7}>{sel.size ? `${sel.size} seleccionados · ${cop(totalSel)}` : `${creditos.length} créditos`}</CeldaPie>
              <CeldaPie alinear='der'>{cop(creditos.reduce((s, c) => s + c.valor, 0))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>

      <PanelLateral
        abierto={panel.abierto}
        alCambiar={panel.alCambiar}
        titulo={panel.registro ? "Editar punto de venta" : "Crear punto de venta"}
        pie={
          <>
            <Boton onClick={() => panel.alCambiar(false)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!f.nombre.trim() || !f.caja.trim() || !f.ip.trim() || !f.usuario.trim()} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        <Formulario columnas={1}>
          <Campo etiqueta='Nombre del punto de venta' requerido>
            <Entrada value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
          </Campo>
          <Campo etiqueta='Caja' requerido>
            <Entrada value={f.caja} onChange={(e) => setF({ ...f, caja: e.target.value })} />
          </Campo>
          <Campo etiqueta='IP' requerido>
            <Entrada value={f.ip} placeholder='10.20.0.0' onChange={(e) => setF({ ...f, ip: e.target.value })} />
          </Campo>
          <Campo etiqueta='Usuario' requerido>
            <Entrada value={f.usuario} autoComplete='off' onChange={(e) => setF({ ...f, usuario: e.target.value })} />
          </Campo>
          <Campo etiqueta='Variable de la clave' ayuda='No escriba la clave. Escriba el nombre de la variable del servidor de Perseo que la guarda: PERSEO_DROGUERIA_, el número de la empresa y un nombre, como PERSEO_DROGUERIA_1_CENTRO.'>
            <Entrada autoComplete='off' maxLength={100} value={f.variableClave ?? ""} onChange={(e) => setF({ ...f, variableClave: e.target.value })} />
          </Campo>
        </Formulario>
      </PanelLateral>

      <Confirmar
        abierto={!!rechazo}
        alCambiar={(v) => !v && setRechazo(null)}
        titulo='Rechazar crédito'
        mensaje={rechazo ? `El crédito ${rechazo.nroCredito} de ${rechazo.nombre} por ${cop(rechazo.valor)} no se registrará en nómina.` : ""}
        textoAccion='Rechazar'
        variante='peligro'
        alConfirmar={async () => {
          if (!rechazo) return;
          const r = await ejecutarAccion(() => rechazarCreditoServerAction(rechazo.id), "Crédito rechazado.");
          if (r !== null) setCreditos((xs) => xs.filter((x) => x.id !== rechazo.id));
          setRechazo(null);
        }}
      />
    </Pagina>
  );
}
