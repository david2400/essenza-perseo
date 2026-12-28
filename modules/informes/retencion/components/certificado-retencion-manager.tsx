"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlineCheckBadge, HiOutlineNoSymbol, HiOutlinePrinter } from "react-icons/hi2";
import {
  Boton,
  Campo,
  Confirmar,
  Entrada,
  GrillaKpi,
  Kpi,
  Pagina,
  PanelLateral,
  PestanaContenido,
  Pestanas,
  Pill,
  SeleccionMultiple,
  Tabla,
  Tarjeta,
  cop,
  fecha,
  num,
  type Columna,
} from "@/components/perseo";
import {
  aprobarCertificadoServerAction,
  certificadoAnioServerAction,
  guardarClasificacionCertificadoServerAction,
  quitarAprobacionCertificadoServerAction,
} from "@/app/[locale]/(protected)/informes/retencion/actions";
import { CASILLAS } from "@/server/domains/informes/retencion/types";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICertificadoAnio, IClasificacionCertificado, IConceptoCertificado, IFilaCertificado } from "../models/retencion.interface";

type Valor = Exclude<keyof IFilaCertificado, "empleadoId" | "cedula" | "nombre" | "inicio" | "fin" | "expedicion">;
const INGRESOS: [Valor, string][] = [
  ["salario", "Salarios"],
  ["comisiones", "Comisiones"],
  ["prestaciones", "Prestaciones sociales"],
  ["viaticos", "Viáticos"],
  ["otrosIngresos", "Otros ingresos"],
  ["cesantias", "Cesantías"],
];
const APORTES: [Valor, string][] = [
  ["salud", "Salud"],
  ["pension", "Pensión"],
  ["aporteVoluntario", "Aporte voluntario"],
  ["afc", "Aportes cuentas AFC"],
];

/**
 * Certificado de ingresos y retenciones (Retencion_controller::IngresosYRetencion del PHP): valores por
 * empleado y año según la clasificación de conceptos, VoBo del año y clasificación de las casillas.
 */
