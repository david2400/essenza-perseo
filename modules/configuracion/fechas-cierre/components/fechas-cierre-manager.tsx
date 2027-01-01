"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, MESES, Pagina, PanelLateral, Pill, Selector, Tabla, Tarjeta, fecha, num, type Columna } from "@/components/perseo";
import { fechasCierreServerAction, guardarFechasCierreServerAction, siguienteInicioCierreServerAction } from "@/app/[locale]/(protected)/configuracion/fechas-cierre/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFiltroCierre, IJornadaCierre, INuevaVentana, IVentanaCierre } from "../models/fechas-cierre.interface";

const hoy = () => new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
const MES_OPS = MESES.map((m, i) => ({ valor: String(i + 1), texto: m }));

/** Plantilla vacía del año: un cierre por mes, o dos si la jornada es quincenal. Solo prellena la primera fecha. */
const plantilla = (quincenal: boolean, inicio: string | null): INuevaVentana[] =>
  Array.from({ length: 12 }, (_, i) => (quincenal ? [1, 2] : [null]).map((p) => ({ mes: i + 1, periodo: p, inicio: "", fin: "" }))).flat().map((f, i) => (i === 0 && inicio ? { ...f, inicio } : f));

/**
 * Fechas de cierre por jornada (FechasCierres del PHP). Consulta con filtros y, como FechasCierres_controller::crear,
 * registra las fechas de un año para una jornada reemplazando las que tuviera.
 */
