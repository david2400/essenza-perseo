"use client";

import { HiOutlinePrinter } from "react-icons/hi2";
import { Aviso, Boton, PanelLateral } from "@/components/perseo";

const etiqueta = (k: string) => k.replace(/[-_]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/**
 * Datos de una plantilla del PHP (memorando, liquidación, confirmación de vacaciones). perseo_java devuelve solo
 * las variables porque el HTML de la tabla Plantillas no está migrado; se muestran para revisar e imprimir.
 */
export function VariablesPlantilla({ titulo, variables, alCerrar }: { titulo: string; variables: Record<string, string> | null; alCerrar: () => void }) {
  const items = Object.entries(variables ?? {});
  return (
    <PanelLateral
      abierto={variables !== null}
      alCambiar={(v) => !v && alCerrar()}
      ancho='lg'
      titulo={titulo}
      descripcion='Datos de la plantilla del PHP'
      pie={
        <Boton variante='primario' icono={HiOutlinePrinter} onClick={() => window.print()}>
          Imprimir
        </Boton>
      }>
      <Aviso tono='info' className='mb-4 print:hidden'>
        El formato de la plantilla aún no está migrado; se muestran sus datos.
      </Aviso>
      <dl className='divide-y rounded-lg border text-sm'>
        {items.map(([k, v]) => (
          <div key={k} className='grid grid-cols-[12rem_1fr] gap-3 px-3 py-2'>
            <dt className='text-muted-foreground'>{etiqueta(k)}</dt>
            <dd className='whitespace-pre-wrap font-medium'>{v || "—"}</dd>
          </div>
        ))}
        {items.length === 0 ? <p className='px-3 py-2 text-muted-foreground'>Sin datos.</p> : null}
      </dl>
    </PanelLateral>
  );
}
