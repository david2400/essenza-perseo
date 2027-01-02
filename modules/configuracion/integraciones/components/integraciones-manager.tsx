"use client";

import * as React from "react";
import { Aviso } from "@/components/perseo";
import { ListasEmpresa, SECCION_PROCESOS, type IListasEmpresa } from "@/modules/configuracion/listas";
import { ReglasManager, type IReglasEmpresa } from "@/modules/configuracion/reglas";

/** Avisos, conexiones y conceptos de los procesos de la empresa. Las claves no pasan por aquí: están en el servidor. */
export function IntegracionesManager({ demo = true, reglas, listas, empresaId }: { demo?: boolean; reglas: IReglasEmpresa; listas: IListasEmpresa; empresaId: number | null }) {
  const [datos, setDatos] = React.useState(listas);
  const deProcesos = datos.listas.filter((l) => l.seccion === SECCION_PROCESOS);
  const sinRevisar = deProcesos.filter((l) => !l.revisada);
  const clave = (sistema: string) => `La clave no se escribe aquí. Quien administra el servidor de Perseo la define en la variable PERSEO_${sistema}_PASSWORD_${empresaId ?? "<empresa>"}.`;

  return (
    <ReglasManager demo={demo} inicial={reglas} integraciones notas={{ SIESA_ENABLED: clave("SIESA"), ELECTRONIC_STAGING_ENABLED: clave("NOMINAEL") }}>
      <section className='space-y-3' aria-labelledby='conceptos-procesos'>
        <div>
          <h2 id='conceptos-procesos' className='text-base font-semibold text-foreground'>
            Conceptos de los procesos
          </h2>
          <p className='text-sm text-muted-foreground'>Con qué concepto registra su empresa los vales, la droguería, la dotación, los viáticos y los créditos de estudio. Cada lista se guarda por separado.</p>
        </div>
        {sinRevisar.length ? (
          <Aviso tono='advertencia' titulo='Hay procesos sin concepto definido'>
            Falta revisar: {sinRevisar.map((l) => l.nombre).join(", ")}. Solo importa si su empresa usa ese proceso; al usarlo sin definirlo, Perseo lo avisa y no registra nada.
          </Aviso>
        ) : null}
        <ListasEmpresa datos={datos} listas={deProcesos} vacio='La empresa no tiene conceptos creados.' alGuardar={setDatos} />
      </section>
    </ReglasManager>
  );
}
