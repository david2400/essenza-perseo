"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineArrowUpTray, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, Campo, Confirmar, Entrada, GrillaKpi, Interruptor, Kpi, PanelLateral, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, notificar, num, type Columna } from "@/components/perseo";
import {
  cargarTallasServerAction,
  eliminarTallasServerAction,
  empleadosDotacionServerAction,
  guardarTallasServerAction,
  tallasEmpleadoServerAction,
  validarCargueTallasServerAction,
} from "@/app/[locale]/(protected)/dotacion/tallas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleadoDotacion, IFilaCargueTallas, ITipoArticuloDotacion } from "../models/tallas.interface";

const NO_APLICA = "NO-APLICA";
type Opcion = { valor: string; texto: string };

/**
 * Tallas de empleados (TallasEmpleado y CargueTallasEmpleados del PHP): colaboradores por unidad y área,
 * marca "recibe dotación" y una talla por cada tipo de artículo que la requiere; cargue masivo por archivo.
 */
export function TallasManager({
  demo = true,
  inicial,
  tipos,
  unidades,
  areas,
}: {
  demo?: boolean;
  inicial: IEmpleadoDotacion[];
  tipos: ITipoArticuloDotacion[];
  unidades: Opcion[];
  areas: Opcion[];
}) {
  const conTalla = tipos.filter((t) => t.claseTalla !== NO_APLICA);
  const [empleados, setEmpleados] = React.useState(inicial);
  const [unidad, setUnidad] = React.useState("");
  const [area, setArea] = React.useState("");
  const [edicion, setEdicion] = React.useState<{ empleado: IEmpleadoDotacion; recibe: boolean; tallas: Record<number, string> } | null>(null);
  const [eliminar, setEliminar] = React.useState(false);
  const [separador, setSeparador] = React.useState<"," | ";">(";");
  const [archivo, setArchivo] = React.useState("");
  const [filas, setFilas] = React.useState<IFilaCargueTallas[]>([]);

  const filtrar = async (u = unidad, a = area) => {
    const r = await ejecutarAccion(() => empleadosDotacionServerAction(u ? Number(u) : null, a ? Number(a) : null));
    if (r) setEmpleados(r);
  };

  const abrir = async (e: IEmpleadoDotacion) => {
    const t = await ejecutarAccion(() => tallasEmpleadoServerAction(e.empleadoId));
    if (t) setEdicion({ empleado: e, recibe: t.recibeDotacion, tallas: Object.fromEntries(t.tallas.map((x) => [x.tipoArticuloId, x.talla])) });
  };

  const guardar = async () => {
    if (!edicion) return;
    const tallas = conTalla.map((t) => ({ tipoArticuloId: t.id, talla: edicion.tallas[t.id] ?? "" }));
    const r = await ejecutarAccion(() => guardarTallasServerAction(edicion.empleado.empleadoId, edicion.recibe, tallas), "Tallas guardadas.");
    if (r) {
      setEmpleados((xs) => xs.map((x) => (x.empleadoId === r.empleadoId ? { ...x, recibeDotacion: r.recibeDotacion } : x)));
      setEdicion(null);
    }
  };

  const confirmarEliminar = async () => {
    setEliminar(false);
    if (!edicion) return;
    const id = edicion.empleado.empleadoId;
    const r = await ejecutarAccion(() => eliminarTallasServerAction(id), "Se retiró al empleado de la dotación y se borraron sus tallas.");
    if (r !== null) {
      setEmpleados((xs) => xs.map((x) => (x.empleadoId === id ? { ...x, recibeDotacion: false } : x)));
      setEdicion(null);
    }
  };

  const leer = async (file: File | undefined) => {
    if (!file) return;
    setArchivo(file.name);
    const r = await ejecutarAccion(() => file.text().then((t) => validarCargueTallasServerAction(t, separador)));
    setFilas(r ?? []);
  };
  const cargar = async () => {
    const n = await ejecutarAccion(() => cargarTallasServerAction(filas));
    if (n === null) return;
    notificar(`Tallas de ${num(n)} empleados actualizadas.`);
    setFilas([]);
    setArchivo("");
    void filtrar();
  };
  const plantilla = () => {
    const txt = [["cedula", ...conTalla.map((t) => t.nombre)].join(separador), ["1094000000", ...conTalla.map(() => "")].join(separador)].join("\n");
    const url = URL.createObjectURL(new Blob([txt], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla_tallas.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const columnas: Columna<IEmpleadoDotacion>[] = [
    { id: "c", titulo: "Cédula", valor: (e) => e.cedula, fija: true },
    { id: "n", titulo: "Empleado", valor: (e) => e.nombre },
    { id: "u", titulo: "Unidad", valor: (e) => e.unidad },
    { id: "a", titulo: "Área", valor: (e) => e.area },
    { id: "r", titulo: "Recibe dotación", valor: (e) => (e.recibeDotacion ? "Sí" : "No"), celda: (e) => <Pill tono={e.recibeDotacion ? "exito" : "neutro"}>{e.recibeDotacion ? "Sí" : "No"}</Pill> },
  ];
  const tipoDe = new Map(tipos.map((t) => [t.id, t.nombre]));
  const colCargue: Columna<IFilaCargueTallas>[] = [
    { id: "f", titulo: "Fila", valor: (f) => f.fila },
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "t", titulo: "Tallas", valor: (f) => f.tallas.filter((t) => t.talla).map((t) => `${tipoDe.get(t.tipoArticuloId)}: ${t.talla}`).join(" · ") },
    { id: "e", titulo: "Resultado", celda: (f) => (f.error ? <Pill tono='peligro'>{f.error}</Pill> : <Pill tono='exito'>Lista</Pill>), valor: (f) => f.error ?? "Lista" },
  ];
  const recibe = empleados.filter((e) => e.recibeDotacion).length;

  return (
    <Pagina eyebrow='Dotación' titulo='Tallas de empleados' descripcion='Quién recibe dotación y sus tallas por tipo de artículo. Se usan al entregar los paquetes.' demo={demo}>
      <Pestanas items={[{ valor: "e", texto: "Por empleado" }, { valor: "c", texto: "Cargue masivo" }]}>
        <PestanaContenido valor='e' className='flex flex-col gap-4'>
          <GrillaKpi columnas={3}>
            <Kpi etiqueta='Colaboradores' valor={num(empleados.length)} />
            <Kpi etiqueta='Reciben dotación' valor={num(recibe)} tono='exito' />
            <Kpi etiqueta='No reciben' valor={num(empleados.length - recibe)} tono='neutro' />
          </GrillaKpi>
          <Tarjeta>
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Unidad'>
                <Selector className='w-64' value={unidad} onChange={(e) => (setUnidad(e.target.value), void filtrar(e.target.value, area))} opciones={[{ valor: "", texto: "Todas" }, ...unidades]} />
              </Campo>
              <Campo etiqueta='Área'>
                <Selector className='w-64' value={area} onChange={(e) => (setArea(e.target.value), void filtrar(unidad, e.target.value))} opciones={[{ valor: "", texto: "Todas" }, ...areas]} />
              </Campo>
            </div>
          </Tarjeta>
          <Tarjeta>
            <Tabla columnas={columnas} filas={empleados} clave={(e) => e.empleadoId} buscar exportar='tallas-empleados' alSeleccionar={(e) => void abrir(e)} vacio='Sin colaboradores con contrato vigente en el filtro.' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='c' className='flex flex-col gap-4'>
          <Tarjeta titulo='Archivo de tallas' descripcion={`Columnas: cédula y una talla por tipo de artículo (${conTalla.map((t) => t.nombre).join(", ")}).`}>
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Separador'>
                <Selector className='w-40' value={separador} onChange={(e) => setSeparador(e.target.value as "," | ";")} opciones={[{ valor: ";", texto: "Punto y coma (;)" }, { valor: ",", texto: "Coma (,)" }]} />
              </Campo>
              <label className='inline-flex cursor-pointer'>
                <input type='file' accept='.csv,.txt' className='sr-only' onChange={(e) => void leer(e.target.files?.[0])} />
                <span className='inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-sm hover:bg-muted'>
                  <HiOutlineArrowUpTray className='h-4 w-4' /> {archivo || "Seleccionar archivo"}
                </span>
              </label>
              <Boton icono={HiOutlineArrowDownTray} onClick={plantilla}>
                Plantilla
              </Boton>
              <Boton variante='primario' disabled={!filas.some((f) => !f.error)} onClick={cargar}>
                Cargar {num(filas.filter((f) => !f.error).length)} filas válidas
              </Boton>
            </div>
          </Tarjeta>
          {!!filas.length && (
            <Tarjeta>
              <Tabla columnas={colCargue} filas={filas} clave={(f) => f.fila} densa />
            </Tarjeta>
          )}
          <Aviso tono='info'>Cargar un empleado lo inscribe para recibir dotación, como en el PHP.</Aviso>
        </PestanaContenido>
      </Pestanas>

      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        titulo={edicion?.empleado.nombre || edicion?.empleado.cedula || ""}
        descripcion={edicion ? `${edicion.empleado.cedula} · ${edicion.empleado.area}` : undefined}
        pie={
          <>
            <Boton icono={HiOutlineTrash} variante='fantasma' onClick={() => setEliminar(true)}>
              Retirar de dotación
            </Boton>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {edicion && (
          <div className='flex flex-col gap-4'>
            <Interruptor etiqueta='Recibe dotación' marcado={edicion.recibe} alCambiar={(v) => setEdicion((e) => (e ? { ...e, recibe: v } : e))} />
            <div className='grid grid-cols-2 gap-3'>
              {conTalla.map((t) => (
                <Campo key={t.id} etiqueta={t.nombre} ayuda={t.claseTalla}>
                  <Entrada maxLength={6} value={edicion.tallas[t.id] ?? ""} onChange={(e) => setEdicion((x) => (x ? { ...x, tallas: { ...x.tallas, [t.id]: e.target.value.toUpperCase() } } : x))} />
                </Campo>
              ))}
            </div>
          </div>
        )}
      </PanelLateral>
      <Confirmar
        abierto={eliminar}
        alCambiar={setEliminar}
        titulo='Retirar de dotación'
        mensaje='Se borran las tallas del empleado y deja de recibir dotación.'
        textoAccion='Retirar'
        variante='peligro'
        alConfirmar={confirmarEliminar}
      />
    </Pagina>
  );
}
