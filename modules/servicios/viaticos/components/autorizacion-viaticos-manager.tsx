"use client";

import * as React from "react";
import { HiOutlineArrowUturnLeft, HiOutlineCheck, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Entrada, Pagina, PanelLateral, PestanaContenido, Pestanas, Tabla, Tarjeta, cop, fecha, notificar, type Columna } from "@/components/perseo";
import { guardarParametroViaticoServerAction, listarViaticosServerAction, voboViaticoServerAction } from "@/app/[locale]/(protected)/servicios/viaticos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { NombreUbicacion, SelectorUbicacion } from "./ubicacion";
import { VoBos } from "./vobos";
import type { IParametroViatico, IResumenViatico, IUbicacion, IVoBosViatico, TipoVoBoViatico } from "../models/viaticos.interface";

const VOBOS: { tipo: TipoVoBoViatico; campo: keyof IVoBosViatico; texto: string }[] = [
  { tipo: "A", campo: "jefeArea", texto: "Jefe de área" },
  { tipo: "U", campo: "jefeUnidad", texto: "Jefe de unidad" },
  { tipo: "N", campo: "nomina", texto: "Nómina" },
];
const MONTOS: [keyof IParametroViatico, string][] = [
  ["representacion", "Gastos de representación / día"],
  ["alojamiento", "Alojamiento / noche"],
  ["desayuno", "Desayuno"],
  ["almuerzo", "Almuerzo"],
  ["cena", "Cena"],
  ["transporteTerminal", "Traslado terminal"],
  ["transporteAereo", "Traslado aeropuerto"],
  ["recorridoPromedio", "Recorrido promedio"],
];
/** Las tarifas guardan el código sin ceros a la izquierda, como el PHP ("5", "1"). */
const aCodigo = (v: number | null) => (v == null ? "" : String(v));
const deCodigo = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));
const vacio = (jerarquia: number): IParametroViatico => ({
  id: null, jerarquia, alojamiento: 0, representacion: 0, transporteTerminal: 0, transporteAereo: 0, recorridoPromedio: 0, desayuno: 0, almuerzo: 0, cena: 0, tarifasRuta: [],
});

/**
 * Autorización de viáticos (autorizacionViaticos / aprobarViaticos del PHP) y tarifas por jerarquía (ParametrosViaticos).
 * El VoBo de nómina exige el del jefe de área; quitar el de nómina anula las novedades generadas que sigan pendientes.
 */