export function CertificadoRetencionManager({
  demo = true,
  inicial,
  clasificacionInicial,
  conceptos,
}: {
  demo?: boolean;
  inicial: ICertificadoAnio;
  clasificacionInicial: IClasificacionCertificado;
  conceptos: IConceptoCertificado[];
}) {
  const [anio, setAnio] = React.useState(inicial.anio);
  const [datos, setDatos] = React.useState(inicial);
  const [clasif, setClasif] = React.useState(clasificacionInicial);
  const [ocupado, setOcupado] = React.useState(false);
  const [confirmar, setConfirmar] = React.useState<"poner" | "quitar" | null>(null);
  const [detalle, setDetalle] = React.useState<IFilaCertificado | null>(null);

  const consultar = async (a = anio) => {
    setOcupado(true);
    const r = await ejecutarAccion(() => certificadoAnioServerAction(a));
    setOcupado(false);
    if (r) setDatos(r);
  };
  const vobo = async () => {
    const accion = confirmar;
    setConfirmar(null);
    setOcupado(true);
    const a = datos.anio;
    const r = await ejecutarAccion(
      () => (accion === "poner" ? aprobarCertificadoServerAction(a) : quitarAprobacionCertificadoServerAction(a)),
      accion === "poner" ? "VoBo registrado." : "VoBo retirado.",
    );
    setOcupado(false);
    if (r) setDatos(r);
  };
  const guardarClasif = async () => {
    setOcupado(true);
    const c = clasif;
    const r = await ejecutarAccion(() => guardarClasificacionCertificadoServerAction(c), "Clasificación guardada.");
    setOcupado(false);
    if (r) {
      setClasif(r);
      await consultar(datos.anio);
    }
  };

  const total = (k: Valor) => datos.filas.reduce((s, f) => s + f[k], 0);
  const columnas: Columna<IFilaCertificado>[] = [
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula, fija: true },
    { id: "n", titulo: "Nombre", valor: (f) => f.nombre },
    { id: "i", titulo: "Desde", valor: (f) => f.inicio ?? "", celda: (f) => (f.inicio ? fecha(f.inicio) : "—") },
    { id: "f", titulo: "Hasta", valor: (f) => f.fin ?? "", celda: (f) => (f.fin ? fecha(f.fin) : "—") },
    { id: "e", titulo: "Expedición", valor: (f) => f.expedicion ?? "", celda: (f) => (f.expedicion ? fecha(f.expedicion) : "—") },
    ...[...INGRESOS, ["totalIngresos", "Total ingresos"] as [Valor, string], ...APORTES, ["retencion", "Retención"] as [Valor, string]].map(
      ([k, t]): Columna<IFilaCertificado> => ({ id: k, titulo: t, valor: (f) => f[k], celda: (f) => cop(f[k]), alinear: "der" }),
    ),
  ];
  const opciones = conceptos.map((c) => ({ valor: String(c.id), texto: c.codigo ? `${c.codigo} · ${c.nombre}` : c.nombre }));
  const fila = (t: string, v: number, fuerte = false) => (
    <tr key={t} className={fuerte ? "bg-muted/40 font-semibold" : ""}>
      <td className='px-3 py-2'>{t}</td>
      <td className='px-3 py-2 text-right tabular-nums'>{cop(v)}</td>
    </tr>
  );

  return (
    <Pagina eyebrow='Informes' titulo='Certificado de ingresos y retenciones' descripcion='Ingresos, aportes y retención por empleado en el año, según la clasificación de conceptos.' demo={demo}>
      <Pestanas
        items={[
          { valor: "certificado", texto: "Certificado por año" },
          { valor: "clasificacion", texto: "Clasificación de conceptos" },
        ]}>
        <PestanaContenido valor='certificado'>
          <Tarjeta>
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Año gravable'>
                <Entrada type='number' className='w-28' min={2000} max={2100} value={anio} onChange={(e) => setAnio(Number(e.target.value))} />
              </Campo>
              <Boton icono={HiOutlineArrowPath} disabled={ocupado} onClick={() => consultar()}>
                Consultar
              </Boton>
              <div className='ms-auto flex items-center gap-3'>
                {datos.aprobado ? <Pill tono='exito'>Con VoBo</Pill> : <Pill tono='advertencia'>Sin VoBo</Pill>}
                {datos.aprobado ? (
                  <Boton variante='peligro' icono={HiOutlineNoSymbol} disabled={ocupado} onClick={() => setConfirmar("quitar")}>
                    Quitar VoBo
                  </Boton>
                ) : (
                  <Boton variante='primario' icono={HiOutlineCheckBadge} disabled={ocupado || !datos.filas.length} onClick={() => setConfirmar("poner")}>
                    Poner VoBo
                  </Boton>
                )}
              </div>
            </div>
          </Tarjeta>
          <GrillaKpi columnas={3}>
            <Kpi etiqueta={`Empleados ${datos.anio}`} valor={num(datos.filas.length)} />
            <Kpi etiqueta='Total ingresos' valor={cop(total("totalIngresos"))} />
            <Kpi etiqueta='Retención' valor={cop(total("retencion"))} tono='advertencia' />
          </GrillaKpi>
          <Tarjeta sinPadding titulo={`Certificado ${datos.anio}`} descripcion='Seleccione un empleado para ver e imprimir su certificado.'>
            <Tabla columnas={columnas} filas={datos.filas} clave={(f) => f.empleadoId} buscar='Buscar por cédula o nombre' exportar={`certificado-ingresos-${datos.anio}`} densa porPagina={25} alSeleccionar={setDetalle} vacio='No hay ingresos para el año.' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='clasificacion'>
          <Tarjeta
            titulo='Conceptos por casilla'
            descripcion='Conceptos de nómina que suman (devengado menos deducido) en cada casilla. Salarios y total ingresos son obligatorios.'
            acciones={
              <Boton variante='primario' disabled={ocupado} onClick={guardarClasif}>
                Guardar clasificación
              </Boton>
            }>
            <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
              {CASILLAS.map((c) => (
                <Campo key={c.clave} etiqueta={c.texto} requerido={c.obligatoria}>
                  <SeleccionMultiple
                    id={`casilla-${c.clave}`}
                    opciones={opciones}
                    valor={clasif[c.clave].map(String)}
                    alCambiar={(v) => setClasif((x) => ({ ...x, [c.clave]: v.map(Number) }))}
                    buscar
                  />
                </Campo>
              ))}
            </div>
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>

      <PanelLateral
        abierto={!!detalle}
        alCambiar={(v) => !v && setDetalle(null)}
        titulo={detalle ? detalle.nombre : ""}
        descripcion={detalle ? `CC ${detalle.cedula} · Año ${datos.anio}${detalle.inicio ? ` · ${fecha(detalle.inicio)} a ${detalle.fin ? fecha(detalle.fin) : "hoy"}` : ""}` : ""}
        pie={
          <Boton icono={HiOutlinePrinter} onClick={() => window.print()}>
            Imprimir
          </Boton>
        }>
        {detalle ? (
          <table className='w-full text-sm'>
            <tbody className='divide-y divide-border'>
              {INGRESOS.map(([k, t]) => fila(t, detalle[k]))}
              {fila("Total ingresos", detalle.totalIngresos, true)}
              {APORTES.map(([k, t]) => fila(t, detalle[k]))}
              {fila("Retención en la fuente", detalle.retencion, true)}
            </tbody>
          </table>
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={confirmar !== null}
        alCambiar={(v) => !v && setConfirmar(null)}
        titulo={confirmar === "poner" ? `Poner VoBo ${datos.anio}` : `Quitar VoBo ${datos.anio}`}
        mensaje={confirmar === "poner" ? "Se guarda la foto del certificado del año con los valores actuales; si ya existía se reemplaza." : "Se borra la foto guardada del certificado del año."}
        textoAccion={confirmar === "poner" ? "Poner VoBo" : "Quitar VoBo"}
        variante={confirmar === "poner" ? "primario" : "peligro"}
        alConfirmar={vobo}
      />
    </Pagina>
  );
}
