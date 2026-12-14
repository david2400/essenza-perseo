"use client";

import { HiOutlineArrowDownTray } from "react-icons/hi2";
import { Boton, CeldaPie, Pagina, Tabla, Tarjeta, cop, type Columna } from "@/components/perseo";
import type { IEmbargoPlano } from "../models/embargos.interface";

/** Descuentos por embargo del periodo, agrupados por juzgado, y plano para el Banco Agrario. */
export function EmbargosPlanoManager({ initialData }: { initialData: IEmbargoPlano[] }) {
  const columnas: Columna<IEmbargoPlano>[] = [
    { id: "p", titulo: "Número de proceso", valor: (e) => e.proceso, celda: (e) => <span className='font-mono text-xs'>{e.proceso}</span> },
    { id: "d", titulo: "Demandante", valor: (e) => e.demandante },
    { id: "c", titulo: "Cédula empleado", valor: (e) => e.cedula },
    { id: "n", titulo: "Nombre", valor: (e) => e.nombre },
    { id: "cj", titulo: "Cuenta judicial", valor: (e) => e.cuentaJudicial },
    { id: "v", titulo: "Valor descontado", valor: (e) => e.valor, celda: (e) => cop(e.valor), alinear: "der" },
    { id: "pe", titulo: "Periodo", valor: (e) => e.periodo },
  ];
  const plano = () => {
    const txt = initialData.map((e) => [e.cuentaJudicial, e.proceso, e.cedula, e.demandante, e.valor].join(";")).join("\n");
    const url = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "EMBARGOS_BANCOAGRARIO_202612.txt";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Pagina
      eyebrow='Archivos planos'
      titulo='Plano de embargos'
      descripcion='Depósitos judiciales del periodo para consignar en el Banco Agrario.'
      demo
      acciones={
        <Boton variante='primario' icono={HiOutlineArrowDownTray} disabled={!initialData.length} onClick={plano}>
          Descargar plano Banco Agrario
        </Boton>
      }>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={initialData}
          clave={(e) => e.id}
          agrupar={(e) => e.juzgado}
          buscar='Buscar empleado o proceso'
          exportar='embargos'
          porPagina={50}
          pie={
            <tr>
              <CeldaPie colSpan={5}>Total {initialData.length} embargos</CeldaPie>
              <CeldaPie alinear='der'>{cop(initialData.reduce((s, e) => s + e.valor, 0))}</CeldaPie>
              <CeldaPie />
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
