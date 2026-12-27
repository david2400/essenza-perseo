"use client";

import * as React from "react";
import { HiOutlinePrinter } from "react-icons/hi2";
import { Barras, Boton, Campo, MESES, Pagina, Selector, Tarjeta, cop } from "@/components/perseo";
import { certificado220ServerAction } from "@/app/[locale]/(protected)/informes/retencion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { ICertificado220 } from "../models/retencion.interface";

const INGRESOS: { k: keyof ICertificado220; t: string; n: number }[] = [
  { k: "salarios", t: "Pagos por salarios o emolumentos eclesiásticos", n: 36 },
  { k: "prestaciones", t: "Pagos por prestaciones sociales", n: 37 },
  { k: "viaticos", t: "Pagos por viáticos", n: 38 },
  { k: "representacion", t: "Pagos por gastos de representación", n: 39 },
  { k: "otrosPagos", t: "Otros pagos", n: 41 },
  { k: "cesantiasPagadas", t: "Cesantías e intereses de cesantías efectivamente pagadas en el periodo", n: 42 },
  { k: "cesantiasFondo", t: "Cesantías consignadas al fondo de cesantías", n: 43 },
];
const APORTES: { k: keyof ICertificado220; t: string; n: number }[] = [
  { k: "salud", t: "Aportes obligatorios por salud a cargo del trabajador", n: 47 },
  { k: "pension", t: "Aportes obligatorios a fondos de pensiones y solidaridad pensional", n: 48 },
  { k: "voluntariosRais", t: "Aportes voluntarios al régimen de ahorro individual (RAIS)", n: 49 },
  { k: "pensionesVoluntarias", t: "Aportes voluntarios a fondos de pensiones", n: 50 },
  { k: "afc", t: "Aportes a cuentas AFC", n: 51 },
];

/** Certificado de ingresos y retenciones por rentas de trabajo (formulario 220) y retención mensual. */
export function CertificadoRetencionManager({ empleados }: { empleados: Pick<IEmpleado, "id" | "cedula" | "nombre">[] }) {
  const [id, setId] = React.useState("");
  const [anio, setAnio] = React.useState(2026);
  const [c, setC] = React.useState<ICertificado220 | null>(null);
  const cargar = async (empleado: string, a: number) => {
    setId(empleado);
    setAnio(a);
    setC(null);
    if (!empleado) return;
    const r = await ejecutarAccion(() => certificado220ServerAction(Number(empleado), a));
    if (r) setC(r);
  };
  const fila = (n: number, t: string, v: number, fuerte = false) => (
    <tr key={n} className={fuerte ? "bg-muted/40 font-semibold" : ""}>
      <td className='w-12 px-3 py-2 text-center font-mono text-xs text-muted-foreground'>{n}</td>
      <td className='px-3 py-2'>{t}</td>
      <td className='px-3 py-2 text-right tabular-nums'>{cop(v)}</td>
    </tr>
  );

  return (
    <Pagina
      eyebrow='Informes'
      titulo='Retención en la fuente y certificados'
      descripcion='Certificado de ingresos y retenciones por rentas de trabajo (formulario 220).'
      demo
      acciones={
        <Boton icono={HiOutlinePrinter} disabled={!c} onClick={() => window.print()}>
          Imprimir certificado
        </Boton>
      }>
      <Tarjeta>
        <div className='grid gap-4 sm:grid-cols-[minmax(0,24rem)_10rem]'>
          <Campo etiqueta='Empleado'>
            <Selector value={id} onChange={(e) => void cargar(e.target.value, anio)} vacio='Seleccione…' opciones={empleados.map((e) => ({ valor: String(e.id), texto: `${e.nombre} · ${e.cedula}` }))} />
          </Campo>
          <Campo etiqueta='Año gravable'>
            <Selector value={String(anio)} onChange={(e) => void cargar(id, Number(e.target.value))} opciones={["2026", "2025"]} />
          </Campo>
        </div>
      </Tarjeta>
      {c ? (
        <div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]'>
          <Tarjeta sinPadding titulo={`Certificado ${c.anio} · ${c.nombre}`} descripcion={`CC ${Number(c.cedula).toLocaleString("es-CO")} · Retenedor: Caja de Compensación Familiar Comfenalco Quindío`}>
            <table className='w-full text-sm'>
              <thead>
                <tr className='border-y border-border bg-muted/50 text-left text-xs text-muted-foreground'>
                  <th className='px-3 py-2 text-center font-medium'>Ítem</th>
                  <th className='px-3 py-2 font-medium'>Concepto de los ingresos</th>
                  <th className='px-3 py-2 text-right font-medium'>Valor</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-border'>
                {INGRESOS.map((x) => fila(x.n, x.t, c[x.k] as number))}
                {fila(46, "Total de ingresos brutos", c.totalIngresos, true)}
              </tbody>
              <thead>
                <tr className='border-y border-border bg-muted/50 text-left text-xs text-muted-foreground'>
                  <th />
                  <th className='px-3 py-2 font-medium'>Concepto de los aportes</th>
                  <th />
                </tr>
              </thead>
              <tbody className='divide-y divide-border'>
                {APORTES.map((x) => fila(x.n, x.t, c[x.k] as number))}
                {fila(52, "Valor de la retención en la fuente por rentas de trabajo y pensiones", c.retencion, true)}
              </tbody>
            </table>
          </Tarjeta>
          <Tarjeta titulo='Retención mensual'>
            <Barras titulo='Retención en la fuente por mes' etiquetas={MESES.map((m) => m.slice(0, 1))} series={[{ nombre: "Retención", valores: c.retencionMensual }]} alto={180} />
            <p className='mt-3 text-sm text-muted-foreground'>Total retenido en {c.anio}: <span className='font-semibold text-foreground'>{cop(c.retencion)}</span></p>
          </Tarjeta>
        </div>
      ) : null}
    </Pagina>
  );
}
