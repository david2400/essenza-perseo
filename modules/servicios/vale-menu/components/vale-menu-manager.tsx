"use client";

import * as React from "react";
import { HiOutlineTrash, HiOutlineUserPlus } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, GrillaKpi, Kpi, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, fecha, notificar, type Columna } from "@/components/perseo";
import { cn } from "@repo/ui/utils";
import {
  autorizarMenuServerAction,
  eliminarAutorizadoMenuServerAction,
  entregarMenuServerAction,
  grabarNovedadesMenuServerAction,
  guardarDiasMenuServerAction,
} from "@/app/[locale]/(protected)/servicios/vale-menu/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { IAutorizadoMenu, IEntregaMenu, IValeMenu } from "../models/vale-menu.interface";

const pad = (n: number) => String(n).padStart(2, "0");
const SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HOY = "2026-12-14";

/** Vale menú del restaurante: días habilitados, funcionarios autorizados, entrega y novedades de nómina. */
export function ValeMenuManager({ initialData, empleados }: { initialData: IValeMenu; empleados: IEmpleado[] }) {
  const [dias, setDias] = React.useState(initialData.diasHabilitados);
  const [autorizados, setAutorizados] = React.useState(initialData.autorizados);
  const [entregas, setEntregas] = React.useState(initialData.entregas);
  const [nuevoId, setNuevoId] = React.useState("");
  const [valor, setValor] = React.useState(6500);
  const [eliminar, setEliminar] = React.useState<IAutorizadoMenu | null>(null);
  const [cedula, setCedula] = React.useState("");
  const [fechaEntrega, setFechaEntrega] = React.useState(HOY);
  const [rango, setRango] = React.useState({ desde: "2026-12-01", hasta: "2026-12-15" });
  const hoyEntregas = entregas.filter((e) => e.fecEntrega === fechaEntrega);
  const pendientesNov = entregas.filter((e) => e.estado === "Entregado" && e.fecEntrega >= rango.desde && e.fecEntrega <= rango.hasta);

  const autorizar = async () => {
    const r = await ejecutarAccion(() => autorizarMenuServerAction(Number(nuevoId), valor), "Funcionario autorizado.");
    if (r) {
      setAutorizados((xs) => [...xs, r]);
      setNuevoId("");
    }
  };
  const entregar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const r = await ejecutarAccion(() => entregarMenuServerAction(cedula, fechaEntrega));
    if (r) {
      setEntregas((xs) => [r, ...xs]);
      setCedula("");
    }
  };
  const grabar = async () => {
    const n = await ejecutarAccion(() => grabarNovedadesMenuServerAction(rango.desde, rango.hasta));
    if (n !== null) {
      setEntregas((xs) => xs.map((e) => (e.estado === "Entregado" && e.fecEntrega >= rango.desde && e.fecEntrega <= rango.hasta ? { ...e, estado: "Novedad grabada" } : e)));
      notificar(`${n} novedades de vale menú grabadas en nómina.`);
    }
  };

  const colAut: Columna<IAutorizadoMenu>[] = [
    { id: "c", titulo: "Identificación", valor: (a) => a.cedula },
    { id: "n", titulo: "Nombre", valor: (a) => a.nombre, celda: (a) => <span className='font-medium text-foreground'>{a.nombre}</span> },
    { id: "co", titulo: "Centro operación", valor: (a) => a.centro },
    { id: "cc", titulo: "Centro costo", valor: (a) => a.subcentro },
    { id: "v", titulo: "Valor empleado", valor: (a) => a.vlrEmpleado, celda: (a) => cop(a.vlrEmpleado), alinear: "der" },
    { id: "x", titulo: "", alinear: "der", celda: (a) => <BotonIcono etiqueta='Eliminar' tono='peligro' icono={HiOutlineTrash} onClick={() => setEliminar(a)} /> },
  ];
  const colEnt: Columna<IEntregaMenu>[] = [
    { id: "f", titulo: "Fecha entrega", valor: (e) => e.fecEntrega, celda: (e) => fecha(e.fecEntrega) },
    { id: "c", titulo: "Identificación", valor: (e) => e.cedula },
    { id: "n", titulo: "Nombre", valor: (e) => e.nombre },
    { id: "co", titulo: "Centro", valor: (e) => e.centro },
    { id: "v", titulo: "Valor empleado", valor: (e) => e.vlrEmpleado, celda: (e) => cop(e.vlrEmpleado), alinear: "der" },
    { id: "u", titulo: "Entregó", valor: (e) => e.usrEntrega },
    { id: "e", titulo: "Estado", valor: (e) => e.estado, celda: (e) => <Pill tono={e.estado === "Entregado" ? "info" : "exito"}>{e.estado}</Pill> },
  ];

  return (
    <Pagina eyebrow='Bienestar' titulo='Vale menú restaurante' descripcion='Autorización y entrega de menú a funcionarios; las entregas se graban como novedad de nómina.' demo>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Días habilitados (dic.)' valor={dias.filter((d) => d.startsWith("2026-12")).length} />
        <Kpi etiqueta='Funcionarios autorizados' valor={autorizados.length} />
        <Kpi etiqueta='Entregas del mes' valor={entregas.filter((e) => e.fecEntrega.startsWith("2026-12")).length} />
        <Kpi etiqueta='Sin grabar en nómina' valor={entregas.filter((e) => e.estado === "Entregado").length} tono='advertencia' />
      </GrillaKpi>
      <Pestanas
        defecto='entrega'
        items={[
          { valor: "entrega", texto: "Entrega" },
          { valor: "autorizados", texto: "Funcionarios autorizados", conteo: autorizados.length },
          { valor: "dias", texto: "Días habilitados" },
          { valor: "novedades", texto: "Novedades de nómina" },
        ]}>
        <PestanaContenido valor='entrega'>
          <div className='grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)]'>
            <Tarjeta titulo='Entregar a funcionario'>
              <form onSubmit={entregar} className='space-y-4'>
                <Campo etiqueta='Fecha de entrega'>
                  <Entrada type='date' value={fechaEntrega} onChange={(e) => setFechaEntrega(e.target.value)} />
                </Campo>
                {!dias.includes(fechaEntrega) ? <Aviso tono='advertencia'>Este día no está habilitado para menú.</Aviso> : null}
                <Campo etiqueta='Identificación' ayuda='Digite o escanee la cédula del funcionario.'>
                  <Entrada autoFocus inputMode='numeric' value={cedula} onChange={(e) => setCedula(e.target.value)} placeholder='Cédula' />
                </Campo>
                <Boton type='submit' variante='primario' className='w-full' disabled={!cedula.trim() || !dias.includes(fechaEntrega)}>
                  Entregar menú
                </Boton>
              </form>
            </Tarjeta>
            <Tarjeta titulo={`Entregas del ${fecha(fechaEntrega)}`} descripcion={`${hoyEntregas.length} de ${autorizados.length} autorizados`}>
              <Tabla columnas={colEnt.filter((c) => c.id !== "f")} filas={hoyEntregas} clave={(e) => e.id} densa porPagina={15} />
            </Tarjeta>
          </div>
        </PestanaContenido>
        <PestanaContenido valor='autorizados'>
          <Tarjeta
            titulo='Autorización de funcionarios'
            acciones={
              <div className='flex flex-wrap items-center gap-2'>
                <Selector aria-label='Funcionario' className='w-72' value={nuevoId} onChange={(e) => setNuevoId(e.target.value)} vacio='Seleccione funcionario' opciones={empleados.filter((e) => !autorizados.some((a) => a.empleadoId === e.id)).map((e) => ({ valor: String(e.id), texto: `${e.nombre} · ${e.cedula}` }))} />
                <Entrada aria-label='Valor empleado' type='number' className='w-28' value={valor} onChange={(e) => setValor(Number(e.target.value) || 0)} />
                <Boton tamano='md' icono={HiOutlineUserPlus} disabled={!nuevoId} onClick={autorizar}>
                  Autorizar
                </Boton>
              </div>
            }>
            <Tabla columnas={colAut} filas={autorizados} clave={(a) => a.id} buscar='Buscar funcionario' exportar='autorizados-vale-menu' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='dias'>
          <CalendarioDias dias={dias} alGuardar={async (d) => {
            const r = await ejecutarAccion(() => guardarDiasMenuServerAction(d), "Días habilitados guardados.");
            if (r) setDias(r);
          }} />
        </PestanaContenido>
        <PestanaContenido valor='novedades'>
          <Tarjeta
            titulo='Grabar novedades de vale menú'
            descripcion='Las entregas del rango se descuentan al funcionario en la nómina.'
            acciones={
              <div className='flex flex-wrap items-end gap-2'>
                <Entrada aria-label='Desde' type='date' className='w-40' value={rango.desde} onChange={(e) => setRango({ ...rango, desde: e.target.value })} />
                <Entrada aria-label='Hasta' type='date' className='w-40' value={rango.hasta} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} />
                <Boton variante='primario' disabled={!pendientesNov.length} onClick={grabar}>
                  Grabar {pendientesNov.length} novedades
                </Boton>
              </div>
            }>
            <Tabla columnas={colEnt} filas={entregas.filter((e) => e.fecEntrega >= rango.desde && e.fecEntrega <= rango.hasta)} clave={(e) => e.id} buscar='Buscar funcionario' exportar='novedades-vale-menu' agrupar={(e) => e.estado} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <Confirmar
        abierto={!!eliminar}
        alCambiar={(v) => !v && setEliminar(null)}
        titulo='Eliminar autorización'
        mensaje={eliminar ? `${eliminar.nombre} dejará de recibir vale menú.` : ""}
        textoAccion='Eliminar'
        variante='peligro'
        alConfirmar={async () => {
          if (!eliminar) return;
          const r = await ejecutarAccion(() => eliminarAutorizadoMenuServerAction(eliminar.id), "Autorización eliminada.");
          if (r !== null) setAutorizados((xs) => xs.filter((x) => x.id !== eliminar.id));
          setEliminar(null);
        }}
      />
    </Pagina>
  );
}

