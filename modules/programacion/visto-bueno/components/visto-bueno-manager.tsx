"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlineCheckBadge, HiOutlineXCircle } from "react-icons/hi2";
import { Aviso, Boton, Confirmar, Entrada, GrillaKpi, Kpi, MESES, Pagina, Pill, SeleccionMultiple, Selector, Tarjeta, fecha, num } from "@/components/perseo";
import { aprobarVoBoServerAction, consultarVoBoServerAction, quitarVoBoServerAction } from "@/app/[locale]/(protected)/programacion/visto-bueno/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { CLASIFICACIONES, type AgruparVoBo, type EstadoVoBo, type IFiltroVoBo, type IGrupoVoBo, type IVoBoMes, type TipoTrabajador } from "../models/programacion.interface";

type Op = { valor: string; texto: string };

const AGRUPAR: { valor: AgruparVoBo; texto: string }[] = [
  { valor: "jefes", texto: "Programador (jefe)" },
  { valor: "cargos", texto: "Cargo" },
  { valor: "servicio", texto: "Servicio (centro y subcentro)" },
  { valor: "persona", texto: "Persona" },
];
const ESTADOS: { valor: EstadoVoBo; texto: string }[] = [
  { valor: "a", texto: "Solo activos (A)" },
  { valor: "p", texto: "Solo balanceo (P)" },
  { valor: "todos", texto: "Todos los estados" },
];
const TIPOS: { valor: TipoTrabajador; texto: string }[] = [
  { valor: "todos", texto: "Todos" },
  { valor: "funcionarios", texto: "Funcionarios" },
  { valor: "externos", texto: "Externos" },
];

const h = (v: number | undefined) => (v ? num(Math.round(v * 100) / 100) : "—");
const numeros = (xs: string[]) => xs.map(Number).filter((n) => Number.isFinite(n));

/**
 * Visto bueno de la programación (aprobacionGerente del PHP). Las horas por clasificación son las
 * del periodo de pago (mes siguiente). Dar el VoBo copia lo programado a presupuesto: eso es lo
 * que luego compara "Programación vs ejecución". Quitarlo borra esas copias.
 */
