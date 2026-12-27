"use client";

import * as React from "react";
import { CeldaPie, Datos, MESES, PanelLateral, Pestanas, PestanaContenido, Tabla, cop, fecha, num, type Columna } from "@/components/perseo";
import { detallePrestacionServerAction } from "@/app/[locale]/(protected)/prestaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDetallePrestacion, ILineaPrestacion } from "@/server/domains/prestaciones/types";

const colLineas: Columna<ILineaPrestacion>[] = [
  { id: "con", titulo: "Concepto", valor: (l) => l.concepto },
  { id: "mov", titulo: "Movimiento", valor: (l) => l.fechaMovimiento, celda: (l) => fecha(l.fechaMovimiento) },
  { id: "per", titulo: "Periodo", valor: (l) => `${l.desde} ${l.hasta}`, celda: (l) => `${fecha(l.desde)} – ${fecha(l.hasta)}` },
  { id: "can", titulo: "Cantidad", valor: (l) => l.cantidad, celda: (l) => num(l.cantidad), alinear: "der" },
  { id: "dev", titulo: "Devengado", valor: (l) => l.devengado, celda: (l) => cop(l.devengado), alinear: "der" },
  { id: "ded", titulo: "Deducido", valor: (l) => l.deducido, celda: (l) => cop(l.deducido), alinear: "der" },
];

function TablaLineas({ filas, vacio }: { filas: ILineaPrestacion[]; vacio: string }) {
  return (
    <Tabla
      densa
      columnas={colLineas}
      filas={filas}
      clave={(l) => `${l.concepto}-${l.fechaMovimiento}-${l.novedadId ?? ""}-${l.devengado}-${l.deducido}`}
      porPagina={30}
      vacio={vacio}
      pie={
        filas.length ? (
          <>
            <CeldaPie colSpan={4}>Total</CeldaPie>
            <CeldaPie alinear='der'>{cop(filas.reduce((s, l) => s + l.devengado, 0))}</CeldaPie>
            <CeldaPie alinear='der'>{cop(filas.reduce((s, l) => s + l.deducido, 0))}</CeldaPie>
          </>
        ) : undefined
      }
    />
  );
}