function CalendarioDias({ dias, alGuardar }: { dias: string[]; alGuardar: (d: string[]) => Promise<void> }) {
  const [mes, setMes] = React.useState(12);
  const [sel, setSel] = React.useState(new Set(dias));
  React.useEffect(() => setSel(new Set(dias)), [dias]);
  const anio = 2026;
  const total = new Date(anio, mes, 0).getDate();
  const offset = (new Date(anio, mes - 1, 1).getDay() + 6) % 7;
  const celdas = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => `${anio}-${pad(mes)}-${pad(i + 1)}`)];
  const alternar = (d: string) => setSel((s) => { const n = new Set(s); if (n.has(d)) n.delete(d); else n.add(d); return n; });
  const habiles = () => setSel((s) => { const n = new Set(s); celdas.forEach((d) => { if (d && (new Date(`${d}T12:00:00`).getDay() + 6) % 7 < 5) n.add(d); }); return n; });
  return (
    <Tarjeta
      titulo='Elija los días habilitados para menú'
      acciones={
        <div className='flex items-center gap-2'>
          <Selector aria-label='Mes' className='w-36' value={String(mes)} onChange={(e) => setMes(Number(e.target.value))} opciones={[{ valor: "11", texto: "Noviembre 2026" }, { valor: "12", texto: "Diciembre 2026" }]} />
          <Boton tamano='md' onClick={habiles}>Marcar lunes a viernes</Boton>
          <Boton variante='primario' onClick={() => void alGuardar([...sel])}>Guardar</Boton>
        </div>
      }>
      <div className='grid max-w-2xl grid-cols-7 gap-1.5'>
        {SEMANA.map((d) => (
          <div key={d} className='pb-1 text-center text-xs font-medium text-muted-foreground'>{d}</div>
        ))}
        {celdas.map((d, i) =>
          d ? (
            <button
              key={d}
              type='button'
              aria-pressed={sel.has(d)}
              onClick={() => alternar(d)}
              className={cn('focus-ring h-12 rounded-lg border text-sm tabular-nums transition-colors', sel.has(d) ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted')}>
              {Number(d.slice(8))}
            </button>
          ) : (
            <span key={`v${i}`} />
          ),
        )}
      </div>
      <p className='mt-3 text-xs text-muted-foreground'>{[...sel].filter((d) => d.startsWith(`${anio}-${pad(mes)}`)).length} días seleccionados en el mes.</p>
    </Tarjeta>
  );
}
