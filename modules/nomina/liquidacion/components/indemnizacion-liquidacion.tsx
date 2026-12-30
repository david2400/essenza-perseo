"use client";

import * as React from "react";
import { AreaTexto, Aviso, Boton, Campo, Confirmar, Datos, Entrada, Tarjeta, cop, fecha, num } from "@/components/perseo";
import { simularIndemnizacionServerAction } from "@/app/[locale]/(protected)/nomina/liquidacion/actions";
import type { ISimulacionLiquidacion } from "@/server/domains/nomina/liquidacion";
import type { IIndemnizacionForm, ILiquidacion } from "../models/liquidacion.interface";

/** Decisión de la indemnización sobre una liquidación generada: valor sugerido por Perseo, que se puede ajustar. */
export function IndemnizacionLiquidacion({ liq, cargando, alDecidir }: { liq: ILiquidacion; cargando: boolean; alDecidir: (f: IIndemnizacionForm) => Promise<void> }) {
  const [sim, setSim] = React.useState<ISimulacionLiquidacion | null>(null);
  const [error, setError] = React.useState("");
  const [valor, setValor] = React.useState("");
  const [observacion, setObservacion] = React.useState("");
  const [confirmar, setConfirmar] = React.useState<"S" | "N" | null>(null);

  React.useEffect(() => {
    let vigente = true;
    void simularIndemnizacionServerAction(liq.empleadoId, liq.fechaRetiro).then(
      (r) => {
        if (!vigente) return;
        if (!r.success || !r.data) return setError(r.success ? "sin respuesta" : (r.error ?? "sin respuesta"));
        const s = r.data;
        setSim(s);
        if (s.indemnizacionAplica && s.valorIndemnizacion > 0) {
          setValor(String(Math.round(s.valorIndemnizacion)));
          setObservacion(`Indemnización de ${num(s.diasIndemnizacion)} días. Retiro ${fecha(liq.fechaRetiro)}. Salario ${cop(s.salario)}, adicionales ${cop(s.adicionales)}.`);
        }
      },
      () => vigente && setError("no hubo conexión"),
    );
    return () => {
      vigente = false;
    };
  }, [liq.empleadoId, liq.fechaRetiro]);

  const monto = Number(valor);
  const sugerido = sim?.indemnizacionAplica && sim.valorIndemnizacion > 0;
  return (
    <Tarjeta titulo='Indemnización' descripcion='Decida si esta liquidación la incluye antes de asentar.'>
      <div className='flex flex-col gap-4'>
        {error ? <Aviso tono='advertencia'>No se pudo calcular el valor sugerido: {error} Puede escribirlo a mano.</Aviso> : null}
        {!sim && !error ? <p className='text-sm text-muted-foreground'>Calculando el valor sugerido…</p> : null}
        {sim && !sugerido ? (
          <Aviso tono='info'>{sim.indemnizacionAplica ? "Según el contrato no quedan días por indemnizar." : "Perseo no calcula la indemnización de este tipo de contrato. Si corresponde, escriba el valor."}</Aviso>
        ) : null}
        {sim && sugerido ? (
          <Datos
            columnas={4}
            items={[
              { etiqueta: "Valor sugerido", valor: cop(sim.valorIndemnizacion) },
              { etiqueta: "Días de indemnización", valor: num(sim.diasIndemnizacion) },
              { etiqueta: "Salario", valor: cop(sim.salario) },
              { etiqueta: "Promedio de adicionales", valor: cop(sim.adicionales) },
            ]}
          />
        ) : null}
        <div className='grid gap-3 sm:grid-cols-[14rem_1fr]'>
          <Campo etiqueta='Valor a pagar' htmlFor='valor-indemnizacion' ayuda={monto > 0 ? cop(monto) : undefined}>
            <Entrada id='valor-indemnizacion' type='number' min={1} step={1} value={valor} onChange={(e) => setValor(e.target.value)} />
          </Campo>
          <Campo etiqueta='Observación' htmlFor='obs-indemnizacion'>
            <AreaTexto id='obs-indemnizacion' rows={2} maxLength={1000} value={observacion} onChange={(e) => setObservacion(e.target.value)} />
          </Campo>
        </div>
        <div className='flex flex-wrap justify-end gap-2'>
          <Boton disabled={cargando} onClick={() => setConfirmar("N")}>
            Sin indemnización
          </Boton>
          <Boton variante='primario' disabled={cargando || !(monto > 0)} onClick={() => setConfirmar("S")}>
            Incluir indemnización
          </Boton>
        </div>
      </div>
      <Confirmar
        abierto={confirmar !== null}
        alCambiar={(a) => !a && setConfirmar(null)}
        titulo={confirmar === "S" ? "Incluir indemnización" : "Liquidar sin indemnización"}
        mensaje={
          confirmar === "S"
            ? `Se registra una indemnización de ${cop(monto)} para ${liq.nombre} y se vuelve a generar la liquidación.`
            : `La liquidación de ${liq.nombre} no llevará indemnización.`
        }
        textoAccion={confirmar === "S" ? "Incluir" : "Continuar sin indemnización"}
        alConfirmar={() => alDecidir({ incluye: confirmar === "S", valor: monto, observacion })}
      />
    </Tarjeta>
  );
}
