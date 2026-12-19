"use client";

import * as React from "react";
import { Boton, Campo, Entrada, Formulario, Pagina, Pestanas, Pill, Tarjeta } from "@/components/perseo";
import { guardarParametrosNominaServerAction } from "@/app/[locale]/(protected)/configuracion/parametros/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IParametroNomina, IParametrosAnio } from "../models/parametros.interface";

const GRUPOS: IParametroNomina["grupo"][] = ["Salarios", "Seguridad social", "Parafiscales", "Jornada y recargos", "Prestaciones", "Retención", "Indemnizaciones"];

/** Parámetros generales de nómina por año. Sólo el año vigente es editable. */
export function ParametrosManager({ demo = true, initialData }: { demo?: boolean; initialData: IParametrosAnio[] }) {
  const [anios, setAnios] = React.useState(initialData);
  const [anio, setAnio] = React.useState(String(initialData.find((a) => a.vigente)?.anio ?? initialData[0]?.anio));
  const actual = anios.find((a) => String(a.anio) === anio)!;
  const [borrador, setBorrador] = React.useState(actual.parametros);
  React.useEffect(() => setBorrador(actual.parametros), [actual]);
  const cambiado = borrador.some((p, i) => p.valor !== actual.parametros[i]?.valor);

  const guardar = async () => {
    const r = await ejecutarAccion(() => guardarParametrosNominaServerAction(actual.anio, borrador), `Parámetros ${actual.anio} guardados.`);
    if (r) setAnios((as) => as.map((a) => (a.anio === r.anio ? r : a)));
  };

  return (
    <Pagina
      eyebrow='Configuración'
      titulo='Parámetros generales de nómina'
      descripcion='Valores legales y de la empresa que usa la liquidación de nómina en cada año.'
      demo={demo}
      acciones={
        <>
          <Pestanas variante='segmentos' valor={anio} alCambiar={setAnio} items={anios.map((a) => ({ valor: String(a.anio), texto: String(a.anio) }))}>
            <span />
          </Pestanas>
          {actual.vigente ? <Pill tono='exito'>Vigente</Pill> : <Pill>Histórico</Pill>}
          <Boton variante='primario' disabled={!actual.vigente || !cambiado} onClick={guardar}>
            Guardar cambios
          </Boton>
        </>
      }>
      <div className='grid gap-4 lg:grid-cols-2'>
        {GRUPOS.filter((g) => borrador.some((p) => p.grupo === g)).map((g) => (
          <Tarjeta key={g} titulo={g}>
            <Formulario columnas={2}>
              {borrador
                .filter((p) => p.grupo === g)
                .map((p) => (
                  <Campo key={p.id} etiqueta={p.nombre} ayuda={p.descripcion ?? (p.unidad === "$" ? "Pesos" : p.unidad)}>
                    <Entrada
                      type='number'
                      step='any'
                      min={0}
                      disabled={!actual.vigente}
                      value={p.valor}
                      onChange={(e) => setBorrador((b) => b.map((x) => (x.id === p.id ? { ...x, valor: Number(e.target.value) } : x)))}
                    />
                  </Campo>
                ))}
            </Formulario>
          </Tarjeta>
        ))}
      </div>
    </Pagina>
  );
}
