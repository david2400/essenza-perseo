"use client";

import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Boton, Campo, Selector } from "@/components/perseo";
import type { FuentePrestacion } from "@/server/domains/prestaciones/types";

export const FUENTES = [
  { valor: "DRAFT", texto: "Prenómina" },
  { valor: "POSTED", texto: "Nómina asentada" },
];
const actual = new Date().getFullYear();
export const ANIOS = Array.from({ length: 6 }, (_, i) => String(actual - i));

/** Filtro de año (y semestre), unidad y fuente de las pantallas de cesantías y primas del PHP. */
export function FiltroPrestacion({
  anio,
  semestre,
  unidad,
  fuente,
  unidades,
  alCambiar,
  alConsultar,
  ocupado,
}: {
  anio: string;
  semestre?: string;
  unidad: string;
  fuente: FuentePrestacion;
  unidades: { valor: string; texto: string }[];
  alCambiar: (c: { anio?: string; semestre?: string; unidad?: string; fuente?: FuentePrestacion }) => void;
  alConsultar: () => void;
  ocupado?: boolean;
}) {
  return (
    <div className='flex flex-wrap items-end gap-3'>
      <Campo etiqueta='Año' htmlFor='pr-anio' className='w-28'>
        <Selector id='pr-anio' value={anio} onChange={(e) => alCambiar({ anio: e.target.value })} opciones={ANIOS} />
      </Campo>
      {semestre !== undefined ? (
        <Campo etiqueta='Semestre' htmlFor='pr-sem' className='w-36'>
          <Selector id='pr-sem' value={semestre} onChange={(e) => alCambiar({ semestre: e.target.value })} opciones={[{ valor: "1", texto: "Enero – junio" }, { valor: "2", texto: "Julio – diciembre" }]} />
        </Campo>
      ) : null}
      <Campo etiqueta='Unidad' htmlFor='pr-uni' className='w-56'>
        <Selector id='pr-uni' value={unidad} onChange={(e) => alCambiar({ unidad: e.target.value })} opciones={unidades} vacio='Todas las unidades' />
      </Campo>
      <Campo etiqueta='Fuente' htmlFor='pr-fue' className='w-44'>
        <Selector id='pr-fue' value={fuente} onChange={(e) => alCambiar({ fuente: e.target.value as FuentePrestacion })} opciones={FUENTES} />
      </Campo>
      <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={alConsultar} disabled={ocupado}>
        Consultar
      </Boton>
    </div>
  );
}
