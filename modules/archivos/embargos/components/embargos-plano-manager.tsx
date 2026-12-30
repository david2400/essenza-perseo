"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Aviso, Boton, Campo, GrillaKpi, Kpi, MESES, Pagina, Selector, Tarjeta, num, Indicacion } from "@/components/perseo";
import { planoEmbargosServerAction } from "@/app/[locale]/(protected)/archivos/embargos/actions";
import { descargarBase64 } from "@/modules/shared/utils/descarga";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPlanoEmbargos } from "../models/embargos.interface";

const hoy = new Date();
const ANIOS = Array.from({ length: 5 }, (_, i) => String(hoy.getFullYear() - i));

/** Plano de embargos del periodo para el Banco Agrario (ArchivosPlanos::embargos del PHP). */
export function EmbargosPlanoManager({ demo = true }: { demo?: boolean }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [plano, setPlano] = React.useState<IPlanoEmbargos | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const consultar = async () => {
    setOcupado(true);
    setPlano(await ejecutarAccion(() => planoEmbargosServerAction(Number(anio), Number(mes))));
    setOcupado(false);
  };

  return (
    <Pagina eyebrow='Archivos planos' titulo='Plano de embargos' descripcion='Depósitos judiciales del periodo para consignar en el Banco Agrario.' demo={demo}>
      <Tarjeta sinPadding>
        <div className='flex flex-wrap items-end gap-3 p-4'>
          <Campo etiqueta='Año' htmlFor='em-anio' className='w-32'>
            <Selector id='em-anio' value={anio} onChange={(e) => (setAnio(e.target.value), setPlano(null))} opciones={ANIOS} />
          </Campo>
          <Campo etiqueta='Mes' htmlFor='em-mes' className='w-44'>
            <Selector id='em-mes' value={mes} onChange={(e) => (setMes(e.target.value), setPlano(null))} opciones={MESES.map((x, i) => ({ valor: String(i + 1), texto: x }))} />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={consultar} disabled={ocupado}>
            Consultar
          </Boton>
          {plano ? (
            <Boton variante='primario' icono={HiOutlineArrowDownTray} onClick={() => descargarBase64(plano.nombre, plano.base64)} disabled={!plano.registros}>
              Descargar {plano.nombre}
            </Boton>
          ) : null}
        </div>
      </Tarjeta>
      {plano || ocupado ? null : (
        <Indicacion titulo='Consulte un periodo' className='mt-4'>
          Elija el año y el mes y pulse Consultar para ver el plano y descargarlo.
        </Indicacion>
      )}
      {plano ? (
        <>
          <div className='mt-4'>
            <GrillaKpi columnas={2}>
              <Kpi etiqueta='Embargos en el plano' valor={num(plano.registros)} />
              <Kpi etiqueta='Archivo' valor={<span className='text-base'>{plano.nombre}</span>} />
            </GrillaKpi>
          </div>
          {plano.registros === 0 ? <Aviso tono='advertencia' className='mt-4'>No hay descuentos por embargo en el periodo.</Aviso> : null}
          <Tarjeta titulo='Contenido del plano' descripcion='Cabecera y un registro por embargo, con el ancho fijo que exige el Banco Agrario.' className='mt-4'>
            <pre className='max-h-[28rem] overflow-auto rounded-lg bg-muted p-3 font-mono text-[11px] leading-5'>{plano.contenido}</pre>
          </Tarjeta>
        </>
      ) : null}
    </Pagina>
  );
}
