"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineDocumentPlus } from "react-icons/hi2";
import { Aviso, Boton, CeldaPie, Kpi, Pagina, Pill, Progreso, Tabla, Tarjeta, cop, pct, type Columna, type Tono } from "@/components/perseo";
import { generarTransferenciaServerAction } from "@/app/[locale]/(protected)/archivos/transferencias/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDiscrepancia, IMonitorTransferencias, ITransferenciaBanco } from "../models/transferencias.interface";

const TONO: Record<ITransferenciaBanco["estado"], Tono> = { Borrador: "neutro", Generado: "info", Enviado: "advertencia", Aplicado: "exito" };

/** Monitor de transferencias bancarias del pago de nómina y cruce contra el volante. */
export function TransferenciasManager({ inicial }: { inicial: IMonitorTransferencias }) {
  const [bancos, setBancos] = React.useState(inicial.bancos);

  const generar = async (b: ITransferenciaBanco) => {
    const r = await ejecutarAccion(() => generarTransferenciaServerAction(b.banco), `Archivo de ${b.banco} generado.`);
    if (r) setBancos((bs) => bs.map((x) => (x.banco === r.banco ? r : x)));
  };

  const columnas: Columna<ITransferenciaBanco>[] = [
    { id: "b", titulo: "Banco", valor: (b) => b.banco, celda: (b) => <span className='font-medium text-foreground'>{b.banco}</span> },
    { id: "c", titulo: "Cantidad", valor: (b) => b.cantidad, alinear: "der" },
    { id: "v", titulo: "Valor", valor: (b) => b.valor, celda: (b) => cop(b.valor), alinear: "der" },
    { id: "e", titulo: "Estado del archivo", valor: (b) => b.estado, celda: (b) => <Pill tono={TONO[b.estado]}>{b.estado}</Pill> },
    { id: "a", titulo: "Archivo", valor: (b) => b.archivo ?? "", celda: (b) => (b.archivo ? <span className='font-mono text-xs'>{b.archivo}</span> : "—") },
    {
      id: "x",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (b) => (
        <span className='inline-flex gap-1'>
          <Boton tamano='sm' icono={HiOutlineDocumentPlus} disabled={b.estado === "Aplicado"} onClick={() => generar(b)}>
            {b.archivo ? "Regenerar" : "Generar"}
          </Boton>
          <Boton tamano='sm' icono={HiOutlineArrowDownTray} disabled={!b.archivo} onClick={() => descargar(b)}>
            Descargar
          </Boton>
        </span>
      ),
    },
  ];
  const colDisc: Columna<IDiscrepancia>[] = [
    { id: "n", titulo: "Funcionario", valor: (d) => `${d.nombre} ${d.cedula}` },
    { id: "c", titulo: "Campo", valor: (d) => d.campo },
    { id: "v", titulo: "Volante", valor: (d) => d.volante },
    { id: "t", titulo: "Transferencia", valor: (d) => d.transferencia, celda: (d) => <span className='font-medium text-destructive'>{d.transferencia}</span> },
  ];

  return (
    <Pagina eyebrow='Archivos planos' titulo='Transferencias bancarias' descripcion={`Pago de nómina del periodo ${inicial.periodo}.`} demo>
      <div className='grid gap-4 lg:grid-cols-[20rem_1fr]'>
        <Tarjeta titulo='Revisión vs volante de nómina'>
          <div className='flex flex-col gap-3'>
            <p className='text-3xl font-semibold tabular-nums text-foreground'>{pct(inicial.coincidencia, 1)}</p>
            <Progreso valor={inicial.coincidencia} tono='exito' etiqueta='Coincidencia' />
            <p className='text-sm text-muted-foreground'>de los pagos coinciden con el volante de nómina.</p>
          </div>
        </Tarjeta>
        <Tarjeta titulo='Discrepancias' descripcion='Corrija la cuenta o el banco en la hoja de vida antes de generar el archivo.'>
          {inicial.discrepancias.length ? <Tabla columnas={colDisc} filas={inicial.discrepancias} clave={(d) => `${d.cedula}-${d.campo}`} densa /> : <Aviso tono='exito'>Sin discrepancias.</Aviso>}
        </Tarjeta>
      </div>
      <div className='grid gap-3 sm:grid-cols-3'>
        <Kpi etiqueta='Pagos' valor={bancos.reduce((s, b) => s + b.cantidad, 0)} />
        <Kpi etiqueta='Valor a transferir' valor={cop(bancos.reduce((s, b) => s + b.valor, 0))} tono='info' />
        <Kpi etiqueta='Archivos pendientes' valor={bancos.filter((b) => b.estado === "Borrador").length} tono='advertencia' />
      </div>
      <Tarjeta titulo='Monitor de transferencias'>
        <Tabla
          columnas={columnas}
          filas={bancos}
          clave={(b) => b.banco}
          pie={
            <tr>
              <CeldaPie>Total</CeldaPie>
              <CeldaPie alinear='der'>{bancos.reduce((s, b) => s + b.cantidad, 0)}</CeldaPie>
              <CeldaPie alinear='der'>{cop(bancos.reduce((s, b) => s + b.valor, 0))}</CeldaPie>
              <CeldaPie colSpan={3} />
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}

function descargar(b: ITransferenciaBanco) {
  const url = URL.createObjectURL(new Blob([`${b.banco};${b.cantidad};${b.valor}\n`], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = b.archivo ?? "transferencia.txt";
  a.click();
  URL.revokeObjectURL(url);
}
