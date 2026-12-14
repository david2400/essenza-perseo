"use client";

import * as React from "react";
import { Avatar, Campo, Datos, Estado, GrillaKpi, Kpi, LineaTiempo, Pagina, Selector, Tabla, Tarjeta, fecha, type Columna, type Tono } from "@/components/perseo";
import { historialVacacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEstadoVacaciones, IPeriodoVacaciones } from "../models/vacaciones.interface";

const TONO: Record<IPeriodoVacaciones["estado"], Tono> = { Disfrutado: "exito", Pagado: "info", Pendiente: "advertencia", Anulado: "neutro", Reintegrado: "primario" };

/** Informe de vacaciones por funcionario: periodos causados, disfrutados, pagados y pendientes. */
export function VacacionesFuncionarioManager({ empleados, empleadoId: id0, historial: h0 }: { empleados: IEstadoVacaciones[]; empleadoId: number | null; historial: IPeriodoVacaciones[] }) {
  const [id, setId] = React.useState(id0 ? String(id0) : "");
  const [historial, setHistorial] = React.useState(h0);
  const e = empleados.find((x) => String(x.empleadoId) === id);
  const cambiar = async (v: string) => {
    setId(v);
    setHistorial([]);
    if (!v) return;
    window.history.replaceState(null, "", `?empleado=${v}`);
    const r = await ejecutarAccion(() => historialVacacionesServerAction(Number(v)));
    if (r) setHistorial(r);
  };
  const dis = historial.reduce((s, p) => s + p.diasDisfrutados, 0);
  const din = historial.reduce((s, p) => s + p.diasDinero, 0);
  const columnas: Columna<IPeriodoVacaciones>[] = [
    { id: "p", titulo: "Periodo causado", valor: (p) => p.inicio, celda: (p) => `${fecha(p.inicio)} – ${fecha(p.fin)}` },
    { id: "d", titulo: "Disfrute", valor: (p) => p.disfruteDesde ?? "", celda: (p) => (p.disfruteDesde ? `${fecha(p.disfruteDesde)} – ${fecha(p.disfruteHasta!)}` : "—") },
    { id: "dd", titulo: "Días disfrutados", valor: (p) => p.diasDisfrutados, alinear: "der" },
    { id: "di", titulo: "Días en dinero", valor: (p) => p.diasDinero, alinear: "der" },
    { id: "e", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <Estado valor={p.estado} /> },
  ];

  return (
    <Pagina eyebrow='Informes' titulo='Vacaciones por funcionario' descripcion='Historial de periodos de vacaciones causados y su disfrute.' demo>
      <Tarjeta>
        <div className='grid gap-4 md:grid-cols-[minmax(0,24rem)_1fr] md:items-center'>
          <Campo etiqueta='Funcionario'>
            <Selector value={id} onChange={(ev) => void cambiar(ev.target.value)} vacio='Seleccione…' opciones={empleados.map((x) => ({ valor: String(x.empleadoId), texto: `${x.nombre} · ${x.cedula}` }))} />
          </Campo>
          {e ? (
            <div className='flex min-w-0 items-center gap-3'>
              <Avatar nombre={e.nombre} />
              <div className='min-w-0 text-sm'>
                <p className='truncate font-medium text-foreground'>{e.nombre}</p>
                <p className='truncate text-muted-foreground'>{e.cargo} · {e.area}</p>
              </div>
            </div>
          ) : null}
        </div>
      </Tarjeta>
      {e ? (
        <>
          <GrillaKpi columnas={4}>
            <Kpi etiqueta='Periodos causados' valor={historial.length} />
            <Kpi etiqueta='Días disfrutados' valor={dis} tono='exito' />
            <Kpi etiqueta='Días compensados en dinero' valor={din} />
            <Kpi etiqueta='Días pendientes' valor={e.diasPendientes} tono={e.diasPendientes > 15 ? "peligro" : "advertencia"} />
          </GrillaKpi>
          <div className='grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)]'>
            <Tarjeta titulo='Línea de tiempo'>
              <Datos columnas={2} items={[{ etiqueta: "Inicio de contrato", valor: fecha(e.inicioContrato) }, { etiqueta: "Periodo actual", valor: `${fecha(e.inicioPeriodo)} – ${fecha(e.finPeriodo)}` }]} />
              <div className='mt-5'>
                <LineaTiempo
                  items={[...historial].reverse().map((p) => ({
                    titulo: `${p.inicio.slice(0, 4)} – ${p.fin.slice(0, 4)} · ${p.estado}`,
                    detalle: p.disfruteDesde ? `${p.diasDisfrutados} días disfrutados${p.diasDinero ? ` · ${p.diasDinero} en dinero` : ""}` : "Pendiente por disfrutar",
                    fecha: p.disfruteDesde ? fecha(p.disfruteDesde) : undefined,
                    tono: TONO[p.estado],
                  }))}
                />
              </div>
            </Tarjeta>
            <Tarjeta titulo='Periodos'>
              <Tabla columnas={columnas} filas={historial} clave={(p) => p.inicio} exportar={`vacaciones-${e.cedula}`} />
            </Tarjeta>
          </div>
        </>
      ) : null}
    </Pagina>
  );
}