export function VistoBuenoManager({
  demo = true,
  filtroInicial,
  inicial,
  unidades,
  areas,
  cargos,
}: {
  demo?: boolean;
  filtroInicial: IFiltroVoBo;
  inicial: IVoBoMes;
  unidades: Op[];
  areas: Op[];
  cargos: Op[];
}) {
  const [filtro, setFiltro] = React.useState(filtroInicial);
  const [datos, setDatos] = React.useState(inicial);
  const [marcados, setMarcados] = React.useState<Set<number>>(new Set());
  const [ocupado, setOcupado] = React.useState(false);
  const [confirmar, setConfirmar] = React.useState(false);
  const cambiar = <K extends keyof IFiltroVoBo>(k: K, v: IFiltroVoBo[K]) => setFiltro((f) => ({ ...f, [k]: v }));

  const consultar = async (f = filtro) => {
    setOcupado(true);
    const r = await ejecutarAccion(() => consultarVoBoServerAction(f));
    setOcupado(false);
    if (r) {
      setDatos(r);
      setMarcados(new Set());
    }
  };

  // Clasificaciones con horas, en el orden del PHP; si llega una que no está en la lista, va al final.
  const columnas = React.useMemo(() => {
    const presentes = new Set(Object.keys(datos.totales).filter((k) => datos.totales[k]));
    return [...CLASIFICACIONES.filter((c) => presentes.has(c)), ...[...presentes].filter((c) => !(CLASIFICACIONES as readonly string[]).includes(c)).sort()];
  }, [datos.totales]);

  const empleados = datos.grupos.reduce((s, g) => s + g.empleados, 0);
  const aprobar = !datos.aprobados;
  const alternar = (id: number) =>
    setMarcados((m) => {
      const n = new Set(m);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const alternarGrupo = (g: IGrupoVoBo, todos: boolean) =>
    setMarcados((m) => {
      const n = new Set(m);
      g.detalle.forEach((e) => (todos ? n.add(e.empleadoId) : n.delete(e.empleadoId)));
      return n;
    });

  const ejecutar = async () => {
    const ids = [...marcados];
    setOcupado(true);
    const r = await ejecutarAccion(
      () => (aprobar ? aprobarVoBoServerAction(datos.anio, datos.mes, ids) : quitarVoBoServerAction(datos.anio, datos.mes, ids)),
      aprobar ? `Visto bueno registrado para ${ids.length} empleado(s).` : `Visto bueno retirado a ${ids.length} empleado(s).`,
    );
    setOcupado(false);
    if (r) await consultar({ ...filtro, anio: datos.anio, mes: datos.mes });
  };

  const pago = datos.mesPago ? `${MESES[datos.mesPago - 1] ?? datos.mesPago} de ${datos.anioPago}` : "—";

  return (
    <Pagina
      eyebrow='Programación de turnos'
      titulo='Visto bueno de la programación'
      descripcion='Horas programadas por clasificación. El visto bueno deja lo programado como presupuesto del mes; con él se compara después lo ejecutado.'
      demo={demo}
      ancho='full'
      acciones={
        <Boton variante={aprobar ? "primario" : "peligro"} icono={aprobar ? HiOutlineCheckBadge : HiOutlineXCircle} disabled={!marcados.size || ocupado} onClick={() => setConfirmar(true)}>
          {aprobar ? "Dar visto bueno" : "Quitar visto bueno"} ({marcados.size})
        </Boton>
      }>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Filtro etiqueta='Año'>
            <Entrada type='number' className='w-24' value={filtro.anio} min={2000} max={2100} onChange={(e) => cambiar("anio", Number(e.target.value))} />
          </Filtro>
          <Filtro etiqueta='Mes'>
            <Selector className='w-36' value={String(filtro.mes)} onChange={(e) => cambiar("mes", Number(e.target.value))} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </Filtro>
          <Filtro etiqueta='Ver'>
            <Selector className='w-40' value={filtro.aprobados ? "1" : "0"} onChange={(e) => cambiar("aprobados", e.target.value === "1")} opciones={[{ valor: "0", texto: "Sin visto bueno" }, { valor: "1", texto: "Con visto bueno" }]} />
          </Filtro>
          <Filtro etiqueta='Agrupar por'>
            <Selector className='w-52' value={filtro.agrupar} onChange={(e) => cambiar("agrupar", e.target.value as AgruparVoBo)} opciones={AGRUPAR} />
          </Filtro>
          <Filtro etiqueta='Estado de los turnos'>
            <Selector className='w-44' value={filtro.estado} onChange={(e) => cambiar("estado", e.target.value as EstadoVoBo)} opciones={ESTADOS} />
          </Filtro>
          <Filtro etiqueta='Tipo de trabajador'>
            <Selector className='w-36' value={filtro.tipoTrabajador} onChange={(e) => cambiar("tipoTrabajador", e.target.value as TipoTrabajador)} opciones={TIPOS} />
          </Filtro>
          <Filtro etiqueta='Unidad'>
            <Selector className='w-48' value={filtro.unidadId ? String(filtro.unidadId) : ""} vacio='Todas' onChange={(e) => cambiar("unidadId", e.target.value ? Number(e.target.value) : null)} opciones={unidades} />
          </Filtro>
          <Filtro etiqueta='Cargos'>
            <SeleccionMultiple id='vobo-cargos' opciones={cargos} valor={filtro.cargos.map(String)} alCambiar={(v) => cambiar("cargos", numeros(v))} vacio='Todos' buscar />
          </Filtro>
          <Filtro etiqueta='Áreas'>
            <SeleccionMultiple id='vobo-areas' opciones={areas} valor={filtro.areas.map(String)} alCambiar={(v) => cambiar("areas", numeros(v))} vacio='Todas' buscar />
          </Filtro>
          <Boton variante='primario' icono={HiOutlineArrowPath} disabled={ocupado} onClick={() => consultar()}>
            {ocupado ? "Consultando…" : "Consultar"}
          </Boton>
        </div>
      </Tarjeta>

      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Programación' valor={`${MESES[datos.mes - 1] ?? ""} ${datos.anio}`} detalle={`Horas del periodo de pago: ${pago}`} />
        <Kpi etiqueta='Grupos' valor={num(datos.grupos.length)} />
        <Kpi etiqueta='Empleados' valor={num(empleados)} detalle={datos.aprobados ? "Con visto bueno" : "Pendientes de visto bueno"} tono={datos.aprobados ? "exito" : "advertencia"} />
        <Kpi etiqueta='Total horas' valor={h(datos.total)} tono='info' />
      </GrillaKpi>

      {datos.grupos.length === 0 ? (
        <Aviso tono='info' titulo='Sin resultados'>
          No hay empleados {datos.aprobados ? "con" : "pendientes de"} visto bueno con estos filtros.
        </Aviso>
      ) : (
        datos.grupos.map((g) => {
          const todos = g.detalle.length > 0 && g.detalle.every((e) => marcados.has(e.empleadoId));
          return (
            <Tarjeta key={g.id} sinPadding titulo={g.etiqueta || "Sin grupo"} descripcion={`${num(g.empleados)} empleados · ${h(g.total)} horas`}>
              <div className='scrollbar-thin overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead className='bg-muted/50 text-xs text-muted-foreground'>
                    <tr>
                      <th className='w-10 px-3 py-2 text-left'>
                        <input type='checkbox' aria-label={`Seleccionar todo ${g.etiqueta}`} className='h-4 w-4 accent-[hsl(var(--primary))]' checked={todos} onChange={() => alternarGrupo(g, !todos)} />
                      </th>
                      <th className='px-3 py-2 text-left font-medium'>Cédula</th>
                      <th className='px-3 py-2 text-left font-medium'>Nombre</th>
                      <th className='px-2 py-2 text-right font-medium'>Días</th>
                      <th className='px-2 py-2 text-right font-medium'>Noches</th>
                      <th className='px-2 py-2 text-right font-medium'>Festivos</th>
                      {columnas.map((c) => (
                        <th key={c} className='px-2 py-2 text-right font-medium'>
                          {c === "H" ? "Sin clasif." : c}
                        </th>
                      ))}
                      <th className='px-3 py-2 text-right font-medium'>Total</th>
                      <th className='px-3 py-2 text-left font-medium'>Visto bueno</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.detalle.map((e) => (
                      <tr key={e.empleadoId} className='border-t border-border'>
                        <td className='px-3 py-2'>
                          <input type='checkbox' aria-label={`Seleccionar ${e.nombre}`} className='h-4 w-4 accent-[hsl(var(--primary))]' checked={marcados.has(e.empleadoId)} onChange={() => alternar(e.empleadoId)} />
                        </td>
                        <td className='px-3 py-2 tabular-nums'>{e.cedula}</td>
                        <td className='px-3 py-2'>
                          {e.nombre}
                          {e.externo ? <span className='ml-1 text-xs text-muted-foreground'>(externo)</span> : null}
                        </td>
                        <td className='px-2 py-2 text-right tabular-nums'>{e.dias}</td>
                        <td className='px-2 py-2 text-right tabular-nums'>{e.noches}</td>
                        <td className='px-2 py-2 text-right tabular-nums'>{e.festivos}</td>
                        {columnas.map((c) => (
                          <td key={c} className='px-2 py-2 text-right tabular-nums'>
                            {h(e.horas[c])}
                          </td>
                        ))}
                        <td className='px-3 py-2 text-right font-semibold tabular-nums'>{h(e.total)}</td>
                        <td className='px-3 py-2'>{e.voBo ? <Pill tono='exito'>{`${e.voBo} · ${fecha(e.fechaVoBo)}`}</Pill> : <Pill tono='advertencia'>Pendiente</Pill>}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className='border-t border-border bg-muted/30 text-xs font-semibold'>
                    <tr>
                      <td colSpan={6} className='px-3 py-2 text-right'>
                        Total del grupo
                      </td>
                      {columnas.map((c) => (
                        <td key={c} className='px-2 py-2 text-right tabular-nums'>
                          {h(g.horas[c])}
                        </td>
                      ))}
                      <td className='px-3 py-2 text-right tabular-nums'>{h(g.total)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Tarjeta>
          );
        })
      )}

      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo={aprobar ? "Dar visto bueno" : "Quitar visto bueno"}
        variante={aprobar ? "primario" : "peligro"}
        textoAccion={aprobar ? "Dar visto bueno" : "Quitar visto bueno"}
        mensaje={
          aprobar
            ? `Se copiará la programación de ${MESES[datos.mes - 1] ?? ""} ${datos.anio} de ${marcados.size} empleado(s) como presupuesto y sus turnos quedarán en estado A.`
            : `Se borrarán las copias de presupuesto de ${marcados.size} empleado(s) y su visto bueno de ${MESES[datos.mes - 1] ?? ""} ${datos.anio}.`
        }
        alConfirmar={ejecutar}
      />
    </Pagina>
  );
}

const Filtro = ({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) => (
  <div className='space-y-1 text-xs font-medium text-muted-foreground'>
    <span className='block'>{etiqueta}</span>
    {children}
  </div>
);
