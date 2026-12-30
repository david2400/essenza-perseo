"use client";

import * as React from "react";
import { HiOutlineClock, HiOutlineDocumentText, HiOutlineArrowPath } from "react-icons/hi2";
import { useRouter } from "@/shared/i18n/routing";
import { GrillaKpi, Kpi, Pagina, Persona, Pill, Selector, Tabla, Tarjeta, cop, fecha, hoyColombia, type Columna } from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import { ESTADO_CONTRATO, type IContrato } from "../models/contrato.interface";

const tono = { A: "exito", X: "advertencia", R: "peligro", I: "neutro" } as const;

/** Contratos de todos los empleados con vencimientos y otro sí. */
export function ContratosManager({ demo = true, initialData, catalogos }: { demo?: boolean; initialData: IContrato[]; catalogos: ICatalogos }) {
  const CONTRATOS = initialData;
  const router = useRouter();
  const [hoy] = React.useState(hoyColombia);
  const diasHasta = (iso: string) => Math.round((Date.parse(iso) - Date.parse(hoy)) / 86_400_000);
  const [estado, setEstado] = React.useState("A");
  const [tipo, setTipo] = React.useState("");
  const [vence, setVence] = React.useState("");
  const filas = CONTRATOS.filter(
    (c) =>
      (!estado || c.estado === estado) &&
      (!tipo || c.tipo === tipo) &&
      (!vence || (c.fechaFin && c.estado === "A" && diasHasta(c.fechaFin) <= Number(vence) && diasHasta(c.fechaFin) >= 0)),
  );
  const vigentes = CONTRATOS.filter((c) => c.estado === "A");
  const por = (d: number) => vigentes.filter((c) => c.fechaFin && diasHasta(c.fechaFin) <= d && diasHasta(c.fechaFin) >= 0).length;

  const columnas: Columna<IContrato>[] = [
    { id: "emp", titulo: "Empleado", valor: (c) => `${c.empleado} ${c.cedula}`, celda: (c) => <Persona nombre={c.empleado} detalle={`CC ${Number(c.cedula).toLocaleString("es-CO")}`} />, fija: true },
    { id: "nro", titulo: "Nro. / otro sí", valor: (c) => c.nro, celda: (c) => `${c.nro} / ${c.otroSi}` },
    { id: "tipo", titulo: "Tipo", valor: (c) => c.tipo },
    { id: "cargo", titulo: "Cargo", valor: (c) => c.cargo },
    { id: "ini", titulo: "Inicio", valor: (c) => c.fechaInicio, celda: (c) => fecha(c.fechaInicio) },
    {
      id: "fin",
      titulo: "Fin",
      valor: (c) => c.fechaFin ?? "9999",
      celda: (c) =>
        c.fechaFin ? (
          <span className='inline-flex items-center gap-2'>
            {fecha(c.fechaFin)}
            {c.estado === "A" && diasHasta(c.fechaFin) <= 60 && diasHasta(c.fechaFin) >= 0 ? <Pill tono='advertencia'>{diasHasta(c.fechaFin)} días</Pill> : null}
          </span>
        ) : (
          <span className='text-muted-foreground'>Indefinido</span>
        ),
    },
    { id: "sal", titulo: "Salario", valor: (c) => c.salario, celda: (c) => cop(c.salario), alinear: "der" },
    { id: "est", titulo: "Estado", valor: (c) => c.estado, celda: (c) => <Pill tono={tono[c.estado]}>{ESTADO_CONTRATO[c.estado]}</Pill> },
  ];

  return (
    <Pagina eyebrow='Gestión humana' titulo='Contratos' descripcion='Contratos de todos los empleados con su historial de otro sí, vencimientos y retiros.' demo={demo}>
      <GrillaKpi>
        <Kpi etiqueta='Contratos vigentes' valor={vigentes.length} icono={HiOutlineDocumentText} />
        <Kpi etiqueta='Vencen en 30 días' valor={por(30)} icono={HiOutlineClock} tono='peligro' />
        <Kpi etiqueta='Vencen en 60 días' valor={por(60)} icono={HiOutlineClock} tono='advertencia' />
        <Kpi etiqueta='Otro sí este año' valor={CONTRATOS.filter((c) => c.otroSi > 0 && c.fechaInicio.startsWith(hoy.slice(0, 4))).length} icono={HiOutlineArrowPath} tono='info' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(c) => c.id}
          buscar='Buscar por empleado, cédula o cargo'
          exportar='contratos'
          alSeleccionar={(c) => router.push(`/empleados/${c.empleadoId}?tab=contratos`)}
          barra={
            <>
              <Selector aria-label='Estado' className='w-48' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={Object.entries(ESTADO_CONTRATO).map(([valor, texto]) => ({ valor, texto }))} vacio='Todos los estados' />
              <Selector aria-label='Tipo de contrato' className='w-48' value={tipo} onChange={(e) => setTipo(e.target.value)} opciones={catalogos.tiposContrato} vacio='Todos los tipos' />
              <Selector aria-label='Vencimiento' className='w-44' value={vence} onChange={(e) => setVence(e.target.value)} opciones={[{ valor: "30", texto: "Vencen en 30 días" }, { valor: "60", texto: "Vencen en 60 días" }, { valor: "90", texto: "Vencen en 90 días" }]} vacio='Cualquier vencimiento' />
            </>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
