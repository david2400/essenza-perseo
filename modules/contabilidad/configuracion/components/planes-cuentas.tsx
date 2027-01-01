"use client";

import * as React from "react";
import { HiOutlineNoSymbol, HiOutlinePencilSquare, HiOutlinePlus } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Confirmar, Entrada, Selector, Tabla, Tarjeta, type Columna } from "@/components/perseo";
import { guardarPlanCuentasServerAction, inactivarPlanCuentasServerAction, planCuentasServerAction } from "@/app/[locale]/(protected)/contabilidad/configuracion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFilaPlan, ILineaPlan, IPlanCuentas } from "@/server/domains/contabilidad/catalogos/types";

type FilaEdicion = ILineaPlan & { nombre: string };
type Edicion = { codigo: number | null; nombre: string; filas: FilaEdicion[] };
type CampoTexto = "cuenta" | "centro" | "subcentro" | "contrapartida" | "centroContrapartida" | "subcentroContrapartida";

const llave = (x: { grupoId: number; abreviado: string }) => `${x.grupoId}|${x.abreviado}`;
const vacia = (f: IFilaPlan): FilaEdicion => ({ ...f, cuenta: "", naturaleza: "", centro: "", subcentro: "", contrapartida: "", centroContrapartida: "", subcentroContrapartida: "" });

/** Límites de AccountingPlanService. El centro y el subcentro de la contrapartida son numéricos. */
const CAMPOS: { id: CampoTexto; titulo: string; max: number; ancho: string; numero?: boolean }[] = [
  { id: "cuenta", titulo: "Nro. cuenta", max: 20, ancho: "w-32" },
  { id: "centro", titulo: "Centro operación", max: 3, ancho: "w-20" },
  { id: "subcentro", titulo: "Centro costo", max: 6, ancho: "w-24" },
  { id: "contrapartida", titulo: "Cuenta contrapartida", max: 20, ancho: "w-32" },
  { id: "centroContrapartida", titulo: "Centro operación contrap.", max: 9, ancho: "w-24", numero: true },
  { id: "subcentroContrapartida", titulo: "Centro costo contrap.", max: 9, ancho: "w-24", numero: true },
];

/**
 * Planes de cuentas (PucAfecta_controller del PHP): un nombre y la cuenta de cada grupo de conceptos o concepto sin
 * grupo. Las filas sin número de cuenta no se guardan.
 */
