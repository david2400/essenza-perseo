"use client";

import * as React from "react";
import { Estado, Pagina, PestanaContenido, Pestanas, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import { solicitarViaticoServerAction } from "@/app/[locale]/(protected)/servicios/viaticos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import { FormViatico } from "../scenes/form-viatico";
import type { IParametroViatico, ISolicitudViatico } from "../models/viaticos.interface";

export const JEFES_VIATICOS = ["Ana María Restrepo (Dirección administrativa)", "Carlos Mario Giraldo (Subdirección de salud)", "Liliana Osorio (Talento humano)"];

export const columnasViatico = (extra: Columna<ISolicitudViatico>[] = []): Columna<ISolicitudViatico>[] => [
  { id: "id", titulo: "N.º", valor: (s) => s.id, celda: (s) => <span className='font-mono text-xs'>{s.id}</span> },
  { id: "n", titulo: "Funcionario", valor: (s) => s.nombre, celda: (s) => <div className='min-w-0'><p className='truncate font-medium text-foreground'>{s.nombre}</p><p className='truncate text-xs text-muted-foreground'>{s.cargo}</p></div> },
  { id: "d", titulo: "Destino", valor: (s) => s.destino, celda: (s) => `${s.origen} → ${s.destino}` },
  { id: "f", titulo: "Salida / regreso", valor: (s) => s.fecSalida, celda: (s) => `${fecha(s.fecSalida)} – ${fecha(s.fecIngreso)}` },
  { id: "m", titulo: "Motivo", valor: (s) => s.motivo, celda: (s) => <span className='line-clamp-1'>{s.motivo}</span> },
  { id: "t", titulo: "Total", valor: (s) => s.total, celda: (s) => cop(s.total), alinear: "der" },
  { id: "e", titulo: "Estado", valor: (s) => s.estado, celda: (s) => <Estado valor={s.estado} /> },
  ...extra,
];

/** Solicitud de viáticos y seguimiento de las solicitudes (pendientes, confirmadas). */
export function ViaticosManager({ initialData, empleados, parametros }: { initialData: ISolicitudViatico[]; empleados: IEmpleado[]; parametros: IParametroViatico[] }) {
  const [solicitudes, setSolicitudes] = React.useState(initialData);
  const [tab, setTab] = React.useState("nueva");
  const [filtro, setFiltro] = React.useState("Pendiente");
  const filas = solicitudes.filter((s) => filtro === "todo" || s.estado === filtro);
  const contar = (e: string) => solicitudes.filter((s) => s.estado === e).length;

  return (
    <Pagina eyebrow='Viáticos' titulo='Solicitud de viáticos' descripcion='Registre el viaje y los valores a desembolsar; la solicitud pasa a autorización del jefe.' demo>
      <Pestanas
        valor={tab}
        alCambiar={setTab}
        items={[
          { valor: "nueva", texto: "Nueva solicitud" },
          { valor: "listado", texto: "Solicitudes", conteo: solicitudes.length },
        ]}>
        <PestanaContenido valor='nueva'>
          <FormViatico
            empleados={empleados}
            parametros={parametros}
            jefes={JEFES_VIATICOS}
            alEnviar={async (f) => {
              const r = await ejecutarAccion(() => solicitarViaticoServerAction(f), "Solicitud enviada a autorización.");
              if (r) setSolicitudes((xs) => [r, ...xs]);
              return !!r;
            }}
          />
        </PestanaContenido>
        <PestanaContenido valor='listado'>
          <Tarjeta>
            <Tabla
              columnas={columnasViatico()}
              filas={filas}
              clave={(s) => s.id}
              buscar='Buscar funcionario o destino'
              exportar='solicitudes-viaticos'
              barra={
                <Pestanas
                  variante='segmentos'
                  valor={filtro}
                  alCambiar={setFiltro}
                  items={[
                    { valor: "Pendiente", texto: "Pendientes", conteo: contar("Pendiente") },
                    { valor: "Confirmada", texto: "Confirmadas", conteo: contar("Confirmada") },
                    { valor: "todo", texto: "Todo" },
                  ]}>
                  <span />
                </Pestanas>
              }
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