export function FechasCierreManager({ demo = true, filtroInicial, inicial, jornadas }: { demo?: boolean; filtroInicial: IFiltroCierre; inicial: IVentanaCierre[]; jornadas: IJornadaCierre[] }) {
  const [filtro, setFiltro] = React.useState(filtroInicial);
  const [filas, setFilas] = React.useState(inicial);
  const [ocupado, setOcupado] = React.useState(false);
  const [editor, setEditor] = React.useState<{ jornadaId: string; anio: number; filas: INuevaVentana[]; cargado: boolean; existentes: number } | null>(null);
  const [confirmar, setConfirmar] = React.useState(false);
  const d = hoy();
  const jornadaOps = jornadas.map((j) => ({ valor: String(j.id), texto: j.nombre }));
  const jEditor = editor ? jornadas.find((j) => String(j.id) === editor.jornadaId) : undefined;

  const consultar = async (f = filtro) => {
    setOcupado(true);
    const r = await ejecutarAccion(() => fechasCierreServerAction(f));
    setOcupado(false);
    if (r) setFilas(r);
  };

  const cargarEditor = async () => {
    if (!editor || !jEditor) return;
    setOcupado(true);
    const { anio } = editor;
    const id = jEditor.id;
    const [existentes, inicio] = await Promise.all([
      ejecutarAccion(() => fechasCierreServerAction({ jornadaId: id, anio, fecha: null })),
      ejecutarAccion(() => siguienteInicioCierreServerAction(id, anio)),
    ]);
    setOcupado(false);
    if (!existentes) return;
    const propias = existentes.filter((x) => x.jornadaId === id && x.anio === anio).sort((a, b) => a.mes - b.mes || a.periodo - b.periodo);
    setEditor((e) =>
      e && {
        ...e,
        cargado: true,
        existentes: propias.length,
        filas: propias.length ? propias.map((x) => ({ mes: x.mes, periodo: jEditor.quincenal ? x.periodo || null : null, inicio: x.inicio, fin: x.fin })) : plantilla(jEditor.quincenal, inicio ?? null),
      },
    );
  };

  const cambiarFila = (i: number, c: Partial<INuevaVentana>) => setEditor((e) => e && { ...e, filas: e.filas.map((f, k) => (k === i ? { ...f, ...c } : f)) });

  const guardar = async () => {
    setConfirmar(false);
    if (!editor || !jEditor) return;
    setOcupado(true);
    const { anio, filas: fs } = editor;
    const id = jEditor.id;
    const r = await ejecutarAccion(() => guardarFechasCierreServerAction(id, anio, fs), "Fechas de cierre guardadas.");
    setOcupado(false);
    if (r) {
      setEditor(null);
      const f = { jornadaId: id, anio, fecha: null };
      setFiltro(f);
      await consultar(f);
    }
  };

  const columnas: Columna<IVentanaCierre>[] = [
    { id: "j", titulo: "Jornada", valor: (x) => x.jornada },
    { id: "a", titulo: "Año", valor: (x) => x.anio, alinear: "der" },
    { id: "m", titulo: "Mes", valor: (x) => x.mes, celda: (x) => MESES[x.mes - 1] ?? x.mes },
    { id: "p", titulo: "Quincena", valor: (x) => x.periodo, celda: (x) => (x.periodo ? num(x.periodo) : "—"), alinear: "der" },
    { id: "i", titulo: "Inicio", valor: (x) => x.inicio, celda: (x) => fecha(x.inicio) },
    { id: "f", titulo: "Fin", valor: (x) => x.fin, celda: (x) => fecha(x.fin) },
    { id: "e", titulo: "", tituloOculto: "Vigencia", valor: (x) => (x.inicio <= d && x.fin >= d ? 1 : 0), celda: (x) => (x.inicio <= d && x.fin >= d ? <Pill tono='exito'>Vigente</Pill> : null), ordenable: false },
  ];

  return (
    <Pagina
      eyebrow='Configuración'
      titulo='Fechas de cierre'
      descripcion='Ventanas de corte de nómina por jornada y periodo.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setEditor({ jornadaId: filtro.jornadaId ? String(filtro.jornadaId) : "", anio: (filtro.anio ?? new Date().getFullYear()) + 0, filas: [], cargado: false, existentes: 0 })}>
          Registrar fechas de un año
        </Boton>
      }>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Jornada'>
            <Selector className='w-56' value={filtro.jornadaId ? String(filtro.jornadaId) : ""} vacio='Todas' onChange={(e) => setFiltro((f) => ({ ...f, jornadaId: e.target.value ? Number(e.target.value) : null }))} opciones={jornadaOps} />
          </Campo>
          <Campo etiqueta='Año'>
            <Entrada type='number' className='w-24' min={2000} max={2100} value={filtro.anio ?? ""} onChange={(e) => setFiltro((f) => ({ ...f, anio: e.target.value ? Number(e.target.value) : null }))} />
          </Campo>
          <Campo etiqueta='Ventana que contiene la fecha'>
            <Entrada type='date' value={filtro.fecha ?? ""} onChange={(e) => setFiltro((f) => ({ ...f, fecha: e.target.value || null }))} />
          </Campo>
          <Boton icono={HiOutlineArrowPath} disabled={ocupado} onClick={() => consultar()}>
            {ocupado ? "Consultando…" : "Consultar"}
          </Boton>
        </div>
      </Tarjeta>
      <Tarjeta sinPadding titulo={`${num(filas.length)} ventanas`}>
        <Tabla columnas={columnas} filas={filas} clave={(x) => x.id} buscar='Buscar' exportar='fechas-cierre' densa porPagina={50} vacio='No hay fechas de cierre con estos filtros.' />
      </Tarjeta>

      <PanelLateral
        abierto={!!editor}
        alCambiar={(v) => !v && setEditor(null)}
        ancho='xl'
        titulo='Registrar fechas de cierre'
        descripcion='Se reemplazan todas las fechas del año para la jornada.'
        pie={
          <>
            <Boton onClick={() => setEditor(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!editor?.cargado || !editor.filas.length || ocupado} onClick={() => setConfirmar(true)}>
              Guardar
            </Boton>
          </>
        }>
        {editor ? (
          <div className='flex flex-col gap-4'>
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Jornada' requerido>
                <Selector className='w-56' value={editor.jornadaId} vacio='Seleccione…' onChange={(e) => setEditor({ ...editor, jornadaId: e.target.value, cargado: false, filas: [] })} opciones={jornadaOps} />
              </Campo>
              <Campo etiqueta='Año' requerido>
                <Entrada type='number' className='w-24' min={1900} max={9999} value={editor.anio} onChange={(e) => setEditor({ ...editor, anio: Number(e.target.value), cargado: false, filas: [] })} />
              </Campo>
              <Boton disabled={!jEditor || ocupado} onClick={cargarEditor}>
                Cargar
              </Boton>
            </div>
            {editor.cargado ? (
              <>
                <Aviso tono={editor.existentes ? "advertencia" : "info"}>
                  {editor.existentes
                    ? `La jornada ya tiene ${editor.existentes} cierres en ${editor.anio}; al guardar se reemplazan por estas filas.`
                    : `Sin cierres en ${editor.anio}. ${jEditor?.quincenal ? "Jornada quincenal: indique la quincena de cada fila." : "Jornada mensual."} La primera fecha de inicio es el día siguiente al último cierre del año anterior, si existe.`}
                </Aviso>
                <div className='overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead>
                      <tr className='border-b border-border text-left text-xs text-muted-foreground'>
                        <th className='px-2 py-2 font-medium'>#</th>
                        <th className='px-2 py-2 font-medium'>Mes</th>
                        {jEditor?.quincenal ? <th className='px-2 py-2 font-medium'>Quincena</th> : null}
                        <th className='px-2 py-2 font-medium'>Inicio</th>
                        <th className='px-2 py-2 font-medium'>Fin</th>
                        <th>
                          <span className='sr-only'>Acciones</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-border'>
                      {editor.filas.map((f, i) => (
                        <tr key={i}>
                          <td className='px-2 py-1.5 text-xs tabular-nums text-muted-foreground'>{i + 1}</td>
                          <td className='px-2 py-1.5'>
                            <Selector aria-label={`Mes fila ${i + 1}`} className='w-36' value={String(f.mes)} onChange={(e) => cambiarFila(i, { mes: Number(e.target.value) })} opciones={MES_OPS} />
                          </td>
                          {jEditor?.quincenal ? (
                            <td className='px-2 py-1.5'>
                              <Selector aria-label={`Quincena fila ${i + 1}`} className='w-20' value={f.periodo ? String(f.periodo) : ""} vacio='—' onChange={(e) => cambiarFila(i, { periodo: e.target.value ? Number(e.target.value) : null })} opciones={["1", "2"]} />
                            </td>
                          ) : null}
                          <td className='px-2 py-1.5'>
                            <Entrada type='date' aria-label={`Inicio fila ${i + 1}`} value={f.inicio} onChange={(e) => cambiarFila(i, { inicio: e.target.value })} />
                          </td>
                          <td className='px-2 py-1.5'>
                            <Entrada type='date' aria-label={`Fin fila ${i + 1}`} value={f.fin} onChange={(e) => cambiarFila(i, { fin: e.target.value })} />
                          </td>
                          <td className='px-2 py-1.5 text-right'>
                            <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar fila' tono='peligro' onClick={() => setEditor({ ...editor, filas: editor.filas.filter((_, k) => k !== i) })} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div>
                  <Boton icono={HiOutlinePlus} onClick={() => setEditor({ ...editor, filas: [...editor.filas, { mes: Math.min(12, (editor.filas.at(-1)?.mes ?? 0) + 1), periodo: null, inicio: "", fin: "" }] })}>
                    Agregar fila
                  </Boton>
                </div>
              </>
            ) : (
              <p className='text-sm text-muted-foreground'>Seleccione la jornada y el año, y pulse Cargar.</p>
            )}
          </div>
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Guardar fechas de cierre'
        mensaje={editor && jEditor ? `Se reemplazan las fechas de ${jEditor.nombre} en ${editor.anio} por ${editor.filas.length} filas.` : ""}
        textoAccion='Guardar'
        alConfirmar={guardar}
      />
    </Pagina>
  );
}