export function AutorizacionViaticosManager({ demo = true, inicial, parametros: parametrosIniciales, departamentos }: { demo?: boolean; inicial: IResumenViatico[]; parametros: IParametroViatico[]; departamentos: IUbicacion[] }) {
  const [pendientes, setPendientes] = React.useState(inicial);
  const [parametros, setParametros] = React.useState(parametrosIniciales);
  const [edicion, setEdicion] = React.useState<IParametroViatico | null>(null);

  const refrescar = async () => {
    const r = await ejecutarAccion(() => listarViaticosServerAction("P", null));
    if (r) setPendientes(r);
  };
  const vobo = async (s: IResumenViatico, tipo: TipoVoBoViatico, dar: boolean) => {
    const r = await ejecutarAccion(() => voboViaticoServerAction(s.id, tipo, dar), dar ? "VoBo registrado." : "VoBo retirado.");
    if (r) void refrescar();
  };
  const guardar = async () => {
    if (!edicion) return;
    if (edicion.tarifasRuta.some((r) => !r.departamento.trim() || !r.ciudad.trim())) return notificar("Elija el departamento y el municipio de cada tarifa de recorrido, o quite la fila.", "error");
    const r = await ejecutarAccion(() => guardarParametroViaticoServerAction(edicion), "Parámetros guardados.");
    if (r) (setParametros(r), setEdicion(null));
  };

  const columnas: Columna<IResumenViatico>[] = [
    { id: "id", titulo: "N.º", valor: (s) => s.id },
    { id: "emp", titulo: "Funcionario", valor: (s) => s.nombre || s.cedula, celda: (s) => <div><div>{s.nombre || "—"}</div><div className='text-xs text-muted-foreground'>{s.cedula}</div></div> },
    { id: "des", titulo: "Destino", celda: (s) => <NombreUbicacion departamentos={departamentos} departamento={s.destinoDepartamento} ciudad={s.destinoCiudad} /> },
    { id: "fec", titulo: "Viaje", valor: (s) => s.fechaSalida, celda: (s) => `${fecha(s.fechaSalida)} – ${fecha(s.fechaRegreso)}` },
    { id: "nom", titulo: "Total nómina", valor: (s) => s.totalNomina, celda: (s) => cop(s.totalNomina), alinear: "der" },
    { id: "tot", titulo: "Total", valor: (s) => s.total, celda: (s) => <strong>{cop(s.total)}</strong>, alinear: "der" },
    { id: "est", titulo: "VoBo", celda: (s) => <VoBos vobos={s.vobos} /> },
    {
      id: "acc",
      titulo: "",
      alinear: "der",
      celda: (s) => (
        <div className='flex justify-end gap-1'>
          {VOBOS.map((v) =>
            s.vobos[v.campo] ? (
              <Boton key={v.tipo} tamano='sm' variante='fantasma' icono={HiOutlineArrowUturnLeft} title={`Quitar VoBo ${v.texto}`} onClick={() => void vobo(s, v.tipo, false)}>
                {v.texto}
              </Boton>
            ) : (
              <Boton key={v.tipo} tamano='sm' icono={HiOutlineCheck} disabled={v.tipo === "N" && !s.vobos.jefeArea} title={v.tipo === "N" && !s.vobos.jefeArea ? "Falta el VoBo del jefe del área" : `Dar VoBo ${v.texto}`} onClick={() => void vobo(s, v.tipo, true)}>
                {v.texto}
              </Boton>
            ),
          )}
        </div>
      ),
    },
  ];

  const colParametros: Columna<IParametroViatico>[] = [
    { id: "j", titulo: "Jerarquía", valor: (p) => p.jerarquia },
    ...MONTOS.slice(0, 5).map(([k, t]): Columna<IParametroViatico> => ({ id: k, titulo: t, valor: (p) => p[k] as number, celda: (p) => cop(p[k] as number), alinear: "der" })),
    { id: "r", titulo: "Tarifas de ruta", valor: (p) => p.tarifasRuta.length, alinear: "der" },
    { id: "acc", titulo: "", alinear: "der", celda: (p) => <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={() => setEdicion(structuredClone(p))} /> },
  ];
  const set = (p: Partial<IParametroViatico>) => setEdicion((e) => (e ? { ...e, ...p } : e));

  return (
    <Pagina eyebrow='Servicios' titulo='Autorización de viáticos' descripcion='VoBo del jefe de área, del jefe de unidad y de nómina, y tarifas por jerarquía del cargo.' demo={demo}>
      <Pestanas items={[{ valor: "p", texto: "Pendientes de VoBo", conteo: pendientes.length }, { valor: "t", texto: "Tarifas por jerarquía", conteo: parametros.length }]}>
        <PestanaContenido valor='p'>
          <Tarjeta>
            <Tabla columnas={columnas} filas={pendientes} clave={(s) => s.id} buscar exportar='viaticos-pendientes' vacio='No hay solicitudes pendientes.' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='t'>
          <Tarjeta
            acciones={
              <Boton icono={HiOutlinePlus} onClick={() => setEdicion(vacio(Math.max(0, ...parametros.map((p) => p.jerarquia)) + 1))}>
                Nueva jerarquía
              </Boton>
            }>
            <Tabla columnas={colParametros} filas={parametros} clave={(p) => p.jerarquia} densa vacio='Sin tarifas configuradas.' />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        ancho='lg'
        titulo={edicion?.id == null ? "Nueva jerarquía" : `Tarifas jerarquía ${edicion?.jerarquia}`}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {edicion && (
          <div className='flex flex-col gap-4'>
            <Campo etiqueta='Jerarquía' requerido>
              <Entrada type='number' min={1} disabled={edicion.id != null} value={edicion.jerarquia} onChange={(e) => set({ jerarquia: Number(e.target.value) || 0 })} />
            </Campo>
            <div className='grid grid-cols-2 gap-3'>
              {MONTOS.map(([k, t]) => (
                <Campo key={k} etiqueta={t}>
                  <Entrada inputMode='numeric' value={(edicion[k] as number) || ""} onChange={(e) => set({ [k]: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
                </Campo>
              ))}
            </div>
            <div className='flex flex-col gap-2'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium'>Tarifas de recorrido por ciudad</p>
                <Boton tamano='sm' variante='fantasma' icono={HiOutlinePlus} onClick={() => set({ tarifasRuta: [...edicion.tarifasRuta, { departamento: "", ciudad: "", valor: 0 }] })}>
                  Agregar
                </Boton>
              </div>
              {edicion.tarifasRuta.map((r, i) => (
                <div key={i} className='grid grid-cols-[1fr_auto] items-end sm:grid-cols-[1fr_9rem_auto] gap-2'>
                  <Campo etiqueta='Ciudad' className='col-span-2 sm:col-span-1'>
                    <SelectorUbicacion
                      etiqueta={`Tarifa ${i + 1}`}
                      departamentos={departamentos}
                      departamento={deCodigo(r.departamento)}
                      ciudad={deCodigo(r.ciudad)}
                      alCambiar={(d, c) => set({ tarifasRuta: edicion.tarifasRuta.map((x, j) => (j === i ? { ...x, departamento: aCodigo(d), ciudad: aCodigo(c) } : x)) })}
                    />
                  </Campo>
                  <Campo etiqueta='Valor'>
                    <Entrada inputMode='numeric' value={r.valor || ""} onChange={(e) => set({ tarifasRuta: edicion.tarifasRuta.map((x, j) => (j === i ? { ...x, valor: Number(e.target.value.replace(/\D/g, "")) || 0 } : x)) })} />
                  </Campo>
                  <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar' tono='peligro' onClick={() => set({ tarifasRuta: edicion.tarifasRuta.filter((_, j) => j !== i) })} />
                </div>
              ))}
            </div>
          </div>
        )}
      </PanelLateral>
    </Pagina>
  );
}
