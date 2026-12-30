"use client";

import * as React from "react";
import { HiOutlineArrowsRightLeft, HiOutlineCheck, HiOutlineLockClosed, HiOutlineLockOpen, HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Casilla, Entrada, MESES, Pagina, Persona, PestanaContenido, Pestanas, Pill, SeleccionMultiple, Selector, Tabla, Tarjeta, fecha, type Columna, Indicacion } from "@/components/perseo";
import {
  alternarBloqueoServerAction,
  guardarBloqueoServerAction,
  empleadosProgramadosServerAction,
  guardarNomenclaturaServerAction,
  nomenclaturaServerAction,
  programadoresTurnosServerAction,
  reasignarProgramadorTurnosServerAction,
} from "@/app/[locale]/(protected)/programacion/bloqueos/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IBloqueo, INuevoBloqueo, IEmpleadoProgramacion, IEmpleadoProgramado, IProgramadorTurnos, IReemplazoNomenclatura } from "../models/programacion.interface";

type Op = { valor: string; texto: string };

/**
 * Programadores de turnos (ProgramadorTurnos del PHP): reasignar la persona que programa los turnos y la
 * nomenclatura de jornadas y bloqueo de la programación por periodo y unidad (ProgramacionBloqueo).
 */
export function BloqueosManager({ demo = true, bloqueos, empleados, areas, cargos, unidades }: { demo?: boolean; bloqueos: IBloqueo[]; empleados: IEmpleadoProgramacion[]; areas: Op[]; cargos: Op[]; unidades: Op[] }) {
  return (
    <Pagina eyebrow='Programación de turnos' titulo='Bloqueos y programadores' descripcion='Persona que asigna turnos a cada empleado, nomenclatura de jornadas y bloqueo de la programación.' demo={demo}>
      <Pestanas
        defecto='programadores'
        items={[
          { valor: "programadores", texto: "Programadores de turnos" },
          { valor: "nomenclatura", texto: "Nomenclatura" },
          { valor: "bloqueos", texto: "Bloqueo de programación" },
        ]}>
        <PestanaContenido valor='programadores'>
          <Programadores empleados={empleados} areas={areas} cargos={cargos} />
        </PestanaContenido>
        <PestanaContenido valor='nomenclatura'>
          <Nomenclatura />
        </PestanaContenido>
        <PestanaContenido valor='bloqueos'>
          <Bloqueos iniciales={bloqueos} unidades={unidades} />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}

/** Formulario de reasignación del personal encargado de programar turnos (listar / editar del PHP). */
function Programadores({ empleados, areas, cargos }: { empleados: IEmpleadoProgramacion[]; areas: Op[]; cargos: Op[] }) {
  const porId = React.useMemo(() => new Map(empleados.map((e) => [e.id, e])), [empleados]);
  const [programadores, setProgramadores] = React.useState<IProgramadorTurnos[]>([]);
  const [filtroProg, setFiltroProg] = React.useState<string[]>([]);
  const [filtroAreas, setFiltroAreas] = React.useState<string[]>([]);
  const [filtroCargos, setFiltroCargos] = React.useState<string[]>([]);
  const [empleado, setEmpleado] = React.useState<IEmpleadoProgramacion | null>(null);
  const [filas, setFilas] = React.useState<IEmpleadoProgramado[] | null>(null);
  const [marcados, setMarcados] = React.useState<Set<number>>(new Set());
  const [nuevo, setNuevo] = React.useState<IEmpleadoProgramacion | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const cargarProgramadores = React.useCallback(async () => {
    const r = await programadoresTurnosServerAction();
    if (r.success) setProgramadores(r.data);
  }, []);
  React.useEffect(() => {
    void cargarProgramadores();
  }, [cargarProgramadores]);

  const nombre = (id: number | null, cedula: string) => (id !== null ? porId.get(id)?.nombre : undefined) ?? cedula;
  const opcionesProg = programadores.map((p) => ({ valor: String(p.empleadoId), texto: `${nombre(p.empleadoId, p.cedula)} (${p.cedula})` }));

  const consultar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => empleadosProgramadosServerAction({ programadores: filtroProg.map(Number), areas: filtroAreas.map(Number), cargos: filtroCargos.map(Number), empleadoId: empleado?.id ?? null }));
    setOcupado(false);
    setFilas(r);
    setMarcados(new Set());
  };
  const reasignar = async () => {
    setOcupado(true);
    const n = await ejecutarAccion(() => reasignarProgramadorTurnosServerAction([...marcados], nuevo?.id ?? null), "Registros actualizados correctamente");
    setOcupado(false);
    if (n !== null) {
      await Promise.all([consultar(), cargarProgramadores()]);
      setNuevo(null);
    }
  };

  const todos = filas !== null && filas.length > 0 && marcados.size === filas.length;
  const columnas: Columna<IEmpleadoProgramado>[] = [
    {
      id: "sel",
      titulo: <Casilla aria-label='Seleccionar todos' checked={todos} onChange={() => setMarcados(todos ? new Set() : new Set(filas?.map((f) => f.empleadoId)))} />,
      ancho: "2.5rem",
      celda: (f) => <Casilla aria-label={`Seleccionar ${f.cedula}`} checked={marcados.has(f.empleadoId)} onChange={() => setMarcados((s) => { const x = new Set(s); if (x.has(f.empleadoId)) x.delete(f.empleadoId); else x.add(f.empleadoId); return x; })} />,
    },
    { id: "c", titulo: "Nro identificación", valor: (f) => f.cedula },
    { id: "n", titulo: "Nombre empleado", valor: (f) => nombre(f.empleadoId, f.cedula), celda: (f) => <Persona nombre={nombre(f.empleadoId, f.cedula)} detalle={f.externo ? "Externo" : undefined} /> },
    { id: "ca", titulo: "Cargo", valor: (f) => porId.get(f.empleadoId)?.cargo ?? "" },
    { id: "p", titulo: "Nombre programador turno", valor: (f) => (f.programadorId ? nombre(f.programadorId, f.programadorCedula) : "Sin programador") },
  ];

  return (
    <div className='space-y-4'>
      <Tarjeta titulo='Reasignación del personal encargado de programar turnos'>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end'>
          <Campo etiqueta='Programador actual' htmlFor='pt-prog'>
            <SeleccionMultiple id='pt-prog' opciones={opcionesProg} valor={filtroProg} alCambiar={setFiltroProg} vacio='Todos' buscar />
          </Campo>
          <Campo etiqueta='Área' htmlFor='pt-area'>
            <SeleccionMultiple id='pt-area' opciones={areas} valor={filtroAreas} alCambiar={setFiltroAreas} vacio='Todas' buscar />
          </Campo>
          <Campo etiqueta='Cargos' htmlFor='pt-cargo'>
            <SeleccionMultiple id='pt-cargo' opciones={cargos} valor={filtroCargos} alCambiar={setFiltroCargos} vacio='Todos' buscar />
          </Campo>
          <Campo etiqueta='Empleado' htmlFor='pt-emp'>
            <BuscadorEmpleado id='pt-emp' empleados={empleados} alElegir={setEmpleado} />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={consultar} disabled={ocupado}>
            Consultar
          </Boton>
        </div>
      </Tarjeta>
      {filas || ocupado ? null : (
        <Indicacion titulo='Consulte los empleados'>
          Use los filtros que necesite y pulse Consultar. Después marque a quiénes les cambia el programador.
        </Indicacion>
      )}
      {filas ? (
        <Tarjeta
          titulo='Empleados'
          descripcion={`${filas.length} empleado(s) · ${marcados.size} seleccionado(s)`}
          sinPadding
          acciones={
            <div className='flex flex-wrap items-end gap-2'>
              <div className='w-72'>
                <BuscadorEmpleado id='pt-nuevo' empleados={empleados} alElegir={setNuevo} />
              </div>
              <Boton variante='primario' icono={HiOutlineArrowsRightLeft} onClick={reasignar} disabled={ocupado || !marcados.size || !nuevo}>
                Reasignar
              </Boton>
            </div>
          }>
          <p className='px-4 pt-3 text-xs text-muted-foreground'>Nuevo programador de turnos: busque a la persona y pulse Reasignar.</p>
          <Tabla densa columnas={columnas} filas={filas} clave={(f) => f.empleadoId} buscar exportar='programadores-turnos' porPagina={25} vacio='Sin empleados para el filtro.' />
        </Tarjeta>
      ) : null}
    </div>
  );
}

