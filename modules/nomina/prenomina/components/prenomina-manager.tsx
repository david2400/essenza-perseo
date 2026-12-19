"use client";

import * as React from "react";
import { HiOutlineCalculator, HiOutlineDocumentMagnifyingGlass } from "react-icons/hi2";
import { Boton, BotonIcono, CeldaPie, Datos, GrillaKpi, Kpi, Pagina, PanelLateral, Persona, Pill, Selector, Tabla, Tarjeta, cop, fecha, num, notificar, type Columna } from "@/components/perseo";
import type { IPeriodo } from "@/server/domains/nomina/periodos/types";
import { detalleNominaServerAction, generarPrenominaServerAction } from "@/app/[locale]/(protected)/nomina/prenomina/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDetalleNomina, IPrenominaFila } from "../models/prenomina.interface";

/** Prenómina del periodo: resumen por empleado y detalle por concepto. */
export function PrenominaManager({ demo = true, initialData, periodo, areas }: { demo?: boolean; initialData: IPrenominaFila[]; periodo: IPeriodo; areas: string[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [area, setArea] = React.useState("");
  const [generando, setGenerando] = React.useState(false);
  const [sel, setSel] = React.useState<IPrenominaFila | null>(null);
  const [detalle, setDetalle] = React.useState<IDetalleNomina[] | null>(null);
  const visibles = filas.filter((f) => !area || f.area === area);
  const suma = (k: "devengado" | "deducido" | "neto") => visibles.reduce((s, f) => s + f[k], 0);

  const generar = async () => {
    setGenerando(true);
    const r = await ejecutarAccion(() => generarPrenominaServerAction(), "Prenómina generada.");
    setGenerando(false);
    if (r) setFilas(r);
  };
  const ver = async (f: IPrenominaFila) => {
    setSel(f);
    setDetalle(null);
    const r = await ejecutarAccion(() => detalleNominaServerAction(f.empleadoId));
    setDetalle(r ?? []);
  };

  const columnas: Columna<IPrenominaFila>[] = [
    { id: "n", titulo: "Empleado", valor: (f) => `${f.nombre} ${f.cedula}`, celda: (f) => <Persona nombre={f.nombre} detalle={f.cargo} />, fija: true },
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "a", titulo: "Área", valor: (f) => f.area },
    { id: "s", titulo: "Salario", valor: (f) => f.salario, celda: (f) => cop(f.salario), alinear: "der" },
    { id: "d", titulo: "Días", valor: (f) => f.dias, alinear: "der" },
    { id: "h", titulo: "Horas extras", valor: (f) => f.horasExtras, alinear: "der" },
    { id: "nov", titulo: "Novedades", valor: (f) => f.novedades, celda: (f) => (f.novedades ? <Pill tono='info'>{f.novedades}</Pill> : "—"), alinear: "der" },
    { id: "dev", titulo: "Devengado", valor: (f) => f.devengado, celda: (f) => cop(f.devengado), alinear: "der" },
    { id: "ded", titulo: "Deducido", valor: (f) => f.deducido, celda: (f) => cop(f.deducido), alinear: "der" },
    { id: "neto", titulo: "Neto", valor: (f) => f.neto, celda: (f) => <span className='font-semibold'>{cop(f.neto)}</span>, alinear: "der" },
    { id: "x", titulo: <span className='sr-only'>Detalle</span>, alinear: "der", celda: (f) => <BotonIcono icono={HiOutlineDocumentMagnifyingGlass} etiqueta='Ver detalle' onClick={() => ver(f)} /> },
  ];

  const det = detalle ?? [];
  const tDev = det.reduce((s, d) => s + d.devengado, 0);
  const tDed = det.reduce((s, d) => s + d.deducido, 0);

  return (
    <Pagina
      eyebrow='Movimientos de nómina'
      titulo='Prenómina'
      descripcion={`Periodo ${periodo.nombre} · ${fecha(periodo.fechaInicio)} a ${fecha(periodo.fechaFin)} · Estado ${periodo.estado.toLowerCase()}`}
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlineCalculator} disabled={generando} onClick={generar}>
          {generando ? "Generando…" : "Generar prenómina"}
        </Boton>
      }>
      <GrillaKpi>
        <Kpi etiqueta='Empleados' valor={num(visibles.length)} />
        <Kpi etiqueta='Devengado' valor={cop(suma("devengado"))} tono='exito' />
        <Kpi etiqueta='Deducido' valor={cop(suma("deducido"))} tono='peligro' />
        <Kpi etiqueta='Neto a pagar' valor={cop(suma("neto"))} tono='info' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={visibles}
          clave={(f) => f.empleadoId}
          buscar='Buscar por cédula o nombre'
          exportar={`prenomina-${periodo.nombre}`}
          densa
          barra={<Selector aria-label='Área' className='w-52' value={area} onChange={(e) => setArea(e.target.value)} opciones={areas} vacio='Todas las áreas' />}
          pie={
            <tr>
              <CeldaPie colSpan={7}>Totales</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("devengado"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("deducido"))}</CeldaPie>
              <CeldaPie alinear='der'>{cop(suma("neto"))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>
      <PanelLateral
        abierto={sel !== null}
        alCambiar={(v) => !v && setSel(null)}
        titulo={`Detalle de nómina · ${sel?.nombre ?? ""}`}
        descripcion={`Periodo ${fecha(periodo.fechaInicio)} – ${fecha(periodo.fechaFin)}`}
        ancho='xl'
        pie={<Boton onClick={() => notificar("El volante se descargará cuando perseo_java exponga el reporte.")}>Volante de pago</Boton>}>
        {sel ? (
          <div className='flex flex-col gap-5'>
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Salario base", valor: cop(sel.salario) },
                { etiqueta: "Días pagados", valor: sel.dias },
                { etiqueta: "Cargo", valor: sel.cargo },
                { etiqueta: "Área", valor: sel.area },
              ]}
            />
            {detalle === null ? (
              <p className='py-8 text-center text-sm text-muted-foreground'>Cargando detalle…</p>
            ) : (
              <Tabla
                densa
                filas={det}
                clave={(d) => `${d.concepto}-${d.idNovedad ?? ""}`}
                porPagina={50}
                columnas={[
                  { id: "c", titulo: "Concepto", valor: (d) => d.concepto },
                  { id: "h", titulo: "Horas", valor: (d) => d.horas, alinear: "der" },
                  { id: "ca", titulo: "Cant.", valor: (d) => d.cantidad, alinear: "der" },
                  { id: "p", titulo: "% aplica", valor: (d) => d.porcentaje, alinear: "der" },
                  { id: "dv", titulo: "Devengado", valor: (d) => d.devengado, celda: (d) => (d.devengado ? cop(d.devengado) : ""), alinear: "der" },
                  { id: "dd", titulo: "Deducido", valor: (d) => d.deducido, celda: (d) => (d.deducido ? cop(d.deducido) : ""), alinear: "der" },
                  { id: "n", titulo: "Id novedad", valor: (d) => d.idNovedad ?? "" },
                  { id: "cc", titulo: "C. costo", valor: (d) => d.centroCosto },
                ]}
                pie={
                  <tr>
                    <CeldaPie colSpan={4}>Neto {cop(tDev - tDed)}</CeldaPie>
                    <CeldaPie alinear='der'>{cop(tDev)}</CeldaPie>
                    <CeldaPie alinear='der'>{cop(tDed)}</CeldaPie>
                    <CeldaPie colSpan={2} />
                  </tr>
                }
              />
            )}
          </div>
        ) : null}
      </PanelLateral>
    </Pagina>
  );
}
