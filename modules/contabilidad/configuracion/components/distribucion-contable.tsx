"use client";

import * as React from "react";
import { HiOutlineNoSymbol, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, MESES, PanelLateral, SeleccionMultiple, Selector, Tabla, Tarjeta, type Columna } from "@/components/perseo";
import { BuscadorEmpleado, type IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import { crearDistribucionServerAction, inactivarDistribucionServerAction } from "@/app/[locale]/(protected)/contabilidad/configuracion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { TIPOS_DISTRIBUCION, type ICentroContable, type IConceptoContable, type IDistribucion, type ILineaDistribucion, type INuevaDistribucion } from "@/server/domains/contabilidad/catalogos/types";

const vacia = (): INuevaDistribucion => ({ tipo: "ET", empleadoId: null, conceptoIds: [], centro: "", subcentro: "", frecuencia: "I", anio: null, mes: null, detalle: [{ centro: "", subcentro: "", porcentaje: 100, plan: null }] });
const suma = (ls: ILineaDistribucion[]) => Math.round(ls.reduce((s, l) => s + (Number(l.porcentaje) || 0) * 100, 0)) / 100;

/**
 * Distribución contable (Distribucion_controller del PHP): reparte el costo de un empleado, o de un centro y
 * subcentro, entre centros con porcentajes que suman 100. Con conceptos se crea una distribución por concepto.
 */
export function DistribucionContable({ inicial, conceptos, centros, empleados }: { inicial: IDistribucion[]; conceptos: IConceptoContable[]; centros: ICentroContable[]; empleados: IEmpleadoBusqueda[] }) {
  const [filas, setFilas] = React.useState(inicial);
  const [nueva, setNueva] = React.useState<INuevaDistribucion | null>(null);
  const [empleado, setEmpleado] = React.useState<IEmpleadoBusqueda | null>(null);
  const [inactivar, setInactivar] = React.useState<IDistribucion | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const porId = React.useMemo(() => new Map(empleados.map((e) => [e.id, e])), [empleados]);
  const centroOps = centros.map((c) => ({ valor: c.codigo, texto: `${c.codigo} · ${c.nombre}` }));
  const subOps = (centro: string) => (centros.find((c) => c.codigo === centro)?.subcentros ?? []).map((s) => ({ valor: s.codigo, texto: `${s.codigo} · ${s.nombre}` }));
  const nombreSub = (centro: string, sub: string) => centros.find((c) => c.codigo === centro)?.subcentros.find((s) => s.codigo === sub)?.nombre;
  const tipo = nueva ? TIPOS_DISTRIBUCION.find((t) => t.valor === nueva.tipo)! : null;

  const linea = (i: number, c: Partial<ILineaDistribucion>) => setNueva((n) => n && { ...n, detalle: n.detalle.map((l, k) => (k === i ? { ...l, ...c } : l)) });
  const guardar = async () => {
    if (!nueva) return;
    setOcupado(true);
    const d = { ...nueva, empleadoId: empleado?.id ?? null };
    const r = await ejecutarAccion(() => crearDistribucionServerAction(d), "Distribución creada.");
    setOcupado(false);
    if (r) {
      setFilas(r);
      setNueva(null);
      setEmpleado(null);
    }
  };
  const confirmarInactivar = async () => {
    const x = inactivar;
    setInactivar(null);
    if (!x) return;
    const r = await ejecutarAccion(() => inactivarDistribucionServerAction(x.id), "Distribución inactivada.");
    if (r) setFilas(r);
  };

  const origen = (x: IDistribucion) => (x.empleadoId ? `${porId.get(x.empleadoId)?.nombre ?? ""} CC ${x.cedula}`.trim() : `${x.centro} / ${x.subcentro}`);
  const columnas: Columna<IDistribucion>[] = [
    { id: "t", titulo: "Tipo", valor: (x) => x.tipo, ancho: "5rem" },
    { id: "o", titulo: "Empleado o centro", valor: origen },
    { id: "c", titulo: "Concepto", valor: (x) => (x.conceptoId ? `${x.conceptoCodigo ?? ""} ${x.conceptoNombre}`.trim() : "Todos") },
    { id: "f", titulo: "Frecuencia", valor: (x) => (x.frecuencia === "U" ? `Única ${MESES[(x.mes ?? 1) - 1] ?? ""} ${x.anio ?? ""}` : "Indefinida") },
    {
      id: "d",
      titulo: "Distribución",
      valor: (x) => x.detalle.map((l) => `${l.centro}/${l.subcentro} ${l.porcentaje}%`).join(", "),
      celda: (x) => (
        <ul className='text-xs'>
          {x.detalle.map((l, i) => (
            <li key={i}>
              {l.centro} / {l.subcentro} {nombreSub(l.centro, l.subcentro) ? `(${nombreSub(l.centro, l.subcentro)})` : ""} · <b>{l.porcentaje}%</b>
            </li>
          ))}
        </ul>
      ),
    },
    { id: "acc", titulo: <span className='sr-only'>Acciones</span>, alinear: "der", ordenable: false, celda: (x) => <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => setInactivar(x)} /> },
  ];
  const total = nueva ? suma(nueva.detalle) : 0;

  return (
    <Tarjeta
      sinPadding
      titulo='Distribución contable'
      descripcion='Distribuciones activas. El detalle de cada una debe sumar 100%.'
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => (setNueva(vacia()), setEmpleado(null))}>
          Nueva distribución
        </Boton>
      }>
      <Tabla columnas={columnas} filas={filas} clave={(x) => x.id} buscar='Buscar' exportar='distribucion-contable' densa porPagina={25} vacio='No hay distribuciones activas.' />

      <PanelLateral
        abierto={!!nueva}
        alCambiar={(v) => !v && setNueva(null)}
        ancho='xl'
        titulo='Nueva distribución contable'
        pie={
          <>
            <Boton onClick={() => setNueva(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={ocupado || total !== 100} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {nueva && tipo ? (
          <div className='flex flex-col gap-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Campo etiqueta='Tipo' requerido>
                <Selector value={nueva.tipo} onChange={(e) => setNueva({ ...nueva, tipo: e.target.value as INuevaDistribucion["tipo"] })} opciones={TIPOS_DISTRIBUCION.map((t) => ({ valor: t.valor, texto: `${t.valor} · ${t.texto}` }))} />
              </Campo>
              {tipo.empleado ? (
                <Campo etiqueta='Empleado' requerido>
                  <BuscadorEmpleado id='distribucion-empleado' empleados={empleados} alElegir={setEmpleado} />
                </Campo>
              ) : (
                <div className='grid grid-cols-2 gap-3'>
                  <Campo etiqueta='Centro' requerido>
                    <Selector value={nueva.centro} vacio='Seleccione…' onChange={(e) => setNueva({ ...nueva, centro: e.target.value, subcentro: "" })} opciones={centroOps} />
                  </Campo>
                  <Campo etiqueta='Subcentro' requerido>
                    <Selector value={nueva.subcentro} vacio='Seleccione…' onChange={(e) => setNueva({ ...nueva, subcentro: e.target.value })} opciones={subOps(nueva.centro)} />
                  </Campo>
                </div>
              )}
            </div>
            {tipo.conceptos ? (
              <Campo etiqueta='Conceptos' requerido>
                <SeleccionMultiple
                  id='distribucion-conceptos'
                  opciones={conceptos.map((c) => ({ valor: String(c.id), texto: `${c.codigo} · ${c.nombre}` }))}
                  valor={nueva.conceptoIds.map(String)}
                  alCambiar={(v) => setNueva({ ...nueva, conceptoIds: v.map(Number) })}
                  buscar
                />
              </Campo>
            ) : null}
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Frecuencia' requerido>
                <Selector className='w-40' value={nueva.frecuencia} onChange={(e) => setNueva({ ...nueva, frecuencia: e.target.value as "I" | "U" })} opciones={[{ valor: "I", texto: "Indefinida" }, { valor: "U", texto: "Única" }]} />
              </Campo>
              {nueva.frecuencia === "U" ? (
                <>
                  <Campo etiqueta='Año' requerido>
                    <Entrada type='number' className='w-24' min={2000} max={2100} value={nueva.anio ?? ""} onChange={(e) => setNueva({ ...nueva, anio: e.target.value ? Number(e.target.value) : null })} />
                  </Campo>
                  <Campo etiqueta='Mes' requerido>
                    <Selector className='w-36' value={nueva.mes ? String(nueva.mes) : ""} vacio='Seleccione…' onChange={(e) => setNueva({ ...nueva, mes: e.target.value ? Number(e.target.value) : null })} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
                  </Campo>
                </>
              ) : null}
            </div>

            <div>
              <p className='mb-2 text-sm font-medium'>Detalle</p>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='border-b border-border text-left text-xs text-muted-foreground'>
                    <th className='px-2 py-2 font-medium'>Centro</th>
                    <th className='px-2 py-2 font-medium'>Subcentro</th>
                    <th className='px-2 py-2 font-medium'>%</th>
                    <th className='px-2 py-2 font-medium'>Plan</th>
                    <th>
                      <span className='sr-only'>Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-border'>
                  {nueva.detalle.map((l, i) => (
                    <tr key={i}>
                      <td className='px-2 py-1.5'>
                        <Selector aria-label={`Centro fila ${i + 1}`} value={l.centro} vacio='Seleccione…' onChange={(e) => linea(i, { centro: e.target.value, subcentro: "" })} opciones={centroOps} />
                      </td>
                      <td className='px-2 py-1.5'>
                        <Selector aria-label={`Subcentro fila ${i + 1}`} value={l.subcentro} vacio='Seleccione…' onChange={(e) => linea(i, { subcentro: e.target.value })} opciones={subOps(l.centro)} />
                      </td>
                      <td className='px-2 py-1.5'>
                        <Entrada aria-label={`Porcentaje fila ${i + 1}`} type='number' className='w-24' min={0.01} max={100} step={0.01} value={l.porcentaje} onChange={(e) => linea(i, { porcentaje: Number(e.target.value) })} />
                      </td>
                      <td className='px-2 py-1.5'>
                        <Entrada aria-label={`Plan fila ${i + 1}`} type='number' className='w-24' value={l.plan ?? ""} onChange={(e) => linea(i, { plan: e.target.value ? Number(e.target.value) : null })} />
                      </td>
                      <td className='px-2 py-1.5 text-right'>
                        <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar fila' tono='peligro' disabled={nueva.detalle.length === 1} onClick={() => setNueva({ ...nueva, detalle: nueva.detalle.filter((_, k) => k !== i) })} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className='mt-2 flex items-center justify-between'>
                <Boton icono={HiOutlinePlus} onClick={() => setNueva({ ...nueva, detalle: [...nueva.detalle, { centro: "", subcentro: "", porcentaje: Math.max(0, Math.round((100 - total) * 100) / 100), plan: null }] })}>
                  Agregar centro
                </Boton>
                <span className={total === 100 ? "text-sm font-medium" : "text-sm font-medium text-destructive"}>Suma: {total}%</span>
              </div>
            </div>
            {tipo.conceptos && nueva.conceptoIds.length > 1 ? <Aviso tono='info'>Se crea una distribución por cada concepto, con el mismo detalle.</Aviso> : null}
          </div>
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={!!inactivar}
        alCambiar={(v) => !v && setInactivar(null)}
        titulo='Inactivar distribución'
        mensaje={inactivar ? `Se inactiva la distribución de ${origen(inactivar)}${inactivar.conceptoId ? ` para ${inactivar.conceptoNombre}` : ""}.` : ""}
        textoAccion='Inactivar'
        variante='peligro'
        alConfirmar={confirmarInactivar}
      />
    </Tarjeta>
  );
}
