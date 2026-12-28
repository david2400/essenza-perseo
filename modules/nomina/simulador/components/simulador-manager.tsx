"use client";

import * as React from "react";
import { HiOutlineCalculator } from "react-icons/hi2";
import { Aviso, Boton, Campo, Datos, Entrada, GrillaKpi, Kpi, Pagina, Tarjeta, cop, fecha, num } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoSelector } from "@/server/domains/gestion-humana/empleados/lista";
import type { ISimulacionLiquidacion } from "@/server/domains/nomina/liquidacion";
import { simularIndemnizacionServerAction } from "@/app/[locale]/(protected)/nomina/liquidacion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorEmpleado } from "../../shared";

const hoy = () => new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);

/**
 * Simulador de liquidación (getSimulacion del PHP): a una fecha, días pendientes de nómina, días
 * laborados e indemnización por retiro sin justa causa. No graba nada. Como el PHP, no simula
 * vacaciones, prima ni cesantías.
 */
export function SimuladorManager({ demo = true, empleados }: { demo?: boolean; empleados: Pick<IEmpleado, CampoSelector>[] }) {
  const [empleadoId, setEmpleadoId] = React.useState("");
  const [fechaSim, setFechaSim] = React.useState(hoy());
  const [res, setRes] = React.useState<ISimulacionLiquidacion | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const simular = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => simularIndemnizacionServerAction(Number(empleadoId), fechaSim));
    setOcupado(false);
    if (r) setRes(r);
  };

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Simulador de liquidación' descripcion='Estimación a una fecha de retiro sin justa causa. No genera registros.' demo={demo}>
      <SelectorEmpleado empleados={empleados} valor={empleadoId} alCambiar={(v) => (setEmpleadoId(v), setRes(null))} />
      <div className='grid gap-4 lg:grid-cols-[20rem_1fr]'>
        <Tarjeta titulo='Parámetros' className='lg:self-start'>
          <div className='flex flex-col gap-4'>
            <Campo etiqueta='Fecha de la simulación' requerido>
              <Entrada type='date' value={fechaSim} onChange={(e) => (setFechaSim(e.target.value), setRes(null))} />
            </Campo>
            <Boton variante='primario' icono={HiOutlineCalculator} disabled={!empleadoId || !fechaSim || ocupado} onClick={simular}>
              {ocupado ? "Simulando…" : "Simular"}
            </Boton>
            <p className='text-xs text-muted-foreground'>Como en el PHP, solo se simula la indemnización. Vacaciones, prima y cesantías se calculan en la liquidación real.</p>
          </div>
        </Tarjeta>
        {res ? (
          <div className='flex flex-col gap-4'>
            <GrillaKpi columnas={4}>
              <Kpi etiqueta='Días pendientes de nómina' valor={num(res.diasPendientesNomina)} detalle={res.ultimaNominaAsentada ? `Última nómina asentada: ${fecha(res.ultimaNominaAsentada)}` : undefined} />
              <Kpi etiqueta='Días laborados (360)' valor={num(res.diasLaborados360)} />
              <Kpi etiqueta='Días de indemnización' valor={res.indemnizacionAplica ? num(res.diasIndemnizacion) : "—"} tono='advertencia' />
              <Kpi etiqueta='Indemnización' valor={res.indemnizacionAplica ? cop(res.valorIndemnizacion) : "—"} tono='peligro' />
            </GrillaKpi>
            {!res.indemnizacionAplica ? (
              <Aviso tono='info' titulo='Sin indemnización simulada'>
                Este tipo de contrato ({res.tipoContrato || "—"}) se liquida manualmente.
              </Aviso>
            ) : null}
            <Tarjeta titulo={res.nombre || res.cedula} descripcion={`CC ${res.cedula}`}>
              <Datos
                columnas={3}
                items={[
                  { etiqueta: "Tipo de contrato", valor: res.tipoContrato || "—" },
                  { etiqueta: "Tipo de liquidación", valor: res.tipoLiquidacion || "—" },
                  { etiqueta: "Jornada", valor: res.jornada || "—" },
                  { etiqueta: "Inicio del contrato", valor: res.inicioContrato ? fecha(res.inicioContrato) : "—" },
                  { etiqueta: "Fin del contrato", valor: res.finContrato ? fecha(res.finContrato) : "Indefinido" },
                  { etiqueta: "Fecha simulada", valor: fecha(res.fechaSimulada) },
                  { etiqueta: "Salario", valor: cop(res.salario) },
                  { etiqueta: "Promedio de adicionales", valor: cop(res.adicionales) },
                  { etiqueta: "Horas de liquidación", valor: res.horasLiquidacion === null ? "—" : num(res.horasLiquidacion) },
                  { etiqueta: "Régimen", valor: res.regimen || "—" },
                  { etiqueta: "Referencia", valor: res.referencia || "—" },
                ]}
              />
            </Tarjeta>
          </div>
        ) : (
          <Tarjeta>
            <p className='py-16 text-center text-sm text-muted-foreground'>Seleccione el empleado y la fecha, y pulse Simular.</p>
          </Tarjeta>
        )}
      </div>
    </Pagina>
  );
}