/** Detallado del funcionario (función "detalle" de detalleCesantias / detallePrimas del PHP). */
export function DetallePrestacion({
  tipo,
  anio,
  semestre,
  empleado,
  alCerrar,
}: {
  tipo: "C" | "P";
  anio: number;
  semestre: number;
  empleado: { id: number; nombre: string; cedula: string } | null;
  alCerrar: () => void;
}) {
  const [d, setD] = React.useState<IDetallePrestacion | null>(null);
  React.useEffect(() => {
    setD(null);
    if (!empleado) return;
    let vigente = true;
    ejecutarAccion(() => detallePrestacionServerAction(tipo, empleado.id, anio, semestre)).then((r) => vigente && setD(r));
    return () => {
      vigente = false;
    };
  }, [tipo, anio, semestre, empleado]);

  const meses = d ? [...new Set([...Object.keys(d.totalesMes), ...d.promedio.flatMap((p) => Object.keys(p.meses))].map(Number))].sort((a, b) => a - b) : [];
  type FilaProm = IDetallePrestacion["promedio"][number];
  const colPromedio: Columna<FilaProm>[] = [
    { id: "con", titulo: "Concepto", valor: (p) => `${p.codigo ?? ""} ${p.concepto}`.trim() },
    ...meses.map((m) => ({ id: `m${m}`, titulo: (MESES[m - 1] ?? String(m)).slice(0, 3), valor: (p: FilaProm) => p.meses[m] ?? 0, celda: (p: FilaProm) => cop(p.meses[m] ?? 0), alinear: "der" as const })),
  ];

  return (
    <PanelLateral abierto={empleado !== null} alCambiar={(v) => !v && alCerrar()} ancho='xl' titulo={empleado?.nombre ?? ""} descripcion={empleado ? `C.C. ${empleado.cedula} · ${tipo === "C" ? `Cesantías ${anio}` : `Prima ${anio}-${semestre}`}` : undefined}>
      {!d ? (
        <p className='text-sm text-muted-foreground'>Cargando el detallado…</p>
      ) : (
        <div className='space-y-6'>
          {d.diasTrabajados ? (
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Desde", valor: fecha(d.diasTrabajados.desde) },
                { etiqueta: "Hasta", valor: fecha(d.diasTrabajados.hasta) },
                { etiqueta: "Días", valor: num(d.diasTrabajados.dias) },
                { etiqueta: `Salario (${d.diasTrabajados.baseSalario || "—"})`, valor: cop(d.diasTrabajados.salario) },
                { etiqueta: "Promedio mensual", valor: cop(d.promedioMensual) },
                { etiqueta: "Cálculo del promedio", valor: d.promedioConSalario ? "Con salario variable (no suma el salario)" : "Salario más promedio" },
              ]}
            />
          ) : null}
          <Pestanas
            defecto='lineas'
            items={[
              { valor: "lineas", texto: "Liquidación", conteo: d.lineas.length },
              { valor: "promedio", texto: "Promedio", conteo: d.promedio.length },
              { valor: "deducciones", texto: "Deducciones y embargos", conteo: d.deducciones.length + d.embargos.length },
              ...(tipo === "C" ? [{ valor: "anticipos", texto: "Anticipos", conteo: d.anticipos.length }] : []),
              { valor: "licencias", texto: "Licencias no remuneradas", conteo: d.licencias.length },
            ]}>
            <PestanaContenido valor='lineas'>
              <TablaLineas filas={d.lineas} vacio='Sin líneas de liquidación.' />
            </PestanaContenido>
            <PestanaContenido valor='promedio'>
              <Tabla
                densa
                columnas={colPromedio}
                filas={d.promedio}
                clave={(p) => `${p.codigo}-${p.concepto}`}
                porPagina={30}
                vacio='Sin conceptos en el promedio.'
                pie={
                  <>
                    <CeldaPie>Total</CeldaPie>
                    {meses.map((m) => (
                      <CeldaPie key={m} alinear='der'>
                        {cop(d.totalesMes[m] ?? 0)}
                      </CeldaPie>
                    ))}
                  </>
                }
              />
            </PestanaContenido>
            <PestanaContenido valor='deducciones'>
              <div className='space-y-4'>
                <TablaLineas filas={d.deducciones} vacio='Sin deducciones.' />
                <p className='text-sm font-medium'>Embargos</p>
                <TablaLineas filas={d.embargos} vacio='Sin embargos.' />
              </div>
            </PestanaContenido>
            <PestanaContenido valor='anticipos'>
              <Tabla
                densa
                columnas={[
                  { id: "sol", titulo: "Solicitud", valor: (a) => a.fechaSolicitud, celda: (a) => fecha(a.fechaSolicitud) },
                  { id: "per", titulo: "Periodo", valor: (a) => a.desde, celda: (a) => `${fecha(a.desde)} – ${fecha(a.hasta)}` },
                  { id: "base", titulo: "Salario base", valor: (a) => a.salarioBase, celda: (a) => cop(a.salarioBase), alinear: "der" },
                  { id: "pag", titulo: "Pagado", valor: (a) => a.cesantiasPagadas, celda: (a) => cop(a.cesantiasPagadas), alinear: "der" },
                  { id: "acu", titulo: "Cesantías acum.", valor: (a) => a.cesantiasAcumuladas, celda: (a) => cop(a.cesantiasAcumuladas), alinear: "der" },
                  { id: "int", titulo: "Intereses acum.", valor: (a) => a.interesesAcumulados, celda: (a) => cop(a.interesesAcumulados), alinear: "der" },
                ]}
                filas={d.anticipos}
                clave={(a) => `${a.fechaSolicitud}-${a.cesantiasPagadas}`}
                vacio='Sin anticipos en el periodo.'
              />
            </PestanaContenido>
            <PestanaContenido valor='licencias'>
              <Tabla
                densa
                columnas={[
                  { id: "con", titulo: "Concepto", valor: (l) => l.concepto },
                  { id: "per", titulo: "Periodo", valor: (l) => l.desde, celda: (l) => `${fecha(l.desde)} – ${fecha(l.hasta)}` },
                  { id: "can", titulo: "Días", valor: (l) => l.cantidad, celda: (l) => num(l.cantidad), alinear: "der" },
                ]}
                filas={d.licencias}
                clave={(l) => `${l.desde}-${l.novedadId ?? ""}`}
                vacio='Sin licencias no remuneradas.'
              />
            </PestanaContenido>
          </Pestanas>
        </div>
      )}
    </PanelLateral>
  );
}
