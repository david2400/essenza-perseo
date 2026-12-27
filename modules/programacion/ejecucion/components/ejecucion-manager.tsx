"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlineCheckBadge, HiOutlineXCircle } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Aviso, Boton, Confirmar, Entrada, GrillaKpi, Kpi, MESES, Pagina, SeleccionMultiple, Selector, Tabla, Tarjeta, fecha, num, type Columna } from "@/components/perseo";
import { consultarEjecucionServerAction, voBoFinalServerAction } from "@/app/[locale]/(protected)/programacion/ejecucion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { AgruparEjecucion, FiltroVoBoFinal, IEjecucionDia, IFiltroEjecucion, Quincena } from "../models/programacion.interface";

type Op = { valor: string; texto: string };
interface Grupo {
  id: string;
  grupo: string;
  programados: number;
  ejecutados: number;
  dias: IEjecucionDia[];
}

const AGRUPAR: { valor: AgruparEjecucion; texto: string }[] = [
  { valor: "jefes", texto: "Programador (jefe)" },
  { valor: "cargos", texto: "Cargo" },
  { valor: "area", texto: "Área" },
  { valor: "persona", texto: "Persona" },
];
const QUINCENAS = [
  { valor: "0", texto: "Mes completo" },
  { valor: "1", texto: "Primera quincena (1-15)" },
  { valor: "2", texto: "Segunda quincena (16-fin)" },
];
const VOBO: { valor: FiltroVoBoFinal; texto: string }[] = [
  { valor: "todos", texto: "Todos" },
  { valor: "pendiente", texto: "Sin VoBo final" },
  { valor: "aprobado", texto: "Con VoBo final" },
];

/** Minutos a horas con un decimal. */
const horas = (m: number) => num(Math.round(m / 6) / 10);
const pct = (p: number, e: number) => (p ? `${num(Math.round((e / p) * 1000) / 10)} %` : "—");

/**
 * Programación vs ejecución (programacionVsEjecucion del PHP): minutos programados (la copia que
 * deja el visto bueno) contra ejecutados (los turnos actuales) por grupo y día. Agrupando por
 * persona se puede dar o quitar el VoBo final del mes o de la quincena.
 */
