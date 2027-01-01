"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { HiOutlineArrowPath, HiOutlineLockClosed } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Aviso, Boton, Confirmar, Entrada, GrillaKpi, Kpi, MESES, Pagina, Segmentos, Selector, Tarjeta, normalizar, num } from "@/components/perseo";
import { recalcularHorasServerAction } from "@/app/[locale]/(protected)/programacion/horario/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { useRouter, usePathname } from "@/shared/i18n/routing";
import { ESTADOS_TURNO, type IConsolidadoHoras, type IEmpleadoTurnos, type IProgramacionMes, type ITurno } from "../models/programacion.interface";

type Op = { valor: string; texto: string };
const DIAS_SEM = ["D", "L", "M", "M", "J", "V", "S"];
const POR_PAGINA = 50;

const hora = (iso: string) => iso.slice(11, 16);
const dia = (iso: string) => iso.slice(0, 10);
const vigente = (t: ITurno) => t.estado !== "C";

/** Color de la celda: todos anulados, con VoBo final, con VoBo o pendientes de VoBo. */
function tono(turnos: ITurno[]) {
  const activos = turnos.filter(vigente);
  if (!activos.length) return "bg-muted text-muted-foreground line-through";
  if (activos.every((t) => t.voBoFinal)) return "bg-[hsl(var(--success)/0.18)] text-success-text";
  if (activos.every((t) => t.voBo)) return "bg-[hsl(var(--info)/0.15)] text-info-text";
  return "bg-[hsl(var(--warning)/0.18)] text-warning-text";
}

/**
 * Programación de turnos del mes (getProgramacion del PHP), de consulta: filas = empleados,
 * columnas = días. Cada turno es un intervalo (un día puede tener varios); al hacer clic en una
 * celda se ven sus horas, estado y visto bueno. La edición de turnos sigue en el PHP.
 */
