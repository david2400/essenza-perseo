/** @format */

import { HiOutlineArrowRightOnRectangle, HiOutlineArrowLeftOnRectangle, HiOutlineClock, HiOutlineIdentification, HiOutlineUsers, HiChevronRight } from "react-icons/hi2";
import { Barras, Kpi, Pasos, Tarjeta, cop, fecha, MESES } from "@/components/perseo";
import { Link } from "@/shared/i18n/routing";
import { FLUJO_PERIODO } from "@/server/domains/nomina/types";
import type { IResumenInicio } from "@/server/domains/inicio/resumen/types";

/** Resumen del día bajo el saludo de inicio: indicadores, periodo en curso, pendientes y costo. */
export function ResumenInicio({ resumen: r }: { resumen: IResumenInicio }) {
  const ultimos = r.costoMensual.slice(-6);
  return (
    <div className='flex flex-col gap-4'>
      <div className='grid gap-3 sm:grid-cols-3 xl:grid-cols-5'>
        <Kpi etiqueta='Empleados activos' valor={r.activos.toLocaleString("es-CO")} icono={HiOutlineUsers} />
        <Kpi etiqueta='Ingresos del mes' valor={r.ingresosMes} icono={HiOutlineArrowRightOnRectangle} tono='exito' />
        <Kpi etiqueta='Retiros del mes' valor={r.retirosMes} icono={HiOutlineArrowLeftOnRectangle} tono='peligro' />
        <Kpi etiqueta='Contratos por vencer (30 días)' valor={r.contratosPorVencer} icono={HiOutlineClock} tono='advertencia' />
        <Kpi etiqueta='Documentos de extranjeros' valor={r.documentosExtranjeros} icono={HiOutlineIdentification} tono='info' />
      </div>
      <div className='grid gap-4 lg:grid-cols-[1fr_22rem]'>
        <div className='flex min-w-0 flex-col gap-4'>
          {r.periodo ? (
            <Tarjeta
              titulo={`Periodo de nómina actual: ${MESES[r.periodo.mes - 1]} ${r.periodo.anio}${r.periodo.frecuencia === "Quincenal" ? ` · Quincena ${r.periodo.quincena}` : ""}`}
              descripcion={`${fecha(r.periodo.fechaInicio)} – ${fecha(r.periodo.fechaFin)} · ${r.periodo.empleados} empleados · neto ${cop(r.periodo.neto)}`}
              acciones={
                <Link href='/nomina/periodos' className='inline-flex min-h-6 items-center text-sm font-medium text-primary hover:underline'>
                  Ver periodos
                </Link>
              }>
              <Pasos pasos={FLUJO_PERIODO} actual={Math.max(0, FLUJO_PERIODO.indexOf(r.periodo.estado))} />
            </Tarjeta>
          ) : (
            <Tarjeta titulo='Periodo de nómina actual'>
              <p className='text-sm text-muted-foreground'>
                Aún no hay periodos de nómina.{" "}
                <Link href='/nomina/periodos' className='font-medium text-primary hover:underline'>
                  Crear el primero
                </Link>
              </p>
            </Tarjeta>
          )}
          <Tarjeta titulo='Costo de nómina últimos 6 meses'>
            {ultimos.some((c) => c.devengado > 0) ? (
              <Barras titulo='Costo de nómina por mes' etiquetas={ultimos.map((c) => MESES[c.mes - 1]!.slice(0, 3))} series={[{ nombre: "Devengado", valores: ultimos.map((c) => c.devengado) }]} formato={(v) => cop(v)} />
            ) : (
              <p className='text-sm text-muted-foreground'>No hay nómina asentada en los últimos 6 meses.</p>
            )}
          </Tarjeta>
        </div>
        <Tarjeta titulo='Pendientes' sinPadding className='lg:self-start'>
          <ul className='divide-y divide-border'>
            {r.pendientes.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className='focus-ring flex items-center gap-3 px-4 py-3 text-sm hover:bg-muted'>
                  <span className='grid h-8 min-w-8 place-items-center rounded-full bg-accent px-2 text-sm font-semibold tabular-nums text-primary'>{p.cantidad}</span>
                  <span className='flex-1 text-foreground'>{p.texto}</span>
                  <HiChevronRight className='h-4 w-4 text-muted-foreground' aria-hidden='true' />
                </Link>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>
    </div>
  );
}
