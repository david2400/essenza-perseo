"use client";

import * as React from "react";
import { Aviso, Pagina, PestanaContenido, Pestanas } from "@/components/perseo";
import type { CatalogoLista, IListasEmpresa } from "../models/listas.interface";
import { ListasEmpresa } from "./listas-empresa";

const CATALOGOS: { valor: CatalogoLista; texto: string; vacio: string }[] = [
  { valor: "UNIT", texto: "Unidades", vacio: "La empresa no tiene unidades creadas." },
  { valor: "JOB_POSITION", texto: "Cargos", vacio: "La empresa no tiene cargos creados." },
  { valor: "CONTRACT_TYPE", texto: "Tipos de contrato", vacio: "La empresa no tiene tipos de contrato creados." },
  { valor: "WORK_SCHEDULE", texto: "Jornadas", vacio: "La empresa no tiene jornadas creadas." },
];

/** Qué unidades, cargos, tipos de contrato y jornadas tienen reglas propias. En el PHP eran números fijos en el código. */
export function ListasManager({ demo = true, inicial }: { demo?: boolean; inicial: IListasEmpresa }) {
  const [datos, setDatos] = React.useState(inicial);
  const listas = datos.listas.filter((l) => !l.seccion);
  const sinRevisar = listas.filter((l) => !l.revisada).length;

  return (
    <Pagina
      demo={demo}
      eyebrow='Configuración'
      titulo='Unidades, cargos, contratos y jornadas'
      descripcion='Elija cuáles tienen reglas propias en la nómina de su empresa. Cada cambio vale para los próximos cálculos.'>
      {sinRevisar ? (
        <Aviso tono='advertencia' titulo={sinRevisar === 1 ? "Hay 1 lista sin revisar" : `Hay ${sinRevisar} listas sin revisar`}>
          Mientras no las revise, sus reglas no se aplican a nadie. Si no aplican en su empresa, ábralas y guárdelas vacías.
        </Aviso>
      ) : null}
      <Pestanas items={CATALOGOS.map((c) => ({ valor: c.valor, texto: c.texto, conteo: listas.filter((l) => l.catalogo === c.valor).length }))}>
        {CATALOGOS.map((c) => (
          <PestanaContenido key={c.valor} valor={c.valor}>
            <ListasEmpresa datos={datos} listas={listas.filter((l) => l.catalogo === c.valor)} vacio={c.vacio} alGuardar={setDatos} />
          </PestanaContenido>
        ))}
      </Pestanas>
    </Pagina>
  );
}