export function HorarioManager({
  demo = true,
  programacion,
  unidades,
  areas,
  unidadId,
  areaId,
}: {
  demo?: boolean;
  programacion: IProgramacionMes;
  unidades: Op[];
  areas: Op[];
  unidadId: number | null;
  areaId: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { anio, mes } = programacion;
  const [modo, setModo] = React.useState("turnos");
  const [q, setQ] = React.useState("");
  const [pagina, setPagina] = React.useState(0);
  const qDiferida = React.useDeferredValue(q);
  const [confirmar, setConfirmar] = React.useState(false);
  const [ocupado, setOcupado] = React.useState(false);
  const [consolidado, setConsolidado] = React.useState<IConsolidadoHoras | null>(null);
  React.useEffect(() => setConsolidado(null), [anio, mes]);

  const recalcular = async () => {
    setOcupado(true);
    setConsolidado(await ejecutarAccion(() => recalcularHorasServerAction(anio, mes)));
    setOcupado(false);
  };

  const ir = (cambios: Record<string, string | number | null>) => {
    const p = new URLSearchParams({ anio: String(anio), mes: String(mes) });
    // Sin unidad en la URL se carga la primera unidad; "todas" pide la empresa completa a propósito.
    p.set("unidad", unidadId ? String(unidadId) : "todas");
    if (areaId) p.set("area", String(areaId));
    for (const [k, v] of Object.entries(cambios)) {
      if (k === "unidad" && (v === null || v === "")) p.set(k, "todas");
      else if (v === null || v === "") p.delete(k);
      else p.set(k, String(v));
    }
    router.push(`${pathname}?${p.toString()}`);
  };

  const nDias = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const prefijo = `${anio}-${String(mes).padStart(2, "0")}-`;
  const dow = (d: number) => new Date(Date.UTC(anio, mes - 1, d)).getUTCDay();

  // Turnos del mes agrupados por día de inicio; los que empiezan fuera del mes (jornadas T/H del PHP) se cuentan aparte.
  const filas = React.useMemo(
    () =>
      programacion.empleados.map((e) => {
        const porDia = new Map<number, ITurno[]>();
        let fuera = 0;
        let minutos = 0;
        for (const t of e.turnos) {
          if (!dia(t.inicio).startsWith(prefijo)) {
            fuera++;
            continue;
          }
          const d = Number(t.inicio.slice(8, 10));
          porDia.set(d, [...(porDia.get(d) ?? []), t]);
          if (vigente(t)) minutos += t.minutos;
        }
        return { e, porDia, fuera, minutos, texto: normalizar(`${e.cedula} ${e.nombre}`) };
      }),
    [programacion.empleados, prefijo],
  );
  const visibles = React.useMemo(() => {
    const t = normalizar(qDiferida.trim());
    return t ? filas.filter((f) => f.texto.includes(t)) : filas;
  }, [filas, qDiferida]);
  React.useEffect(() => setPagina(0), [qDiferida, programacion]);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const pag = visibles.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);

  const delMes = filas.flatMap((f) => [...f.porDia.values()].flat());
  const activos = delMes.filter(vigente);
  const conVoBo = activos.filter((t) => t.voBo).length;
  const bloqueados = programacion.empleados.filter((e) => e.bloqueado).length;
  const fueraTotal = filas.reduce((s, f) => s + f.fuera, 0);
  const nombreMes = MESES[mes - 1] ?? "";

  return (
    <Pagina eyebrow='Programación de turnos' titulo='Programación de horarios' descripcion={`${nombreMes} de ${anio}. Consulta de los turnos programados por empleado.`} demo={demo} ancho='full'
      acciones={
        <Boton icono={HiOutlineArrowPath} disabled={ocupado} onClick={() => setConfirmar(true)}>
          {ocupado ? "Recalculando…" : "Recalcular horas"}
        </Boton>
      }>
      {consolidado ? <AvisoConsolidado c={consolidado} /> : null}

      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span>Año</span>
            <Entrada key={anio} type='number' className='w-24' defaultValue={anio} min={2000} max={2100} onBlur={(e) => Number(e.target.value) !== anio && ir({ anio: e.target.value })} />
          </label>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span>Mes</span>
            <Selector className='w-36' value={String(mes)} onChange={(e) => ir({ mes: e.target.value })} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </label>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span>Unidad</span>
            <Selector className='w-52' value={unidadId ? String(unidadId) : ""} vacio='Todas' onChange={(e) => ir({ unidad: e.target.value })} opciones={unidades} />
          </label>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span>Área</span>
            <Selector className='w-52' value={areaId ? String(areaId) : ""} vacio='Todas' onChange={(e) => ir({ area: e.target.value })} opciones={areas} />
          </label>
          <label className='space-y-1 text-xs font-medium text-muted-foreground'>
            <span>Empleado</span>
            <Entrada type='search' className='w-64' placeholder='Cédula o nombre' value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
      </Tarjeta>

      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Empleados programados' valor={num(programacion.empleados.length)} detalle={bloqueados ? `${bloqueados} con el periodo bloqueado` : "Ninguno con el periodo bloqueado"} />
        <Kpi etiqueta='Turnos del mes' valor={num(activos.length)} detalle={`${num(delMes.length - activos.length)} anulados`} />
        <Kpi etiqueta='Horas programadas' valor={num(Math.round(activos.reduce((s, t) => s + t.minutos, 0) / 60))} tono='info' />
        <Kpi etiqueta='Con visto bueno' valor={activos.length ? `${Math.round((conVoBo / activos.length) * 100)} %` : "—"} detalle={`${num(conVoBo)} de ${num(activos.length)} turnos`} tono='exito' />
      </GrillaKpi>

      {fueraTotal ? (
        <Aviso tono='info' titulo='Turnos fuera del mes'>
          {num(fueraTotal)} turnos empiezan antes o después de {nombreMes.toLowerCase()} (jornadas que se cierran en otro mes) y no se muestran en la cuadrícula.
        </Aviso>
      ) : null}

      <Tarjeta
        sinPadding
        titulo={`${num(visibles.length)} empleados`}
        acciones={
          <Segmentos
            etiqueta='Ver el horario'
            valor={modo}
            alCambiar={setModo}
            items={[
              { valor: "turnos", texto: "Por turnos" },
              { valor: "horas", texto: "Por horas" },
            ]}
          />
        }>
        {pag.length === 0 ? (
          <p className='px-4 py-10 text-center text-sm text-muted-foreground'>No hay turnos programados con estos filtros.</p>
        ) : (
          <div className='scrollbar-thin overflow-x-auto'>
            <table className='w-full border-separate border-spacing-0 text-xs'>
              <thead>
                <tr>
                  <th className='sticky left-0 z-10 min-w-56 border-b border-border bg-card px-3 py-2 text-left text-xs font-medium text-muted-foreground'>Empleado</th>
                  {Array.from({ length: nDias }, (_, i) => (
                    <th key={i} className={cn("border-b border-border px-0.5 py-1 text-center font-medium", [0, 6].includes(dow(i + 1)) ? "text-primary" : "text-muted-foreground")}>
                      <span className='block text-[10px]'>{DIAS_SEM[dow(i + 1)]}</span>
                      {i + 1}
                    </th>
                  ))}
                  <th className='border-b border-border px-3 py-2 text-right font-medium text-muted-foreground'>Horas</th>
                </tr>
              </thead>
              <tbody>
                {pag.map((f) => (
                  <FilaEmpleado key={f.e.empleadoId} e={f.e} porDia={f.porDia} nDias={nDias} modo={modo} minutos={f.minutos} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground'>
          <span className='flex flex-wrap items-center gap-3'>
            <Muestra clase='bg-[hsl(var(--warning)/0.18)]' texto='Pendiente de VoBo' />
            <Muestra clase='bg-[hsl(var(--info)/0.15)]' texto='Con VoBo' />
            <Muestra clase='bg-[hsl(var(--success)/0.18)]' texto='Con VoBo final' />
            <Muestra clase='bg-muted' texto='Anulado' />
          </span>
          {paginas > 1 ? (
            <span className='flex items-center gap-2'>
              <Boton tamano='sm' disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)}>
                Anterior
              </Boton>
              Página {pagina + 1} de {paginas}
              <Boton tamano='sm' disabled={pagina >= paginas - 1} onClick={() => setPagina((p) => p + 1)}>
                Siguiente
              </Boton>
            </span>
          ) : null}
        </div>
      </Tarjeta>

      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Recalcular horas'
        variante='primario'
        textoAccion='Recalcular horas'
        mensaje={`Se volverán a calcular las horas ordinarias, extras y recargos de los cierres que tocan ${nombreMes.toLowerCase()} de ${anio}, para todos los empleados a su cargo y no solo los filtrados. La nómina ya asentada no cambia.`}
        alConfirmar={recalcular}
      />
    </Pagina>
  );
}

function AvisoConsolidado({ c }: { c: IConsolidadoHoras }) {
  const sinCierres = !c.recalculados && !c.asentados && !c.errores.length;
  return (
    <Aviso tono={c.errores.length || sinCierres ? "advertencia" : "exito"} titulo={sinCierres ? "No había horas por recalcular" : `Horas recalculadas en ${num(c.recalculados)} cierre(s)`}>
      {sinCierres ? "Ninguna jornada tiene fechas de cierre en este mes." : null}
      {c.asentados ? `${num(c.asentados)} cierre(s) ya asentados no se tocaron. ` : null}
      {c.errores.join(" ")}
    </Aviso>
  );
}

const Muestra = ({ clase, texto }: { clase: string; texto: string }) => (
  <span className='inline-flex items-center gap-1.5'>
    <span className={cn("h-3 w-3 rounded", clase)} aria-hidden='true' />
    {texto}
  </span>
);

const FilaEmpleado = React.memo(function FilaEmpleado({
  e,
  porDia,
  nDias,
  modo,
  minutos,
}: {
  e: IEmpleadoTurnos;
  porDia: Map<number, ITurno[]>;
  nDias: number;
  modo: string;
  minutos: number;
}) {
  return (
    <tr className='group'>
      <td className='sticky left-0 z-10 border-b border-border bg-card px-3 py-1.5 group-hover:bg-muted'>
        <span className='flex items-center gap-1.5 truncate text-sm font-medium text-foreground'>
          {e.bloqueado ? <HiOutlineLockClosed className='h-3.5 w-3.5 shrink-0 text-destructive' aria-label='Periodo bloqueado' /> : null}
          <span className='truncate'>{e.nombre}</span>
        </span>
        <span className='block truncate text-muted-foreground'>
          {e.cedula}
          {e.externo ? " · Externo" : ""}
        </span>
      </td>
      {Array.from({ length: nDias }, (_, i) => {
        const turnos = porDia.get(i + 1) ?? [];
        if (!turnos.length) {
          return (
            <td key={i} className='border-b border-border p-0.5 text-center'>
              <span className='grid h-7 place-items-center text-muted-foreground/40'>·</span>
            </td>
          );
        }
        const activos = turnos.filter(vigente);
        const texto = modo === "turnos" ? (activos.length ? activos : turnos).map((t) => t.tipo || "?").join("+") : num(Math.round(activos.reduce((s, t) => s + t.minutos, 0) / 6) / 10);
        return (
          <td key={i} className='border-b border-border p-0.5 text-center'>
            <Popover.Root>
              <Popover.Trigger aria-label={`${e.nombre}, día ${i + 1}: ${turnos.length} turno(s)`} className={cn("focus-ring grid h-7 min-w-7 place-items-center rounded px-0.5 font-semibold", tono(turnos))}>
                {texto}
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content sideOffset={4} className='z-50 w-72 space-y-2 rounded-lg border border-border bg-card p-3 text-xs shadow-[var(--shadow-md)]'>
                  <p className='font-semibold text-foreground'>
                    {e.nombre} · día {i + 1}
                  </p>
                  {turnos.map((t) => (
                    <div key={t.id} className={cn("rounded-md border border-border p-2", !vigente(t) && "opacity-60")}>
                      <p className='font-medium text-foreground'>
                        {t.tipo || "Sin tipo"} · {hora(t.inicio)}–{hora(t.fin)}
                        {dia(t.fin) !== dia(t.inicio) ? " (+1)" : ""} · {num(t.minutos / 60)} h
                      </p>
                      <p className='text-muted-foreground'>
                        {ESTADOS_TURNO[t.estado] ?? t.estado}
                        {t.voBo ? ` · VoBo ${t.voBo}` : " · Sin VoBo"}
                        {t.voBoFinal ? ` · VoBo final ${t.voBoFinal}` : ""}
                      </p>
                      {t.centro ? (
                        <p className='text-muted-foreground'>
                          Centro {t.centro}
                          {t.subcentro ? `-${t.subcentro}` : ""}
                        </p>
                      ) : null}
                      {t.observacion ? <p className='text-muted-foreground'>{t.observacion}</p> : null}
                    </div>
                  ))}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </td>
        );
      })}
      <td className='border-b border-border px-3 text-right text-sm tabular-nums text-foreground'>{num(Math.round(minutos / 6) / 10)}</td>
    </tr>
  );
});
