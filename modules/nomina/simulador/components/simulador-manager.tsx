"use client";

import * as React from "react";
import { HiOutlineCalculator } from "react-icons/hi2";
import { Boton, Campo, Entrada, Interruptor, Kpi, Pagina, BarrasH, Tarjeta, cop, num } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoSelector } from "@/server/domains/gestion-humana/empleados/lista";
import { simularLiquidacionServerAction } from "@/app/[locale]/(protected)/nomina/liquidacion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorEmpleado } from "../../shared";
import type { ISimulacion } from "../../liquidacion/models/liquidacion.interface";

/** Simulador de liquidación: estima prestaciones e indemnización a una fecha de retiro. */
export function SimuladorManager({ empleados }: { empleados: Pick<IEmpleado, CampoSelector>[] }) {
  const [empleadoId, setEmpleadoId] = React.useState("");
  const [fechaRetiro, setFechaRetiro] = React.useState("2026-12-31");
  const [justaCausa, setJustaCausa] = React.useState(false);
  const [indemnizacion, setIndemnizacion] = React.useState(true);
  const [variable, setVariable] = React.useState(0);
  const [res, setRes] = React.useState<ISimulacion | null>(null);

  const simular = async () => {
    const r = await ejecutarAccion(() => simularLiquidacionServerAction({ empleadoId: Number(empleadoId), fechaRetiro, justaCausa, indemnizacion, salarioVariable: variable }));
    if (r) setRes(r);
  };

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Simulador de liquidación' descripcion='Estimación de la liquidación de un empleado a una fecha de retiro. No genera registros.' demo>
      <SelectorEmpleado empleados={empleados} valor={empleadoId} alCambiar={(v) => (setEmpleadoId(v), setRes(null))} />
      <div className='grid gap-4 lg:grid-cols-[22rem_1fr]'>
        <Tarjeta titulo='Parámetros' className='lg:self-start'>
          <div className='flex flex-col gap-4'>
            <Campo etiqueta='Fecha de retiro' requerido>
              <Entrada type='date' value={fechaRetiro} onChange={(e) => setFechaRetiro(e.target.value)} />
            </Campo>
            <Interruptor etiqueta='Retiro con justa causa' marcado={justaCausa} alCambiar={setJustaCausa} />
            <Interruptor etiqueta='Incluir indemnización' descripcion='Aplica a contratos a término indefinido sin justa causa.' marcado={indemnizacion} alCambiar={setIndemnizacion} />
            <Campo etiqueta='Salario variable promedio'>
              <Entrada type='number' min={0} step={1000} value={variable} onChange={(e) => setVariable(Number(e.target.value))} />
            </Campo>
            <Boton variante='primario' icono={HiOutlineCalculator} disabled={!empleadoId} onClick={simular}>
              Simular
            </Boton>
          </div>
        </Tarjeta>
        {res ? (
          <div className='flex flex-col gap-4'>
            <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
              <Kpi etiqueta='Cesantías' valor={cop(res.cesantias)} />
              <Kpi etiqueta='Intereses' valor={cop(res.intereses)} tono='info' />
              <Kpi etiqueta='Prima' valor={cop(res.prima)} tono='exito' />
              <Kpi etiqueta='Vacaciones' valor={cop(res.vacaciones)} tono='advertencia' />
              <Kpi etiqueta='Indemnización' valor={cop(res.indemnizacion)} tono='peligro' />
              <Kpi etiqueta='Total estimado' valor={cop(res.total)} detalle={`${num(res.dias)} días laborados`} tono='primario' />
            </div>
            <Tarjeta titulo='Composición'>
              <BarrasH
                formato={cop}
                items={[
                  { texto: "Cesantías", valor: res.cesantias },
                  { texto: "Intereses", valor: res.intereses },
                  { texto: "Prima", valor: res.prima },
                  { texto: "Vacaciones", valor: res.vacaciones },
                  { texto: "Indemnización", valor: res.indemnizacion },
                ]}
              />
            </Tarjeta>
          </div>
        ) : (
          <Tarjeta>
            <p className='py-16 text-center text-sm text-muted-foreground'>Seleccione el empleado y la fecha de retiro, y pulse Simular.</p>
          </Tarjeta>
        )}
      </div>
    </Pagina>
  );
}
