"use client";

import * as React from "react";
import { Boton, Campo, Entrada, Formulario, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, num } from "@/components/perseo";
import { guardarParametrosRetencionServerAction } from "@/app/[locale]/(protected)/retencion/parametros/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IParametrosRetencion, IRangoRetencion } from "../models/parametros.interface";

const CAMPOS: { id: keyof Omit<IParametrosRetencion, "anio">; etiqueta: string; ayuda?: string }[] = [
  { id: "uvt", etiqueta: "Valor UVT", ayuda: "Pesos" },
  { id: "limiteVivienda", etiqueta: "Límite deducción vivienda", ayuda: "UVT mensuales" },
  { id: "limiteDependiente", etiqueta: "Límite deducción dependiente", ayuda: "UVT mensuales" },
  { id: "porcentajeDependiente", etiqueta: "Límite % deducción dependiente", ayuda: "% del ingreso bruto" },
  { id: "rentaExenta", etiqueta: "Renta exenta", ayuda: "% (Art. 206 num. 10)" },
  { id: "tope", etiqueta: "Tope deducciones y rentas exentas", ayuda: "% del ingreso" },
];

/** Parámetros anuales de retención en la fuente y tabla del Art. 383 E.T. */
export function ParametrosRetencionManager({ parametros, rangos }: { parametros: IParametrosRetencion[]; rangos: IRangoRetencion[] }) {
  const [lista, setLista] = React.useState(parametros);
  const [anio, setAnio] = React.useState(parametros[0]?.anio ?? 2026);
  const p = lista.find((x) => x.anio === anio)!;
  const [borrador, setBorrador] = React.useState(p);
  React.useEffect(() => setBorrador(lista.find((x) => x.anio === anio)!), [anio, lista]);

  const guardar = async () => {
    const r = await ejecutarAccion(() => guardarParametrosRetencionServerAction(borrador), `Parámetros ${anio} guardados.`);
    if (r) setLista((ls) => ls.map((x) => (x.anio === r.anio ? r : x)));
  };

  return (
    <Pagina eyebrow='Retención en la fuente' titulo='Parámetros de retención en la fuente' descripcion='Valores tributarios por año que usa el cálculo de retención (procedimientos 1 y 2).' demo>
      <Pestanas
        items={[
          { valor: "parametros", texto: "Parámetros retención" },
          { valor: "rangos", texto: "Rangos de retención" },
        ]}>
        <PestanaContenido valor='parametros'>
          <Tarjeta
            titulo={
              <span className='flex items-center gap-2'>
                Año
                <Selector aria-label='Año' className='w-28' value={String(anio)} onChange={(e) => setAnio(Number(e.target.value))} opciones={lista.map((x) => String(x.anio))} />
                {anio === 2026 ? <Pill tono='exito'>Vigente</Pill> : null}
              </span>
            }
            acciones={
              <Boton variante='primario' onClick={guardar}>
                Guardar
              </Boton>
            }>
            <Formulario>
              {CAMPOS.map((c) => (
                <Campo key={c.id} etiqueta={c.etiqueta} ayuda={c.ayuda}>
                  <Entrada type='number' step='any' value={borrador?.[c.id] ?? 0} onChange={(e) => setBorrador((b) => ({ ...b, [c.id]: Number(e.target.value) }))} />
                </Campo>
              ))}
            </Formulario>
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='rangos'>
          <Tarjeta titulo='Tabla de retención (Art. 383 E.T.)' descripcion={`Valores en pesos con UVT ${anio}: ${cop(p.uvt)}`}>
            <Tabla
              filas={rangos}
              clave={(r) => r.id}
              columnas={[
                { id: "d", titulo: "Desde (UVT)", valor: (r) => r.desde, alinear: "der" },
                { id: "h", titulo: "Hasta (UVT)", valor: (r) => r.hasta ?? Infinity, celda: (r) => (r.hasta == null ? "En adelante" : num(r.hasta)), alinear: "der" },
                { id: "dp", titulo: "Desde ($)", valor: (r) => r.desde * p.uvt, celda: (r) => cop(r.desde * p.uvt), alinear: "der" },
                { id: "t", titulo: "Tarifa marginal", valor: (r) => r.tarifa, celda: (r) => `${r.tarifa}%`, alinear: "der" },
                { id: "u", titulo: "UVT adicionales", valor: (r) => r.uvtAdicionales, alinear: "der" },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
