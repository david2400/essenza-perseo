"use client";

import * as React from "react";
import { HiOutlineCheckBadge, HiOutlinePrinter } from "react-icons/hi2";
import { Boton, CeldaPie, GrillaKpi, Kpi, Pagina, Pill, Tabla, Tarjeta, fecha, notificar, type Columna } from "@/components/perseo";
import { darVoBoServerAction } from "@/app/[locale]/(protected)/programacion/visto-bueno/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ITotalVoBo } from "../models/programacion.interface";

const HORAS = [
  ["hed", "HED"],
  ["hen", "HEN"],
  ["fe", "FE"],
  ["hfn", "HFN"],
  ["hn", "HN"],
  ["hefd", "HEFD"],
  ["hefn", "HEFN"],
] as const;

/** Verificación del totalizado de horas programadas y visto bueno final. */
export function VistoBuenoManager({ initialData }: { initialData: ITotalVoBo[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [marcados, setMarcados] = React.useState<number[]>([]);
  const pendientes = filas.filter((f) => !f.vobo);
  const alternar = (id: number) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  const darVoBo = async () => {
    const r = await ejecutarAccion(() => darVoBoServerAction(marcados), `Visto bueno registrado para ${marcados.length} empleados.`);
    if (r) {
      setFilas(r);
      setMarcados([]);
    }
  };

  const columnas: Columna<ITotalVoBo>[] = [
    {
      id: "sel",
      titulo: <span className='sr-only'>Seleccionar</span>,
      ordenable: false,
      celda: (f) => (f.vobo ? null : <input type='checkbox' aria-label={`Seleccionar ${f.nombre}`} className='h-4 w-4 accent-[hsl(var(--primary))]' checked={marcados.includes(f.empleadoId)} onChange={() => alternar(f.empleadoId)} />),
      ancho: "2.5rem",
    },
    { id: "c", titulo: "Código", valor: (f) => f.codigo },
    { id: "ce", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "n", titulo: "Nombre", valor: (f) => f.nombre, fija: true },
    ...HORAS.map(([k, t]): Columna<ITotalVoBo> => ({ id: k, titulo: t, valor: (f) => f[k], alinear: "der" })),
    { id: "t", titulo: "Total horas", valor: (f) => f.total, celda: (f) => <span className='font-semibold'>{f.total}</span>, alinear: "der" },
    { id: "v", titulo: "VoBo final", valor: (f) => (f.vobo ? "Sí" : "No"), celda: (f) => <Pill tono={f.vobo ? "exito" : "advertencia"}>{f.vobo ? "Con VoBo" : "Pendiente"}</Pill> },
    { id: "fv", titulo: "Fecha VoBo", valor: (f) => f.fechaVoBo ?? "", celda: (f) => fecha(f.fechaVoBo) },
  ];

  return (
    <Pagina
      eyebrow='Programación de turnos'
      titulo='Verificación y aprobación de la programación'
      descripcion='Totalizado de horas por empleado. El visto bueno final habilita el paso de las horas a la nómina.'
      demo
      acciones={
        <>
          <Boton icono={HiOutlinePrinter} onClick={() => notificar("La impresión se generará cuando perseo_java exponga el reporte.")}>
            Imprimir
          </Boton>
          <Boton variante='primario' icono={HiOutlineCheckBadge} disabled={!marcados.length} onClick={darVoBo}>
            Dar VoBo final {marcados.length ? `(${marcados.length})` : ""}
          </Boton>
        </>
      }>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Programados' valor={filas.length} />
        <Kpi etiqueta='Con VoBo' valor={filas.length - pendientes.length} tono='exito' />
        <Kpi etiqueta='Pendientes' valor={pendientes.length} tono='advertencia' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(f) => f.empleadoId}
          buscar='Buscar empleado'
          exportar='totalizado-programacion'
          densa
          barra={
            <Boton tamano='sm' disabled={!pendientes.length} onClick={() => setMarcados(pendientes.map((p) => p.empleadoId))}>
              Seleccionar pendientes
            </Boton>
          }
          pie={
            <tr>
              <CeldaPie colSpan={4}>Totales</CeldaPie>
              {HORAS.map(([k]) => (
                <CeldaPie key={k} alinear='der'>
                  {filas.reduce((s, f) => s + f[k], 0)}
                </CeldaPie>
              ))}
              <CeldaPie alinear='der'>{filas.reduce((s, f) => s + f.total, 0)}</CeldaPie>
              <CeldaPie colSpan={2} />
            </tr>
          }
        />
      </Tarjeta>
    </Pagina>
  );
}