export function EjecucionManager({ demo = true, filtroInicial, inicial, unidades }: { demo?: boolean; filtroInicial: IFiltroEjecucion; inicial: IEjecucionDia[]; unidades: Op[] }) {
  const [filtro, setFiltro] = React.useState(filtroInicial);
  const [consultado, setConsultado] = React.useState(filtroInicial);
  const [dias, setDias] = React.useState(inicial);
  const [abierto, setAbierto] = React.useState<string | null>(null);
  const [marcados, setMarcados] = React.useState<Set<string>>(new Set());
  const [ocupado, setOcupado] = React.useState(false);
  const [accion, setAccion] = React.useState<"dar" | "quitar" | null>(null);
  const cambiar = <K extends keyof IFiltroEjecucion>(k: K, v: IFiltroEjecucion[K]) => setFiltro((f) => ({ ...f, [k]: v }));

  const consultar = async (f = filtro) => {
    setOcupado(true);
    const r = await ejecutarAccion(() => consultarEjecucionServerAction(f));
    setOcupado(false);
    if (r) {
      setDias(r);
      setConsultado(f);
      setMarcados(new Set());
      setAbierto(null);
    }
  };

  const grupos = React.useMemo(() => {
    const m = new Map<string, Grupo>();
    for (const d of dias) {
      const g = m.get(d.grupoId) ?? { id: d.grupoId, grupo: d.grupo, programados: 0, ejecutados: 0, dias: [] };
      g.programados += d.programados;
      g.ejecutados += d.ejecutados;
      g.dias.push(d);
      m.set(d.grupoId, g);
    }
    return [...m.values()];
  }, [dias]);
  const prog = grupos.reduce((s, g) => s + g.programados, 0);
  const ejec = grupos.reduce((s, g) => s + g.ejecutados, 0);
  const porPersona = consultado.agrupar === "persona";
  const detalle = grupos.find((g) => g.id === abierto) ?? null;

  const alternar = (id: string) =>
    setMarcados((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const ejecutarVoBo = async () => {
    const quitar = accion === "quitar";
    const ids = [...marcados].map(Number).filter((n) => Number.isFinite(n) && n > 0);
    setOcupado(true);
    const r = await ejecutarAccion(() => voBoFinalServerAction(consultado.anio, consultado.mes, ids, consultado.quincena, quitar));
    setOcupado(false);
    if (r !== null) await consultar(consultado);
  };

  const columnas: Columna<Grupo>[] = [
    ...(porPersona
      ? [
          {
            id: "sel",
            titulo: <span className='sr-only'>Seleccionar</span>,
            ordenable: false,
            ancho: "2.5rem",
            celda: (g: Grupo) => (
              <input
                type='checkbox'
                aria-label={`Seleccionar ${g.grupo}`}
                className='h-4 w-4 accent-[hsl(var(--primary))]'
                checked={marcados.has(g.id)}
                onClick={(e) => e.stopPropagation()}
                onChange={() => alternar(g.id)}
              />
            ),
          } satisfies Columna<Grupo>,
        ]
      : []),
    { id: "g", titulo: AGRUPAR.find((a) => a.valor === consultado.agrupar)?.texto ?? "Grupo", valor: (g) => g.grupo || "Sin grupo", fija: true },
    { id: "p", titulo: "Programado (h)", valor: (g) => g.programados, celda: (g) => horas(g.programados), alinear: "der" },
    { id: "e", titulo: "Ejecutado (h)", valor: (g) => g.ejecutados, celda: (g) => horas(g.ejecutados), alinear: "der" },
    {
      id: "d",
      titulo: "Diferencia (h)",
      valor: (g) => g.ejecutados - g.programados,
      celda: (g) => <span className={cn("tabular-nums", g.ejecutados - g.programados > 0 ? "text-destructive" : g.ejecutados < g.programados ? "text-[hsl(var(--info))]" : "")}>{horas(g.ejecutados - g.programados)}</span>,
      alinear: "der",
    },
    { id: "c", titulo: "Ejecutado / programado", valor: (g) => (g.programados ? g.ejecutados / g.programados : 0), celda: (g) => pct(g.programados, g.ejecutados), alinear: "der" },
  ];

  const columnasDia: Columna<IEjecucionDia>[] = [
    { id: "d", titulo: "Día", valor: (d) => d.dia, celda: (d) => fecha(d.dia) },
    { id: "p", titulo: "Programado (h)", valor: (d) => d.programados, celda: (d) => horas(d.programados), alinear: "der" },
    { id: "e", titulo: "Ejecutado (h)", valor: (d) => d.ejecutados, celda: (d) => horas(d.ejecutados), alinear: "der" },
    { id: "x", titulo: "Diferencia (h)", valor: (d) => d.ejecutados - d.programados, celda: (d) => horas(d.ejecutados - d.programados), alinear: "der" },
  ];

  return (
    <Pagina
      eyebrow='Programación de turnos'
      titulo='Programación vs ejecución'
      descripcion='Horas programadas con visto bueno contra horas ejecutadas, por grupo y por día.'
      demo={demo}
      acciones={
        porPersona ? (
          <>
            <Boton icono={HiOutlineXCircle} disabled={!marcados.size || ocupado} onClick={() => setAccion("quitar")}>
              Quitar VoBo final
            </Boton>
            <Boton variante='primario' icono={HiOutlineCheckBadge} disabled={!marcados.size || ocupado} onClick={() => setAccion("dar")}>
              Dar VoBo final ({marcados.size})
            </Boton>
          </>
        ) : null
      }>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Filtro etiqueta='Año'>
            <Entrada type='number' className='w-24' value={filtro.anio} min={2000} max={2100} onChange={(e) => cambiar("anio", Number(e.target.value))} />
          </Filtro>
          <Filtro etiqueta='Mes'>
            <Selector className='w-36' value={String(filtro.mes)} onChange={(e) => cambiar("mes", Number(e.target.value))} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          </Filtro>
          <Filtro etiqueta='Periodo'>
            <Selector className='w-52' value={String(filtro.quincena)} onChange={(e) => cambiar("quincena", Number(e.target.value) as Quincena)} opciones={QUINCENAS} />
          </Filtro>
          <Filtro etiqueta='Agrupar por'>
            <Selector className='w-44' value={filtro.agrupar} onChange={(e) => cambiar("agrupar", e.target.value as AgruparEjecucion)} opciones={AGRUPAR} />
          </Filtro>
          <Filtro etiqueta='VoBo final'>
            <Selector className='w-40' value={filtro.voBoFinal} onChange={(e) => cambiar("voBoFinal", e.target.value as FiltroVoBoFinal)} opciones={VOBO} />
          </Filtro>
          <Filtro etiqueta='Unidades'>
            <SeleccionMultiple id='ejec-unidades' opciones={unidades} valor={filtro.unidades.map(String)} alCambiar={(v) => cambiar("unidades", v.map(Number))} vacio='Todas' />
          </Filtro>
          <Boton variante='primario' icono={HiOutlineArrowPath} disabled={ocupado} onClick={() => consultar()}>
            {ocupado ? "Consultando…" : "Consultar"}
          </Boton>
        </div>
      </Tarjeta>

      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Programado' valor={`${horas(prog)} h`} detalle='Copia del visto bueno' tono='info' />
        <Kpi etiqueta='Ejecutado' valor={`${horas(ejec)} h`} />
        <Kpi etiqueta='Diferencia' valor={`${horas(ejec - prog)} h`} tono={ejec > prog ? "peligro" : "exito"} />
        <Kpi etiqueta='Ejecutado / programado' valor={pct(prog, ejec)} tono='primario' />
      </GrillaKpi>

      {porPersona ? null : (
        <Aviso tono='info'>Para dar o quitar el VoBo final, agrupe por persona y seleccione los empleados.</Aviso>
      )}

      <Tarjeta titulo={`${num(grupos.length)} grupos`} descripcion='Haga clic en una fila para ver el detalle por día.' sinPadding>
        <Tabla columnas={columnas} filas={grupos} clave={(g) => g.id} buscar='Buscar grupo' exportar='programacion-vs-ejecucion' alSeleccionar={(g) => setAbierto((a) => (a === g.id ? null : g.id))} seleccionada={abierto} densa vacio='No hay turnos en el periodo con estos filtros.' />
      </Tarjeta>

      {detalle ? (
        <Tarjeta titulo={`Detalle por día · ${detalle.grupo || "Sin grupo"}`} sinPadding>
          <Tabla columnas={columnasDia} filas={detalle.dias} clave={(d) => d.dia} porPagina={31} densa />
        </Tarjeta>
      ) : null}

      <Confirmar
        abierto={accion !== null}
        alCambiar={(v) => !v && setAccion(null)}
        titulo={accion === "quitar" ? "Quitar VoBo final" : "Dar VoBo final"}
        variante={accion === "quitar" ? "peligro" : "primario"}
        textoAccion={accion === "quitar" ? "Quitar VoBo final" : "Dar VoBo final"}
        mensaje={`${accion === "quitar" ? "Se quitará" : "Se registrará"} el VoBo final de ${marcados.size} empleado(s) en ${QUINCENAS[consultado.quincena]?.texto.toLowerCase()} de ${MESES[consultado.mes - 1] ?? ""} ${consultado.anio}.`}
        alConfirmar={ejecutarVoBo}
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
