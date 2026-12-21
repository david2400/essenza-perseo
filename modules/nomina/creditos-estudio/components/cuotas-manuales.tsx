"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Entrada, Pill, Selector, cop } from "@/components/perseo";
import type { ICuotaManual } from "../models/credito.interface";

/**
 * Cuotas de un crédito de cuota variable (div-agregar-cuota del PHP): se agregan una a una, en orden de fecha,
 * sugiriendo el capital pendiente dividido entre las cuotas que faltan. El backend valida que coincidan en número,
 * orden y total con el crédito.
 */
export function CuotasManuales({
  valor,
  cuotasSalario,
  cuotasPrima,
  cuotas,
  alCambiar,
  deshabilitado,
}: {
  valor: number;
  cuotasSalario: number;
  cuotasPrima: number;
  cuotas: ICuotaManual[];
  alCambiar: (c: ICuotaManual[]) => void;
  deshabilitado?: boolean;
}) {
  const total = cuotasSalario + cuotasPrima;
  const asignado = cuotas.reduce((s, c) => s + c.valor, 0);
  const pendiente = valor - asignado;
  const salarioUsadas = cuotas.filter((c) => c.clase === "Salario").length;
  const primaUsadas = cuotas.length - salarioUsadas;
  const [fechaC, setFechaC] = React.useState("");
  const restantes = Math.max(1, total - cuotas.length);
  const [valorC, setValorC] = React.useState("");
  const sugerido = Math.round(pendiente / restantes);

  const [claseElegida, setClase] = React.useState<ICuotaManual["clase"]>("Salario");
  const clase: ICuotaManual["clase"] = cuotasSalario === 0 ? "Prima" : cuotasPrima === 0 ? "Salario" : claseElegida;
  const puedeClase = (c: ICuotaManual["clase"]) => (c === "Salario" ? salarioUsadas < cuotasSalario : primaUsadas < cuotasPrima);
  const ultimaFecha = cuotas.at(-1)?.fecha ?? "";

  const agregar = () => {
    const v = Number(valorC || sugerido);
    if (!fechaC || v <= 0 || !puedeClase(clase) || (ultimaFecha && fechaC < ultimaFecha)) return;
    alCambiar([...cuotas, { clase, fecha: fechaC, valor: v }]);
    setFechaC("");
    setValorC("");
  };

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-2 text-xs'>
        <Pill tono='info'>
          Cuotas {cuotas.length} de {total}
        </Pill>
        <Pill tono={pendiente === 0 ? "exito" : "advertencia"}>Capital por asignar {cop(pendiente)}</Pill>
      </div>
      {cuotas.length > 0 ? (
        <ol className='divide-y rounded-lg border text-sm'>
          {cuotas.map((c, i) => (
            <li key={`${c.fecha}-${i}`} className='flex items-center justify-between gap-3 px-3 py-2'>
              <span className='tabular-nums text-muted-foreground'>#{i + 1}</span>
              <span className='flex-1'>{c.clase}</span>
              <span className='tabular-nums'>{c.fecha}</span>
              <span className='w-32 text-right font-medium tabular-nums'>{cop(c.valor)}</span>
              {i === cuotas.length - 1 && !deshabilitado ? (
                <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar la última cuota' tono='peligro' onClick={() => alCambiar(cuotas.slice(0, -1))} />
              ) : (
                <span className='w-8' />
              )}
            </li>
          ))}
        </ol>
      ) : null}
      {cuotas.length < total && !deshabilitado ? (
        <div className='grid gap-2 sm:grid-cols-[8rem_1fr_1fr_auto] sm:items-end'>
          <Selector
            aria-label='Clase de cuota'
            value={clase}
            onChange={(e) => setClase(e.target.value as ICuotaManual["clase"])}
            opciones={[
              ...(cuotasSalario > 0 ? [{ valor: "Salario", texto: "Salario" }] : []),
              ...(cuotasPrima > 0 ? [{ valor: "Prima", texto: "Prima" }] : []),
            ]}
          />
          <Entrada aria-label='Fecha de la cuota' type='date' min={ultimaFecha || undefined} value={fechaC} onChange={(e) => setFechaC(e.target.value)} />
          <Entrada aria-label='Valor de la cuota' type='number' min={1} placeholder={String(sugerido)} value={valorC} onChange={(e) => setValorC(e.target.value)} />
          <Boton variante='secundario' icono={HiOutlinePlus} onClick={agregar} disabled={!fechaC || !puedeClase(clase)}>
            Agregar cuota #{cuotas.length + 1}
          </Boton>
        </div>
      ) : null}
    </div>
  );
}