export function PlanesCuentas({ inicial, filas }: { inicial: IPlanCuentas[]; filas: IFilaPlan[] }) {
  const [planes, setPlanes] = React.useState(inicial);
  const [edicion, setEdicion] = React.useState<Edicion | null>(null);
  const [porInactivar, setPorInactivar] = React.useState<IPlanCuentas | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const [filtro, setFiltro] = React.useState("");

  const abrir = (e: Edicion) => {
    setFiltro("");
    setEdicion(e);
  };
  const editar = async (p: IPlanCuentas) => {
    setOcupado(true);
    const d = await ejecutarAccion(() => planCuentasServerAction(p.codigo));
    setOcupado(false);
    if (!d) return;
    const guardadas = new Map(d.lineas.map((l) => [llave(l), l]));
    const activas = new Set(filas.map(llave));
    abrir({
      codigo: d.codigo,
      nombre: d.nombre,
      // Al editar, el PHP también muestra los grupos inactivos: sin ellos, guardar borraría su cuenta.
      filas: [
        ...filas.map((f) => ({ ...vacia(f), ...guardadas.get(llave(f)) })),
        ...d.lineas.filter((l) => !activas.has(llave(l))).map((l) => ({ ...l, nombre: "Grupo o concepto inactivo" })),
      ],
    });
  };
  const guardar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!edicion) return;
    setOcupado(true);
    const lineas = edicion.filas.map(({ nombre: _n, ...l }) => l);
    const r = await ejecutarAccion(() => guardarPlanCuentasServerAction(edicion.codigo, { nombre: edicion.nombre, lineas }), "Plan de cuentas guardado.");
    setOcupado(false);
    if (!r) return;
    setPlanes((ps) => [...ps.filter((p) => p.codigo !== r.codigo), r].sort((a, b) => a.codigo - b.codigo));
    setEdicion(null);
  };
  const inactivar = async () => {
    const p = porInactivar;
    setPorInactivar(null);
    if (!p) return;
    const r = await ejecutarAccion(() => inactivarPlanCuentasServerAction(p.codigo), "Plan de cuentas inactivado.");
    if (r) setPlanes(r);
  };

  if (edicion) {
    const cambiar = (k: string, c: Partial<FilaEdicion>) => setEdicion((e) => e && { ...e, filas: e.filas.map((f) => (llave(f) === k ? { ...f, ...c } : f)) });
    const texto = filtro.trim().toLocaleLowerCase("es-CO");
    const visibles = edicion.filas.filter((f) => !texto || `${f.grupoId} ${f.abreviado} ${f.nombre} ${f.cuenta}`.toLocaleLowerCase("es-CO").includes(texto));
    const conCuenta = edicion.filas.filter((f) => f.cuenta.trim()).length;
    return (
      <form onSubmit={guardar}>
        <Tarjeta
          titulo={edicion.codigo === null ? "Nuevo plan de cuentas" : `Editar plan de cuentas ${edicion.codigo}`}
          descripcion={`${conCuenta} de ${edicion.filas.length} grupos y conceptos tienen cuenta. Los que no la tienen no se guardan.`}
          acciones={
            <>
              <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
              <Boton variante='primario' type='submit' disabled={ocupado || !edicion.nombre.trim()}>
                Guardar
              </Boton>
            </>
          }>
          <div className='mb-4 grid gap-4 sm:grid-cols-2'>
            <Campo etiqueta='Nombre del plan de cuentas' requerido htmlFor='plan-nombre'>
              <Entrada id='plan-nombre' value={edicion.nombre} maxLength={50} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} />
            </Campo>
            <Campo etiqueta='Buscar grupo o concepto' htmlFor='plan-filtro'>
              <Entrada id='plan-filtro' type='search' value={filtro} onChange={(e) => setFiltro(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} />
            </Campo>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead>
                <tr className='border-b border-border text-xs text-muted-foreground'>
                  <th scope='col' className='p-2 font-medium'>Grupo o concepto</th>
                  <th scope='col' className='p-2 font-medium'>Nro. cuenta</th>
                  <th scope='col' className='p-2 font-medium'>Naturaleza</th>
                  {CAMPOS.slice(1).map((c) => (
                    <th key={c.id} scope='col' className='p-2 font-medium'>{c.titulo}</th>
                  ))}
                </tr>
              </thead>
              <tbody className='divide-y divide-border'>
                {visibles.map((f) => {
                  const k = llave(f);
                  const entrada = (c: (typeof CAMPOS)[number]) => (
                    <td key={c.id} className='p-1.5'>
                      <Entrada
                        aria-label={`${c.titulo} de ${f.nombre}`}
                        className={c.ancho}
                        inputMode={c.numero ? "numeric" : undefined}
                        maxLength={c.max}
                        value={f[c.id]}
                        onChange={(e) => cambiar(k, { [c.id]: c.numero ? e.target.value.replace(/\D/g, "") : e.target.value })}
                      />
                    </td>
                  );
                  return (
                    <tr key={k}>
                      <th scope='row' className='min-w-48 p-2 font-normal'>
                        <span className='mr-2 font-mono text-xs text-muted-foreground'>{f.abreviado ? `${f.grupoId} · ${f.abreviado}` : f.grupoId}</span>
                        {f.nombre}
                      </th>
                      {entrada(CAMPOS[0]!)}
                      <td className='p-1.5'>
                        <Selector
                          aria-label={`Naturaleza de ${f.nombre}`}
                          className='w-28'
                          value={f.naturaleza}
                          vacio='—'
                          opciones={[{ valor: "D", texto: "Débito" }, { valor: "C", texto: "Crédito" }]}
                          onChange={(e) => cambiar(k, { naturaleza: e.target.value as ILineaPlan["naturaleza"] })}
                        />
                      </td>
                      {CAMPOS.slice(1).map(entrada)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {visibles.length ? null : <p className='p-4 text-sm text-muted-foreground'>No hay grupos ni conceptos que coincidan.</p>}
          </div>
        </Tarjeta>
      </form>
    );
  }

  const columnas: Columna<IPlanCuentas>[] = [
    { id: "c", titulo: "Id", valor: (p) => p.codigo, ancho: "6rem" },
    { id: "n", titulo: "Nombre", valor: (p) => p.nombre },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      ordenable: false,
      celda: (p) => (
        <span className='inline-flex gap-0.5'>
          <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' disabled={ocupado} onClick={() => editar(p)} />
          <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => setPorInactivar(p)} />
        </span>
      ),
    },
  ];
  return (
    <Tarjeta
      sinPadding
      titulo='Planes de cuentas'
      descripcion='Cada plan indica la cuenta de los grupos de conceptos. Se asigna al empleado en su hoja de vida.'
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => abrir({ codigo: null, nombre: "", filas: filas.map(vacia) })}>
          Nuevo plan
        </Boton>
      }>
      <Tabla columnas={columnas} filas={planes} clave={(p) => p.codigo} buscar='Buscar plan' exportar='planes-cuentas' vacio='No hay planes de cuentas.' />
      <Confirmar
        abierto={porInactivar !== null}
        alCambiar={(v) => !v && setPorInactivar(null)}
        titulo='Inactivar plan de cuentas'
        mensaje={`«${porInactivar?.nombre ?? ""}» dejará de aparecer en esta lista y en la hoja de vida. Desde aquí no se puede volver a activar.`}
        textoAccion='Inactivar'
        variante='peligro'
        alConfirmar={() => void inactivar()}
      />
    </Tarjeta>
  );
}