/** Nomenclatura de jornadas: textos que se reemplazan al pintar la programación (guardarNomenclatura). */
function Nomenclatura() {
  const [pares, setPares] = React.useState<IReemplazoNomenclatura[] | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  React.useEffect(() => {
    void ejecutarAccion(() => nomenclaturaServerAction()).then((r) => setPares(r ?? []));
  }, []);
  const cambiar = (i: number, c: Partial<IReemplazoNomenclatura>) => setPares((ps) => ps!.map((p, j) => (j === i ? { ...p, ...c } : p)));
  const guardar = async () => {
    if (!pares) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarNomenclaturaServerAction(pares), "Nomenclatura guardada.");
    setOcupado(false);
    if (r) setPares(r);
  };
  if (!pares) return null;
  return (
    <Tarjeta
      titulo='Nomenclatura de jornadas'
      descripcion='Los pares con algún lado vacío no se guardan.'
      acciones={
        <div className='flex gap-2'>
          <Boton variante='secundario' icono={HiOutlinePlus} onClick={() => setPares((ps) => [...ps!, { buscar: "", reemplazar: "" }])}>
            Agregar
          </Boton>
          <Boton variante='primario' icono={HiOutlineCheck} onClick={guardar} disabled={ocupado}>
            Guardar
          </Boton>
        </div>
      }>
      {pares.length === 0 ? <p className='text-sm text-muted-foreground'>Sin pares configurados.</p> : null}
      <div className='space-y-2'>
        {pares.map((p, i) => (
          <div key={i} className='grid grid-cols-[1fr_1fr_auto] items-center gap-2'>
            <Entrada aria-label={`Buscar ${i + 1}`} placeholder='Buscar' value={p.buscar} onChange={(e) => cambiar(i, { buscar: e.target.value })} />
            <Entrada aria-label={`Reemplazar ${i + 1}`} placeholder='Reemplazar' value={p.reemplazar} onChange={(e) => cambiar(i, { reemplazar: e.target.value })} />
            <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar' tono='peligro' onClick={() => setPares((ps) => ps!.filter((_, j) => j !== i))} />
          </div>
        ))}
      </div>
    </Tarjeta>
  );
}

