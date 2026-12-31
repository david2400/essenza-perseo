"use client";

import * as React from "react";
import { HiOutlineNoSymbol, HiOutlinePencilSquare, HiOutlinePlus } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Confirmar, Entrada, Pagina, PanelLateral, Persona, Pill, Selector, Tabla, Tarjeta, fecha, type Columna } from "@/components/perseo";
import { BuscadorEmpleado, type IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import { guardarPeriodoAprendizServerAction, inactivarPeriodoAprendizServerAction } from "@/app/[locale]/(protected)/gestion-humana/aprendices/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDatosPeriodoAprendiz, IPeriodoAprendiz } from "@/server/domains/gestion-humana/aprendices/types";

type Edicion = { id: number | null; datos: IDatosPeriodoAprendiz };

/** Periodos de aprendices (AprendizPeriodo del PHP): etapa lectiva o productiva y porcentaje del salario por empleado. */
export function AprendicesManager({ demo = true, inicial, empleados }: { demo?: boolean; inicial: IPeriodoAprendiz[]; empleados: IEmpleadoBusqueda[] }) {
  const [filas, setFilas] = React.useState(inicial);
  const [edicion, setEdicion] = React.useState<Edicion | null>(null);
  const [inactivar, setInactivar] = React.useState<IPeriodoAprendiz | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const porId = React.useMemo(() => new Map(empleados.map((e) => [e.id, e])), [empleados]);
  const nombre = (p: { empleadoId: number }) => porId.get(p.empleadoId)?.nombre ?? `Empleado ${p.empleadoId}`;

  const reemplazar = (p: IPeriodoAprendiz) => setFilas((fs) => (fs.some((x) => x.id === p.id) ? fs.map((x) => (x.id === p.id ? p : x)) : [p, ...fs]));
  const guardar = async () => {
    if (!edicion) return;
    setOcupado(true);
    const { id, datos } = edicion;
    const r = await ejecutarAccion(() => guardarPeriodoAprendizServerAction(id, datos), "Periodo guardado.");
    setOcupado(false);
    if (r) {
      reemplazar(r);
      setEdicion(null);
    }
  };
  const confirmarInactivar = async () => {
    const p = inactivar;
    setInactivar(null);
    if (!p) return;
    const r = await ejecutarAccion(() => inactivarPeriodoAprendizServerAction(p.id), "Periodo inactivado.");
    if (r) reemplazar(r);
  };

  const columnas: Columna<IPeriodoAprendiz>[] = [
    { id: "n", titulo: "Aprendiz", valor: (p) => `${nombre(p)} ${p.cedula}`, celda: (p) => <Persona nombre={nombre(p)} detalle={`CC ${p.cedula}`} />, fija: true },
    { id: "e", titulo: "Etapa", valor: (p) => p.etapa, celda: (p) => <Pill tono={p.etapa === "PRODUCTIVA" ? "info" : "neutro"}>{p.etapa === "PRODUCTIVA" ? "Productiva" : "Lectiva"}</Pill> },
    { id: "p", titulo: "% salario", valor: (p) => p.porcentaje, celda: (p) => `${p.porcentaje}%`, alinear: "der" },
    { id: "i", titulo: "Inicio etapa", valor: (p) => p.inicio ?? "", celda: (p) => (p.inicio ? fecha(p.inicio) : "—") },
    { id: "f", titulo: "Fin etapa", valor: (p) => p.fin ?? "", celda: (p) => (p.fin ? fecha(p.fin) : "—") },
    { id: "s", titulo: "Estado", valor: (p) => (p.activo ? "Activo" : "Inactivo"), celda: (p) => <Pill tono={p.activo ? "exito" : "neutro"}>{p.activo ? "Activo" : "Inactivo"}</Pill> },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      ordenable: false,
      celda: (p) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={() => setEdicion({ id: p.id, datos: { empleadoId: p.empleadoId, etapa: p.etapa, porcentaje: p.porcentaje, inicio: p.inicio, fin: p.fin, activo: p.activo } })} />
          {p.activo ? <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => setInactivar(p)} /> : null}
        </div>
      ),
    },
  ];

  const d = edicion?.datos;
  const set = (c: Partial<IDatosPeriodoAprendiz>) => setEdicion((e) => e && { ...e, datos: { ...e.datos, ...c } });

  return (
    <Pagina
      eyebrow='Gestión humana'
      titulo='Periodos de aprendices'
      descripcion='Etapa lectiva o productiva de cada aprendiz y porcentaje del salario que se le liquida.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setEdicion({ id: null, datos: { empleadoId: 0, etapa: "LECTIVA", porcentaje: 100, inicio: null, fin: null, activo: true } })}>
          Nuevo periodo
        </Boton>
      }>
      <Tarjeta sinPadding>
        <Tabla columnas={columnas} filas={filas} clave={(p) => p.id} buscar='Buscar aprendiz' exportar='periodos-aprendices' vacio='No hay periodos de aprendices.' />
      </Tarjeta>

      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        titulo={edicion?.id ? "Editar periodo de aprendiz" : "Nuevo periodo de aprendiz"}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={ocupado || !d?.empleadoId} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {edicion && d ? (
          <div className='flex flex-col gap-4'>
            <Campo etiqueta='Aprendiz' requerido>
              {edicion.id ? (
                <Entrada value={`${porId.get(d.empleadoId)?.cedula ?? ""} · ${nombre(d)}`} disabled />
              ) : (
                <BuscadorEmpleado id='aprendiz-empleado' empleados={empleados} alElegir={(e) => set({ empleadoId: e?.id ?? 0 })} />
              )}
            </Campo>
            <div className='grid grid-cols-2 gap-4'>
              <Campo etiqueta='Etapa' requerido>
                <Selector value={d.etapa} onChange={(e) => set({ etapa: e.target.value as IDatosPeriodoAprendiz["etapa"] })} opciones={[{ valor: "LECTIVA", texto: "Lectiva" }, { valor: "PRODUCTIVA", texto: "Productiva" }]} />
              </Campo>
              <Campo etiqueta='% del salario' requerido>
                <Entrada type='number' min={1} max={100} step={0.01} value={d.porcentaje} onChange={(e) => set({ porcentaje: Number(e.target.value) })} />
              </Campo>
              <Campo etiqueta='Inicio de la etapa'>
                <Entrada type='date' value={d.inicio ?? ""} onChange={(e) => set({ inicio: e.target.value || null })} />
              </Campo>
              <Campo etiqueta='Fin de la etapa'>
                <Entrada type='date' value={d.fin ?? ""} onChange={(e) => set({ fin: e.target.value || null })} />
              </Campo>
            </div>
            {edicion.id ? (
              <label className='flex items-center gap-2 text-sm'>
                <input type='checkbox' checked={d.activo} onChange={(e) => set({ activo: e.target.checked })} />
                Activo
              </label>
            ) : null}
          </div>
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={!!inactivar}
        alCambiar={(v) => !v && setInactivar(null)}
        titulo='Inactivar periodo'
        mensaje={inactivar ? `Se inactiva el periodo de ${nombre(inactivar)}.` : ""}
        textoAccion='Inactivar'
        variante='peligro'
        alConfirmar={confirmarInactivar}
      />
    </Pagina>
  );
}
