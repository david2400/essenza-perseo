"use client";

import * as React from "react";
import { HiOutlineNoSymbol } from "react-icons/hi2";
import { BotonIcono, Confirmar, GrillaKpi, Kpi, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna, type Tono } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoNovedad } from "@/server/domains/gestion-humana/empleados/lista";
import { anularNovedadServerAction } from "@/app/[locale]/(protected)/nomina/novedades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { FormNovedad } from "../scenes/form-novedad";
import { PlanoDdn } from "./plano-ddn";
import type { IConceptoNomina, INovedad } from "../models/novedad.interface";

const TONO: Record<INovedad["estado"], Tono> = { Pendiente: "advertencia", Aprobada: "primario", Rechazada: "peligro", Aplicada: "exito", Anulada: "neutro" };

/** Ingreso de novedades de nómina, consulta del periodo y cargue de planos de descuento. */
export function NovedadesManager({ demo = true, initialData, empleados, conceptos, tab }: { demo?: boolean; initialData: INovedad[]; empleados: Pick<IEmpleado, CampoNovedad>[]; conceptos: IConceptoNomina[]; tab?: string }) {
  const [filas, setFilas] = React.useState(initialData);
  const [pestana, setPestana] = React.useState(tab ?? "ingresar");
  const [tipo, setTipo] = React.useState("");
  const [estado, setEstado] = React.useState("Pendiente");
  const [anular, setAnular] = React.useState<INovedad | null>(null);

  const columnas: Columna<INovedad>[] = [
    { id: "f", titulo: "Fecha", valor: (n) => n.fechaInicial, celda: (n) => fecha(n.fechaInicial) },
    { id: "e", titulo: "Empleado", valor: (n) => `${n.nombre} ${n.cedula}`, celda: (n) => <span className='font-medium text-foreground'>{n.nombre}</span>, fija: true },
    { id: "c", titulo: "Cédula", valor: (n) => n.cedula },
    { id: "co", titulo: "Concepto", valor: (n) => n.concepto },
    { id: "t", titulo: "Tipo", valor: (n) => n.tipo, celda: (n) => <Pill tono={n.tipo === "Devengo" ? "exito" : "peligro"}>{n.tipo}</Pill> },
    { id: "ca", titulo: "Cantidad", valor: (n) => n.cantidad, alinear: "der" },
    { id: "v", titulo: "Valor", valor: (n) => n.valor, celda: (n) => cop(n.valor), alinear: "der" },
    { id: "u", titulo: "Usuario", valor: (n) => n.usuario },
    { id: "es", titulo: "Estado", valor: (n) => n.estado, celda: (n) => <Pill tono={TONO[n.estado]}>{n.estado}</Pill> },
    {
      id: "a",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (n) => <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Anular novedad' tono='peligro' disabled={n.estado !== "Pendiente"} onClick={() => setAnular(n)} />,
    },
  ];
  const visibles = filas.filter((n) => (!tipo || n.tipo === tipo) && (!estado || n.estado === estado));
  const pend = filas.filter((n) => n.estado === "Pendiente");

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Novedades de nómina' descripcion='Horas extras, incapacidades, embargos, vacaciones, libranzas y demás novedades del periodo.' demo={demo}>
      <GrillaKpi>
        <Kpi etiqueta='Novedades pendientes' valor={pend.length} tono='advertencia' />
        <Kpi etiqueta='Devengos pendientes' valor={cop(pend.filter((n) => n.tipo === "Devengo").reduce((s, n) => s + n.valor, 0))} tono='exito' />
        <Kpi etiqueta='Deducciones pendientes' valor={cop(pend.filter((n) => n.tipo === "Deducción").reduce((s, n) => s + n.valor, 0))} tono='peligro' />
        <Kpi etiqueta='Empleados con novedad' valor={new Set(pend.map((n) => n.empleadoId)).size} tono='info' />
      </GrillaKpi>
      <Pestanas
        valor={pestana}
        alCambiar={setPestana}
        items={[
          { valor: "ingresar", texto: "Ingresar novedad" },
          { valor: "periodo", texto: "Novedades del periodo", conteo: filas.length },
          { valor: "plano", texto: "Planos DDN" },
        ]}>
        <PestanaContenido valor='ingresar'>
          <FormNovedad empleados={empleados} conceptos={conceptos} alGuardar={(n) => setFilas((fs) => [n, ...fs])} />
        </PestanaContenido>
        <PestanaContenido valor='periodo'>
          <Tarjeta>
            <Tabla
              columnas={columnas}
              filas={visibles}
              clave={(n) => n.id}
              buscar='Buscar empleado o concepto'
              exportar='novedades'
              barra={
                <>
                  <Selector aria-label='Tipo' className='w-36' value={tipo} onChange={(e) => setTipo(e.target.value)} opciones={["Devengo", "Deducción"]} vacio='Todos' />
                  <Selector aria-label='Estado' className='w-36' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={["Pendiente", "Aprobada", "Rechazada", "Aplicada", "Anulada"]} vacio='Todos' />
                </>
              }
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='plano'>
          <PlanoDdn alCargar={() => setPestana("periodo")} />
        </PestanaContenido>
      </Pestanas>
      <Confirmar
        abierto={anular !== null}
        alCambiar={(v) => !v && setAnular(null)}
        titulo='Anular novedad'
        mensaje={`Se anulará la novedad ${anular?.concepto ?? ""} de ${anular?.nombre ?? ""}.`}
        textoAccion='Anular'
        variante='peligro'
        alConfirmar={async () => {
          if (!anular) return;
          const r = await ejecutarAccion(() => anularNovedadServerAction(anular.id), "Novedad anulada.");
          if (r) setFilas((fs) => fs.map((x) => (x.id === r.id ? r : x)));
        }}
      />
    </Pagina>
  );
}