function Bloqueos({ iniciales, unidades }: { iniciales: IBloqueo[]; unidades: Op[] }) {
  const hoy = new Date();
  const [bloqueos, setBloqueos] = React.useState(iniciales);
  const [nuevo, setNuevo] = React.useState<INuevoBloqueo>({ anio: hoy.getFullYear(), mes: hoy.getMonth() + 1, unidadId: null, todas: false });
  const [ocupado, setOcupado] = React.useState(false);
  const alternar = async (b: IBloqueo) => {
    const r = await ejecutarAccion(() => alternarBloqueoServerAction(b.id), b.bloqueado ? "Programación desbloqueada." : "Programación bloqueada.");
    if (r) setBloqueos((bs) => bs.map((x) => (x.id === r.id ? r : x)));
  };
  const guardar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarBloqueoServerAction(nuevo), "Bloqueo registrado.");
    setOcupado(false);
    // perseo_java devuelve los bloqueos del mes guardado: se reemplazan solo los de ese mes.
    if (r) setBloqueos((bs) => [...r, ...bs.filter((x) => !(x.anio === nuevo.anio && x.mes === nuevo.mes))].sort((a, b) => b.anio - a.anio || b.mes - a.mes));
  };
  const columnas: Columna<IBloqueo>[] = [
    { id: "p", titulo: "Periodo", valor: (b) => b.anio * 100 + b.mes, celda: (b) => `${MESES[b.mes - 1] ?? b.mes} ${b.anio}` },
    { id: "u", titulo: "Unidad", valor: (b) => b.unidad || "Todas" },
    { id: "e", titulo: "Estado", valor: (b) => (b.bloqueado ? "Bloqueado" : "Abierto"), celda: (b) => <Pill tono={b.bloqueado ? "peligro" : "exito"}>{b.bloqueado ? "Bloqueado" : "Abierto"}</Pill> },
    { id: "f", titulo: "Último cambio", valor: (b) => b.fecha ?? "", celda: (b) => (b.fecha ? `${fecha(b.fecha)}${b.usuario ? ` · ${b.usuario}` : ""}` : "—") },
    {
      id: "a",
      titulo: <span className='sr-only'>Acción</span>,
      alinear: "der",
      celda: (b) => (
        <Boton tamano='sm' icono={b.bloqueado ? HiOutlineLockOpen : HiOutlineLockClosed} onClick={() => alternar(b)}>
          {b.bloqueado ? "Desbloquear" : "Bloquear"}
        </Boton>
      ),
    },
  ];
  return (
    <div className='space-y-4'>
      <Tarjeta titulo='Bloquear un periodo' descripcion='Guardar reemplaza el bloqueo que ya exista para ese mes (o mes y unidad) y lo deja bloqueado.'>
        <div className='flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Año'>
            <Entrada type='number' className='w-24' min={2000} max={2100} value={nuevo.anio} onChange={(e) => setNuevo((n) => ({ ...n, anio: Number(e.target.value) }))} />
          </Campo>
          <Campo etiqueta='Mes'>
            <Selector className='w-36' value={String(nuevo.mes)} onChange={(e) => setNuevo((n) => ({ ...n, mes: Number(e.target.value) }))} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </Campo>
          <Campo etiqueta='Unidad'>
            <Selector className='w-52' value={nuevo.unidadId ? String(nuevo.unidadId) : ""} vacio='Todas' disabled={nuevo.todas} onChange={(e) => setNuevo((n) => ({ ...n, unidadId: e.target.value ? Number(e.target.value) : null }))} opciones={unidades} />
          </Campo>
          <Casilla etiqueta='Una fila por cada unidad' checked={nuevo.todas} onChange={(e) => setNuevo((n) => ({ ...n, todas: e.target.checked, unidadId: e.target.checked ? null : n.unidadId }))} />
          <Boton variante='primario' icono={HiOutlineLockClosed} disabled={ocupado} onClick={guardar}>
            Bloquear
          </Boton>
        </div>
      </Tarjeta>
      <Tarjeta titulo='Bloqueos de los últimos meses' sinPadding>
        <Tabla columnas={columnas} filas={bloqueos} clave={(b) => b.id} densa vacio='Sin bloqueos registrados.' />
      </Tarjeta>
    </div>
  );
}
