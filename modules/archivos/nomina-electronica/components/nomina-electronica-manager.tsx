"use client";

import * as React from "react";
import { HiOutlinePaperAirplane } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Boton, Confirmar, GrillaKpi, Kpi, MESES, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, type Columna, type Tono } from "@/components/perseo";
import { transmitirNelServerAction } from "@/app/[locale]/(protected)/archivos/nomina-electronica/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDocumentoNel } from "../models/nomina-electronica.interface";

const TONO: Record<IDocumentoNel["estado"], Tono> = { Aceptado: "exito", Rechazado: "peligro", "Con inconsistencias": "advertencia", Pendiente: "neutro" };
const Dif = ({ a, b }: { a: number; b: number }) => <span className={cn("tabular-nums", a !== b && "font-semibold text-destructive")}>{cop(a)}</span>;

/** Monitor de nómina electrónica (DIAN): documentos, cruces contra la nómina e inconsistencias. */
export function NominaElectronicaManager({ initialData }: { initialData: IDocumentoNel[] }) {
  const [docs, setDocs] = React.useState(initialData);
  const [mes, setMes] = React.useState("11");
  const [confirmar, setConfirmar] = React.useState(false);
  const cuenta = (e: IDocumentoNel["estado"]) => docs.filter((d) => d.estado === e).length;

  const base: Columna<IDocumentoNel>[] = [
    { id: "c", titulo: "Cédula", valor: (d) => d.cedula },
    { id: "n", titulo: "Nombre", valor: (d) => d.nombre, fija: true },
  ];
  const estado: Columna<IDocumentoNel> = { id: "e", titulo: "Estado", valor: (d) => d.estado, celda: (d) => <Pill tono={TONO[d.estado]}>{d.estado}</Pill> };
  const encabezado: Columna<IDocumentoNel>[] = [...base, { id: "cune", titulo: "CUNE", valor: (d) => d.cune ?? "", celda: (d) => <span className='font-mono text-xs text-muted-foreground'>{d.cune ?? "—"}</span> }, estado, { id: "m", titulo: "Mensaje", valor: (d) => d.mensaje }];
  const devengados: Columna<IDocumentoNel>[] = [
    ...base,
    { id: "dn", titulo: "Devengados NEL", valor: (d) => d.devengadosNel, celda: (d) => <Dif a={d.devengadosNel} b={d.devengadosNomina} />, alinear: "der" },
    { id: "dm", titulo: "Devengados nómina", valor: (d) => d.devengadosNomina, celda: (d) => cop(d.devengadosNomina), alinear: "der" },
    estado,
  ];
  const deducidos: Columna<IDocumentoNel>[] = [
    ...base,
    { id: "xn", titulo: "Deducidos NEL", valor: (d) => d.deducidosNel, celda: (d) => <Dif a={d.deducidosNel} b={d.deducidosNomina} />, alinear: "der" },
    { id: "xm", titulo: "Deducidos nómina", valor: (d) => d.deducidosNomina, celda: (d) => cop(d.deducidosNomina), alinear: "der" },
    estado,
  ];
  const inconsistencias = docs.filter((d) => d.estado === "Rechazado" || d.estado === "Con inconsistencias");

  return (
    <Pagina
      eyebrow='Archivos planos'
      titulo='Nómina electrónica'
      descripcion='Documento soporte de pago de nómina electrónica transmitido a la DIAN.'
      demo
      acciones={
        <>
          <Selector aria-label='Mes' className='w-40' value={mes} onChange={(e) => setMes(e.target.value)} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: `${m} 2026` }))} />
          <Boton variante='primario' icono={HiOutlinePaperAirplane} onClick={() => setConfirmar(true)}>
            Transmitir
          </Boton>
        </>
      }>
      <GrillaKpi>
        <Kpi etiqueta='Documentos' valor={docs.length} />
        <Kpi etiqueta='Aceptados' valor={cuenta("Aceptado")} tono='exito' />
        <Kpi etiqueta='Rechazados' valor={cuenta("Rechazado")} tono='peligro' />
        <Kpi etiqueta='Con inconsistencias' valor={cuenta("Con inconsistencias")} tono='advertencia' />
      </GrillaKpi>
      <Pestanas
        defecto='inconsistencias'
        items={[
          { valor: "encabezado", texto: "Encabezado" },
          { valor: "devengados", texto: "Devengados" },
          { valor: "deducidos", texto: "Deducidos" },
          { valor: "inconsistencias", texto: "Inconsistencias", conteo: inconsistencias.length },
        ]}>
        <PestanaContenido valor='encabezado'>
          <Tarjeta>
            <Tabla columnas={encabezado} filas={docs} clave={(d) => d.empleadoId} buscar='Buscar' exportar='nel-encabezado' densa />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='devengados'>
          <Tarjeta>
            <Tabla columnas={devengados} filas={docs} clave={(d) => d.empleadoId} buscar='Buscar' exportar='nel-devengados' densa />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='deducidos'>
          <Tarjeta>
            <Tabla columnas={deducidos} filas={docs} clave={(d) => d.empleadoId} buscar='Buscar' exportar='nel-deducidos' densa />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='inconsistencias'>
          <Tarjeta>
            <Tabla columnas={[...devengados.slice(0, 4), { id: "m", titulo: "Detalle", valor: (d) => d.mensaje }, estado]} filas={inconsistencias} clave={(d) => d.empleadoId} exportar='nel-inconsistencias' densa />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Transmitir a la DIAN'
        mensaje='Se transmitirán los documentos pendientes del periodo. Los documentos aceptados no se vuelven a enviar.'
        textoAccion='Transmitir'
        alConfirmar={async () => {
          const r = await ejecutarAccion(() => transmitirNelServerAction(), "Transmisión enviada.");
          if (r) setDocs(r);
        }}
      />
    </Pagina>
  );
}
