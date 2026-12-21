"use client";

import * as React from "react";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Boton, Campo, CeldaPie, Entrada, MESES, PestanaContenido, Pestanas, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import { reporteEntregasMenuServerAction, reporteExternosMenuServerAction } from "@/app/[locale]/(protected)/servicios/vale-menu/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { cn } from "@repo/ui/utils";
import type { IReporteEntregasMenu, IReporteExternosMenu } from "../models/vale-menu.interface";

function SelectorMeses({ meses, alCambiar }: { meses: number[]; alCambiar: (m: number[]) => void }) {
  return (
    <div className='flex flex-wrap gap-1' role='group' aria-label='Meses'>
      {MESES.map((m, i) => {
        const activo = meses.includes(i + 1);
        return (
          <button
            key={m}
            type='button'
            aria-pressed={activo}
            onClick={() => alCambiar(activo ? meses.filter((x) => x !== i + 1) : [...meses, i + 1].sort((a, b) => a - b))}
            className={cn("rounded-md border px-2 py-1 text-xs", activo ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>
            {m.slice(0, 3)}
          </button>
        );
      })}
    </div>
  );
}

/** Reportes de vale menú (ReporteValeMenu del PHP): entregas por día/categoría/centro y vales de externos del año. */
export function ReportesMenu() {
  const [meses, setMeses] = React.useState<number[]>([new Date().getMonth() + 1]);
  const [fecha, setFecha] = React.useState("");
  const [entregas, setEntregas] = React.useState<IReporteEntregasMenu[] | null>(null);
  const [externos, setExternos] = React.useState<IReporteExternosMenu[] | null>(null);

  const buscar = async () => {
    const [e, x] = await Promise.all([ejecutarAccion(() => reporteEntregasMenuServerAction(meses, fecha || null)), ejecutarAccion(() => reporteExternosMenuServerAction(meses))]);
    setEntregas(e ?? []);
    setExternos(x ?? []);
  };

  const colEntregas: Columna<IReporteEntregasMenu>[] = [
    { id: "f", titulo: "Fecha", valor: (r) => r.fecha },
    { id: "c", titulo: "Categoría", valor: (r) => r.categoria },
    { id: "ce", titulo: "Centro", valor: (r) => r.centro },
    { id: "s", titulo: "Subcentro", valor: (r) => r.subcentro },
    { id: "n", titulo: "Vales", valor: (r) => r.cantidad, alinear: "der" },
    { id: "v", titulo: "Valor", valor: (r) => r.valor, celda: (r) => cop(r.valor), alinear: "der" },
  ];
  const colExternos: Columna<IReporteExternosMenu>[] = [
    { id: "d", titulo: "Documento", valor: (r) => r.cedula },
    { id: "ce", titulo: "Centro", valor: (r) => r.centro },
    { id: "s", titulo: "Subcentro", valor: (r) => r.subcentro },
    { id: "n", titulo: "Vales", valor: (r) => r.cantidad, alinear: "der" },
    { id: "v", titulo: "Total", valor: (r) => r.total, celda: (r) => cop(r.total), alinear: "der" },
  ];

  return (
    <div className='flex flex-col gap-4'>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-4'>
          <Campo etiqueta='Meses'>
            <SelectorMeses meses={meses} alCambiar={setMeses} />
          </Campo>
          <Campo etiqueta='Fecha (opcional)' htmlFor='vm-rep-fecha'>
            <Entrada id='vm-rep-fecha' type='date' value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} disabled={!meses.length} onClick={buscar}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {entregas && externos && (
        <Pestanas variante='segmentos' items={[{ valor: "e", texto: "Entregas", conteo: entregas.length }, { valor: "x", texto: "Externos", conteo: externos.length }]}>
          <PestanaContenido valor='e'>
            <Tarjeta>
              <Tabla
                columnas={colEntregas}
                filas={entregas}
                clave={(r) => `${r.fecha}-${r.categoria}-${r.centro}-${r.subcentro}`}
                exportar='vale-menu-entregas'
                densa
                vacio='Sin entregas en los meses elegidos.'
                pie={
                  <tr>
                    <CeldaPie colSpan={4}>Total</CeldaPie>
                    <CeldaPie alinear='der'>{num(entregas.reduce((s, r) => s + r.cantidad, 0))}</CeldaPie>
                    <CeldaPie alinear='der'>{cop(entregas.reduce((s, r) => s + r.valor, 0))}</CeldaPie>
                  </tr>
                }
              />
            </Tarjeta>
          </PestanaContenido>
          <PestanaContenido valor='x'>
            <Tarjeta>
              <Tabla columnas={colExternos} filas={externos} clave={(r) => `${r.cedula}-${r.centro}-${r.subcentro}`} exportar='vale-menu-externos' densa vacio='Sin vales de externos en el año actual para esos meses.' />
            </Tarjeta>
          </PestanaContenido>
        </Pestanas>
      )}
    </div>
  );
}
