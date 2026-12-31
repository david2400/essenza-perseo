"use client";

import * as React from "react";
import { HiOutlinePencilSquare, HiOutlinePlus } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Entrada, PanelLateral, Pill, Tabla, Tarjeta, type Columna } from "@/components/perseo";
import { actualizarGrupoConceptosServerAction, crearGrupoConceptosServerAction, grupoConceptosServerAction } from "@/app/[locale]/(protected)/contabilidad/configuracion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IGrupoConceptos, IGrupoConceptosDetalle } from "@/server/domains/contabilidad/catalogos/types";

type Edicion = { nuevo: boolean; codigo: string; nombre: string; activo: boolean };

/** Grupos de conceptos (GrupoConceptos_controller): alta por código único, edición de nombre y estado, y conceptos del grupo. */
export function GruposConceptos({ inicial }: { inicial: IGrupoConceptos[] }) {
  const [grupos, setGrupos] = React.useState(inicial);
  const [edicion, setEdicion] = React.useState<Edicion | null>(null);
  const [detalle, setDetalle] = React.useState<IGrupoConceptosDetalle | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const ver = async (g: IGrupoConceptos) => {
    const r = await ejecutarAccion(() => grupoConceptosServerAction(g.codigo));
    if (r) setDetalle(r);
  };
  const guardar = async () => {
    if (!edicion) return;
    setOcupado(true);
    const e = edicion;
    const r = await ejecutarAccion(
      () => (e.nuevo ? crearGrupoConceptosServerAction(Number(e.codigo), e.nombre) : actualizarGrupoConceptosServerAction(Number(e.codigo), e.nombre, e.activo)),
      "Grupo guardado.",
    );
    setOcupado(false);
    if (r) {
      setGrupos((gs) => (gs.some((g) => g.codigo === r.codigo) ? gs.map((g) => (g.codigo === r.codigo ? r : g)) : [...gs, r]).sort((a, b) => a.codigo - b.codigo));
      setEdicion(null);
    }
  };

  const columnas: Columna<IGrupoConceptos>[] = [
    { id: "c", titulo: "Código", valor: (g) => g.codigo, alinear: "der", ancho: "6rem" },
    { id: "n", titulo: "Grupo", valor: (g) => g.nombre },
    { id: "e", titulo: "Estado", valor: (g) => (g.activo ? "Activo" : "Inactivo"), celda: (g) => <Pill tono={g.activo ? "exito" : "neutro"}>{g.activo ? "Activo" : "Inactivo"}</Pill> },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      ordenable: false,
      celda: (g) => <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={(ev) => (ev.stopPropagation(), setEdicion({ nuevo: false, codigo: String(g.codigo), nombre: g.nombre, activo: g.activo }))} />,
    },
  ];

  return (
    <Tarjeta
      sinPadding
      titulo='Grupos de conceptos'
      descripcion='Seleccione un grupo para ver sus conceptos.'
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setEdicion({ nuevo: true, codigo: "", nombre: "", activo: true })}>
          Nuevo grupo
        </Boton>
      }>
      <Tabla columnas={columnas} filas={grupos} clave={(g) => g.codigo} buscar='Buscar grupo' exportar='grupos-conceptos' alSeleccionar={ver} vacio='No hay grupos de conceptos.' />

      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        titulo={edicion?.nuevo ? "Nuevo grupo de conceptos" : "Editar grupo de conceptos"}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={ocupado || !edicion?.codigo || !edicion.nombre.trim()} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {edicion ? (
          <div className='flex flex-col gap-4'>
            <Campo etiqueta='Código' requerido>
              <Entrada type='number' min={1} value={edicion.codigo} disabled={!edicion.nuevo} onChange={(e) => setEdicion({ ...edicion, codigo: e.target.value })} />
            </Campo>
            <Campo etiqueta='Nombre' requerido>
              <Entrada value={edicion.nombre} maxLength={80} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} />
            </Campo>
            {!edicion.nuevo ? (
              <label className='flex items-center gap-2 text-sm'>
                <input type='checkbox' checked={edicion.activo} onChange={(e) => setEdicion({ ...edicion, activo: e.target.checked })} />
                Activo
              </label>
            ) : null}
          </div>
        ) : null}
      </PanelLateral>

      <PanelLateral abierto={!!detalle} alCambiar={(v) => !v && setDetalle(null)} titulo={detalle ? `${detalle.codigo} · ${detalle.nombre}` : ""} descripcion={detalle ? `${detalle.conceptos.length} conceptos` : ""}>
        {detalle ? (
          detalle.conceptos.length ? (
            <ul className='divide-y divide-border text-sm'>
              {detalle.conceptos.map((c, i) => (
                <li key={c.conceptoId ?? i} className='flex gap-3 py-2'>
                  <span className='w-12 font-mono text-xs text-muted-foreground'>{c.codigo ?? "—"}</span>
                  <span>{c.nombre || "—"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-sm text-muted-foreground'>El grupo no tiene conceptos.</p>
          )
        ) : null}
      </PanelLateral>
    </Tarjeta>
  );
}
