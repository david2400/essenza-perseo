"use client";

import * as React from "react";
import { HiOutlineDocumentDuplicate } from "react-icons/hi2";
import { Boton, Entrada, MESES, Pagina, Pill, Selector, Tarjeta } from "@/components/perseo";
import { copiarFechasCierreServerAction, fechasCierreServerAction, guardarFechasCierreServerAction } from "@/app/[locale]/(protected)/configuracion/fechas-cierre/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFechaCierre } from "../models/fechas-cierre.interface";

/** Fechas de inicio y fin de corte de cada quincena del año. Los periodos cerrados no se editan. */
export function FechasCierreManager({ anios: anios0, inicial }: { anios: number[]; inicial: IFechaCierre[] }) {
  const [anios, setAnios] = React.useState(anios0);
  const [anio, setAnio] = React.useState(anios0[0] ?? 2026);
  const [fechas, setFechas] = React.useState(inicial);

  const cargar = async (a: number) => {
    setAnio(a);
    const r = await ejecutarAccion(() => fechasCierreServerAction(a));
    if (r) setFechas(r);
  };
  const set = (f: IFechaCierre, k: "inicioCorte" | "finCorte", v: string) => setFechas((fs) => fs.map((x) => (x.mes === f.mes && x.quincena === f.quincena ? { ...x, [k]: v } : x)));
  const guardar = async () => {
    const r = await ejecutarAccion(() => guardarFechasCierreServerAction(anio, fechas), "Fechas de cierre actualizadas.");
    if (r) setFechas(r);
  };
  const copiar = async () => {
    const nuevo = anio + 1;
    const r = await ejecutarAccion(() => copiarFechasCierreServerAction(nuevo), `Fechas de ${nuevo} creadas a partir de ${anio}.`);
    if (r) {
      setAnios((as) => [nuevo, ...as]);
      setAnio(nuevo);
      setFechas(r);
    }
  };

  return (
    <Pagina
      eyebrow='Configuración'
      titulo='Fechas de cierre'
      descripcion='Fechas de corte de novedades por quincena.'
      demo
      acciones={
        <>
          <Selector aria-label='Año' className='w-28' value={String(anio)} onChange={(e) => void cargar(Number(e.target.value))} opciones={anios.map(String)} />
          <Boton icono={HiOutlineDocumentDuplicate} onClick={copiar}>
            Crear {anio + 1} desde {anio}
          </Boton>
          <Boton variante='primario' onClick={guardar}>
            Actualizar
          </Boton>
        </>
      }>
      <Tarjeta sinPadding>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b border-border text-left text-xs text-muted-foreground'>
                <th className='px-4 py-2.5 font-medium'>Mes</th>
                <th className='px-4 py-2.5 font-medium'>Periodo</th>
                <th className='px-4 py-2.5 font-medium'>Fecha inicio corte</th>
                <th className='px-4 py-2.5 font-medium'>Fecha fin corte</th>
                <th className='px-4 py-2.5 font-medium'>Estado</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {fechas.map((f) => {
                const cerrado = f.estado === "Cerrado";
                return (
                  <tr key={`${f.mes}-${f.quincena}`} className={f.quincena === 1 ? "" : "bg-muted/30"}>
                    <td className='px-4 py-2 font-medium text-foreground'>{f.quincena === 1 ? MESES[f.mes - 1] : ""}</td>
                    <td className='px-4 py-2 text-muted-foreground'>Q{f.quincena}</td>
                    <td className='px-4 py-1.5'>
                      <Entrada aria-label={`Inicio ${MESES[f.mes - 1]} Q${f.quincena}`} type='date' className='h-8 w-40' value={f.inicioCorte} disabled={cerrado} onChange={(e) => set(f, "inicioCorte", e.target.value)} />
                    </td>
                    <td className='px-4 py-1.5'>
                      <Entrada aria-label={`Fin ${MESES[f.mes - 1]} Q${f.quincena}`} type='date' className='h-8 w-40' value={f.finCorte} disabled={cerrado} onChange={(e) => set(f, "finCorte", e.target.value)} />
                    </td>
                    <td className='px-4 py-2'>
                      <Pill tono={cerrado ? "neutro" : "info"}>{f.estado}</Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </Pagina>
  );
}
