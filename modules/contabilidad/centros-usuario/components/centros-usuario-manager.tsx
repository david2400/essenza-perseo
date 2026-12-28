"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Pagina, PanelLateral, Persona, SeleccionMultiple, Selector, Tabla, Tarjeta, col, type Columna, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";
import { BuscadorEmpleado, type IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import { asignarPermisoCentroServerAction, eliminarPermisoCentroServerAction, subcentrosConPermisoServerAction } from "@/app/[locale]/(protected)/contabilidad/centros-usuario/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPermisoCentro } from "@/server/domains/contabilidad/centros-usuario/types";
import type { ICentroContable } from "@/server/domains/contabilidad/catalogos/types";

/**
 * Permisos de usuario por centro contable (UsuariosCentrosContables del PHP). El permiso se da al usuario del
 * empleado; 0 significa todos los centros o todos los subcentros. Sin permisos, el reporte de nómina contable se rechaza.
 */
export function CentrosUsuarioManager({
  datos,
  permisos,
  centros,
  empleados,
  demo = true,
}: {
  datos: Record<"centros" | "subcentros", Registro[]>;
  permisos: IPermisoCentro[];
  centros: ICentroContable[];
  empleados: IEmpleadoBusqueda[];
  demo?: boolean;
}) {
  const [filas, setFilas] = React.useState(permisos);
  const [abierto, setAbierto] = React.useState(false);
  const [empleado, setEmpleado] = React.useState<IEmpleadoBusqueda | null>(null);
  const [centro, setCentro] = React.useState("");
  const [subs, setSubs] = React.useState<string[]>([]);
  const [conPermiso, setConPermiso] = React.useState<number[]>([]);
  const [eliminar, setEliminar] = React.useState<IPermisoCentro | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const porId = React.useMemo(() => new Map(empleados.map((e) => [e.id, e])), [empleados]);
  const centroDe = (codigo: number) => centros.find((c) => Number(c.codigo) === codigo);
  const nombreCentro = (codigo: number) => (codigo === 0 ? "Todos" : `${codigo}${centroDe(codigo) ? ` · ${centroDe(codigo)!.nombre}` : ""}`);
  const nombreSub = (c: number, s: number) => (s === 0 ? "Todos" : `${s}${centroDe(c)?.subcentros.find((x) => Number(x.codigo) === s) ? ` · ${centroDe(c)!.subcentros.find((x) => Number(x.codigo) === s)!.nombre}` : ""}`);

  const opcionesSub = React.useMemo(() => {
    const c = Number(centro);
    if (centro === "" || c === 0) return [{ valor: "0", texto: "Todos" }];
    const codigos = new Set<number>([...(centroDe(c)?.subcentros.map((s) => Number(s.codigo)) ?? []), ...conPermiso]);
    return [{ valor: "0", texto: "Todos" }, ...[...codigos].sort((a, b) => a - b).map((s) => ({ valor: String(s), texto: nombreSub(c, s) }))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centro, conPermiso, centros]);

  const elegirCentro = async (v: string, e = empleado) => {
    setCentro(v);
    const c = Number(v);
    setSubs(v === "" ? [] : c === 0 ? ["0"] : filas.filter((x) => e && x.empleadoId === e.id && x.centro === c).map((x) => String(x.subcentro)));
    setConPermiso([]);
    if (v !== "" && c !== 0) {
      const r = await ejecutarAccion(() => subcentrosConPermisoServerAction(c));
      if (r) setConPermiso(r);
    }
  };
  const asignar = async () => {
    if (!empleado || centro === "") return;
    setOcupado(true);
    const id = empleado.id;
    const c = Number(centro);
    const s = subs.map(Number);
    const r = await ejecutarAccion(() => asignarPermisoCentroServerAction(id, c, s), "Permisos guardados.");
    setOcupado(false);
    if (r) {
      setFilas(r);
      setAbierto(false);
    }
  };
  const confirmarEliminar = async () => {
    const p = eliminar;
    setEliminar(null);
    if (!p) return;
    const r = await ejecutarAccion(() => eliminarPermisoCentroServerAction(p.id), "Permiso retirado.");
    if (r) setFilas(r);
  };

  const nombre = (p: IPermisoCentro) => porId.get(p.empleadoId)?.nombre ?? `Empleado ${p.empleadoId}`;
  const columnas: Columna<IPermisoCentro>[] = [
    { id: "e", titulo: "Usuario (empleado)", valor: (p) => `${nombre(p)} ${p.cedula}`, celda: (p) => <Persona nombre={nombre(p)} detalle={`CC ${p.cedula}`} />, fija: true },
    { id: "c", titulo: "Centro", valor: (p) => nombreCentro(p.centro) },
    { id: "s", titulo: "Subcentro", valor: (p) => nombreSub(p.centro, p.subcentro) },
    { id: "acc", titulo: <span className='sr-only'>Acciones</span>, alinear: "der", ordenable: false, celda: (p) => <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar permiso' tono='peligro' onClick={() => setEliminar(p)} /> },
  ];
  const opcionesCentro = [{ valor: "0", texto: "0 · Todos los centros" }, ...centros.map((c) => ({ valor: String(Number(c.codigo)), texto: `${c.codigo} · ${c.nombre}` }))];
  const centrosReg = datos.centros.map((c) => ({ valor: String(c.codigo), texto: `${c.codigo} · ${c.nombre}` }));

  return (
    <Pagina eyebrow='Contabilidad' titulo='Centros contables por usuario' descripcion='Un usuario solo consulta la información contable de los centros que tiene asignados.' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
        <Tarjeta
          sinPadding
          titulo='Permisos por usuario'
          descripcion='El permiso se asigna al usuario del sistema del empleado.'
          acciones={
            <Boton variante='primario' icono={HiOutlinePlus} onClick={() => (setAbierto(true), setEmpleado(null), setCentro(""), setSubs([]))}>
              Asignar centros
            </Boton>
          }>
          <Tabla columnas={columnas} filas={filas} clave={(p) => p.id} buscar='Buscar usuario' exportar='permisos-centros-contables' vacio='No hay permisos asignados. Sin permisos, el reporte de nómina contable no se puede consultar.' />
        </Tarjeta>
        <Tarjeta titulo='Centros de costo' descripcion='Inactive los centros de costo que ya no deben usarse.'>
          <CatalogoRemoto
            tipo='subcentros'
            singular='el centro de costo'
            filas={datos.subcentros}
            columnas={[col.texto("centro", "C. operación"), col.texto("nombre", "Centro de costo")]}
            campos={[
              { id: "centro", etiqueta: "Centro de operación", tipo: "select", opciones: centrosReg, requerido: true },
              { id: "nombre", etiqueta: "Nombre", requerido: true },
            ]}
          />
        </Tarjeta>
      </div>

      <PanelLateral
        abierto={abierto}
        alCambiar={setAbierto}
        titulo='Asignar centros contables'
        descripcion='Reemplaza los subcentros del usuario en el centro elegido.'
        pie={
          <>
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton variante='primario' disabled={ocupado || !empleado || centro === "" || !subs.length} onClick={asignar}>
              Guardar
            </Boton>
          </>
        }>
        <div className='flex flex-col gap-4'>
          <Campo etiqueta='Empleado' requerido>
            <BuscadorEmpleado id='permiso-empleado' empleados={empleados} alElegir={(e) => (setEmpleado(e), centro !== "" && void elegirCentro(centro, e))} />
          </Campo>
          <Campo etiqueta='Centro' requerido>
            <Selector value={centro} vacio='Seleccione…' onChange={(e) => void elegirCentro(e.target.value)} opciones={opcionesCentro} />
          </Campo>
          {centro !== "" ? (
            <Campo etiqueta='Subcentros' requerido>
              {Number(centro) === 0 ? (
                <Aviso tono='info'>Todos los centros incluye todos los subcentros.</Aviso>
              ) : (
                <SeleccionMultiple
                  id='permiso-subcentros'
                  opciones={opcionesSub}
                  valor={subs}
                  alCambiar={(v) => setSubs(v.includes("0") && !subs.includes("0") ? ["0"] : v.filter((x) => x !== "0" || v.length === 1))}
                  buscar
                />
              )}
            </Campo>
          ) : null}
          <p className='text-xs text-muted-foreground'>El empleado debe tener usuario del sistema; si no lo tiene, Perseo rechaza la asignación.</p>
        </div>
      </PanelLateral>

      <Confirmar
        abierto={!!eliminar}
        alCambiar={(v) => !v && setEliminar(null)}
        titulo='Quitar permiso'
        mensaje={eliminar ? `${nombre(eliminar)} deja de ver el centro ${nombreCentro(eliminar.centro)}, subcentro ${nombreSub(eliminar.centro, eliminar.subcentro)}.` : ""}
        textoAccion='Quitar'
        variante='peligro'
        alConfirmar={confirmarEliminar}
      />
    </Pagina>
  );
}
