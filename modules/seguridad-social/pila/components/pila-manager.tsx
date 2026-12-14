"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineCog6Tooth, HiOutlineExclamationTriangle } from "react-icons/hi2";
import { Boton, CeldaPie, Dona, Kpi, MESES, Pagina, Pill, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import { procesarPilaServerAction, resumenPilaServerAction } from "@/app/[locale]/(protected)/seguridad-social/pila/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAporteAdministradora, IResumenPila, Subsistema } from "../models/pila.interface";

const SUBS: Subsistema[] = ["Salud", "Pensión", "ARL", "Caja", "SENA/ICBF"];

function descargar(nombre: string, contenido: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

/** Aportes PILA del periodo: resumen por administradoras, proceso y descarga del plano. */
export function PilaManager({ inicial }: { inicial: IResumenPila }) {
  const [res, setRes] = React.useState(inicial);
  const [anio, setAnio] = React.useState(String(inicial.anio));
  const [mes, setMes] = React.useState(String(inicial.mes));
  const [planilla, setPlanilla] = React.useState<"E" | "K">(inicial.planilla);

  const consultar = async (a = anio, m = mes, p = planilla) => {
    const r = await ejecutarAccion(() => resumenPilaServerAction(Number(a), Number(m), p));
    if (r) setRes(r);
  };
  const procesar = async () => {
    const r = await ejecutarAccion(() => procesarPilaServerAction(res.anio, res.mes, res.planilla), "Planilla procesada.");
    if (r) setRes(r);
  };
  const plano = () =>
    descargar(
      `PILA_${res.planilla}_${res.anio}${String(res.mes).padStart(2, "0")}.txt`,
      res.administradoras.map((a) => [a.subsistema, a.codigo, a.nit, a.afiliados, a.aporte].join(";")).join("\n"),
    );

  const columnas: Columna<IAporteAdministradora>[] = [
    { id: "c", titulo: "Código", valor: (a) => a.codigo },
    { id: "nit", titulo: "NIT", valor: (a) => a.nit },
    { id: "n", titulo: "Administradora", valor: (a) => a.nombre },
    { id: "af", titulo: "Afiliados", valor: (a) => a.afiliados, alinear: "der" },
    { id: "ap", titulo: "Aporte", valor: (a) => a.aporte, celda: (a) => cop(a.aporte), alinear: "der" },
  ];
  const total = res.administradoras.reduce((s, a) => s + a.aporte, 0);

  return (
    <Pagina
      eyebrow='Seguridad social'
      titulo='Aportes PILA'
      descripcion='Liquidación de aportes por administradora. Planilla E (empleados) y K (aprendices y pasantes).'
      demo
      acciones={
        <>
          <Boton icono={HiOutlineArrowDownTray} disabled={res.estado === "Sin procesar"} onClick={plano}>
            Descargar plano
          </Boton>
          <Boton variante='primario' icono={HiOutlineCog6Tooth} disabled={res.estado === "Pagada"} onClick={procesar}>
            Procesar
          </Boton>
        </>
      }>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Selector aria-label='Año' className='w-28' value={anio} onChange={(e) => (setAnio(e.target.value), void consultar(e.target.value))} opciones={["2026", "2025"]} />
          <Selector aria-label='Mes' className='w-40' value={mes} onChange={(e) => (setMes(e.target.value), void consultar(anio, e.target.value))} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
          <Selector
            aria-label='Tipo de planilla'
            className='w-56'
            value={planilla}
            onChange={(e) => {
              const p = e.target.value as "E" | "K";
              setPlanilla(p);
              void consultar(anio, mes, p);
            }}
            opciones={[
              { valor: "E", texto: "E · Empleados" },
              { valor: "K", texto: "K · Aprendices y pasantes" },
            ]}
          />
          <Pill tono={res.estado === "Pagada" ? "exito" : res.estado === "Procesada" ? "info" : "advertencia"}>{res.estado}</Pill>
          {res.alertas.map((a) => (
            <Pill key={a.texto} tono='peligro'>
              <HiOutlineExclamationTriangle className='h-3 w-3' aria-hidden='true' /> {a.texto} {a.cantidad}
            </Pill>
          ))}
        </div>
      </Tarjeta>
      <div className='grid gap-4 lg:grid-cols-[1fr_22rem]'>
        <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
          {SUBS.map((s) => (
            <Kpi key={s} etiqueta={s} valor={cop(res.administradoras.filter((a) => a.subsistema === s).reduce((t, a) => t + a.aporte, 0))} />
          ))}
          <Kpi etiqueta='Total aportes' valor={cop(total)} tono='exito' detalle={`${num(res.administradoras.length)} administradoras`} />
        </div>
        <Tarjeta titulo='Distribución'>
          <Dona titulo='Aportes por subsistema' items={SUBS.map((s) => ({ texto: s, valor: res.administradoras.filter((a) => a.subsistema === s).reduce((t, a) => t + a.aporte, 0) }))} />
        </Tarjeta>
      </div>
      <Tarjeta titulo='Resumen por administradoras'>
        <Tabla
          columnas={columnas}
          filas={res.administradoras}
          clave={(a) => `${a.subsistema}-${a.codigo}`}
          agrupar={(a) => a.subsistema}
          exportar='pila-administradoras'
          densa
          porPagina={50}
          pie={
            <tr>
              <CeldaPie colSpan={4}>Total</CeldaPie>
              <CeldaPie alinear='der'>{cop(total)}</CeldaPie>
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
