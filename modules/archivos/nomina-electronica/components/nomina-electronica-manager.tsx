"use client";

import * as React from "react";
import { HiOutlineCog6Tooth, HiOutlineMagnifyingGlass, HiOutlinePaperAirplane, HiOutlineTrash } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Aviso, Boton, Campo, Casilla, Confirmar, Datos, GrillaKpi, Kpi, MESES, Pagina, PanelLateral, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import {
  cambiarEnvioNelServerAction,
  documentoNelServerAction,
  eliminarNelServerAction,
  enviarPendientesNelServerAction,
  generarNelServerAction,
  monitorNelServerAction,
} from "@/app/[locale]/(protected)/archivos/nomina-electronica/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IInconsistenciaNel, IMonitorNel, IRespuestaEnvioNel, IResumenDocumentoNel, TipoNotaNel } from "../models/nomina-electronica.interface";

const hoy = new Date();
const ANIOS = Array.from({ length: 5 }, (_, i) => String(hoy.getFullYear() - i));
/** Tipos de nota (tabla tipo_nota_documento de NOMINAEL): 0 documento individual; 1 y 2 notas de ajuste DIAN. */
const TIPOS_NOTA = [
  { valor: "0", texto: "Nómina individual" },
  { valor: "1", texto: "Nota de ajuste: reemplazar" },
  { valor: "2", texto: "Nota de ajuste: eliminar" },
];
const URL_DIAN = "https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=";
const Dif = ({ a, b }: { a: number; b: number }) => <span className={cn("tabular-nums", a !== b && "font-semibold text-destructive")}>{cop(a)}</span>;
const etiqueta = (k: string) => k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

type Confirmacion = "generar" | "eliminar" | "enviar" | null;

/**
 * Monitor de nómina electrónica (NominaElectronica del PHP): por año, mes y tipo de nota se generan o eliminan los
 * documentos, se revisan los envíos y respuestas de la DIAN y las inconsistencias contra la nómina.
 */
export function NominaElectronicaManager({ demo = true }: { demo?: boolean }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() === 0 ? 12 : hoy.getMonth()));
  const [tipo, setTipo] = React.useState("0");
  const [datos, setDatos] = React.useState<IMonitorNel | null>(null);
  const [confirmar, setConfirmar] = React.useState<Confirmacion>(null);
  const [errores, setErrores] = React.useState<string[]>([]);
  const [detalle, setDetalle] = React.useState<{ doc: IResumenDocumentoNel; datos: Record<string, unknown> } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const a = Number(anio);
  const m = Number(mes);
  const t = Number(tipo) as TipoNotaNel;

  const consultar = async () => {
    setOcupado(true);
    setDatos(await ejecutarAccion(() => monitorNelServerAction(a, m, t)));
    setOcupado(false);
  };

  const ejecutarConfirmacion = async () => {
    const c = confirmar;
    setConfirmar(null);
    setErrores([]);
    setOcupado(true);
    if (c === "generar") {
      const r = await ejecutarAccion(() => generarNelServerAction(a, m, t));
      if (r) {
        setErrores(r.errores);
        notificar(`Nómina electrónica ${anio}-${mes} se generó con éxito: ${num(r.generados)} documento(s)${r.stagingActivo ? `, ${num(r.enviadosStaging)} enviados a NOMINAEL` : ""}.`);
      }
    } else if (c === "eliminar") {
      const n = await ejecutarAccion(() => eliminarNelServerAction(a, m, t));
      if (n !== null) notificar(`Nómina electrónica ${anio}-${mes} se eliminó con éxito (${num(n)} documento(s)).`);
    } else if (c === "enviar") {
      const r = await ejecutarAccion(() => enviarPendientesNelServerAction(a, m, t));
      if (r) {
        setErrores(r.errores);
        notificar(`${num(r.enviadosStaging)} documento(s) pendientes escritos en NOMINAEL.`);
      }
    }
    setOcupado(false);
    await consultar();
  };

  const cambiarEnvio = async (activo: boolean) => {
    const r = await ejecutarAccion(() => cambiarEnvioNelServerAction(activo), "Registro actualizado");
    if (r !== null && datos) setDatos({ ...datos, envioActivo: r });
  };

  const abrirDocumento = async (doc: IResumenDocumentoNel) => {
    const r = await ejecutarAccion(() => documentoNelServerAction(doc.numeroNomina));
    if (r) setDetalle({ doc, datos: r });
  };

  const generados = datos?.documentos.length ?? 0;
  const enviados = datos?.respuestas.length ?? 0;
  const conError = datos?.respuestas.filter((r) => !r.cune).length ?? 0;

  const colDocs: Columna<IResumenDocumentoNel>[] = [
    { id: "nn", titulo: "Número nómina", valor: (d) => d.numeroNomina, celda: (d) => <span className='font-mono text-xs'>{d.numeroNomina}</span> },
    { id: "c", titulo: "Identificación", valor: (d) => d.cedula },
    { id: "n", titulo: "Nombre", valor: (d) => d.nombre },
    { id: "dv", titulo: "Devengados", valor: (d) => d.devengados, celda: (d) => cop(d.devengados), alinear: "der" },
    { id: "dd", titulo: "Deducidos", valor: (d) => d.deducidos, celda: (d) => cop(d.deducidos), alinear: "der" },
    { id: "ct", titulo: "Comprobante", valor: (d) => d.comprobante, celda: (d) => cop(d.comprobante), alinear: "der" },
    { id: "st", titulo: "NOMINAEL", valor: (d) => (d.enStaging ? "Sí" : "No"), celda: (d) => <Pill tono={d.enStaging ? "exito" : "neutro"}>{d.enStaging ? "Escrito" : "Pendiente"}</Pill> },
  ];
  const colResp: Columna<IRespuestaEnvioNel>[] = [
    { id: "nn", titulo: "Número nómina", valor: (r) => r.numeroNomina, celda: (r) => <span className='font-mono text-xs'>{r.numeroNomina}</span> },
    { id: "co", titulo: "Código", valor: (r) => r.codigo ?? "", celda: (r) => <Pill tono={r.cune ? "exito" : "peligro"}>{r.codigo ?? "—"}</Pill> },
    { id: "m", titulo: "Mensaje", valor: (r) => r.mensaje },
    {
      id: "cu",
      titulo: "CUNE",
      valor: (r) => r.cune,
      celda: (r) =>
        r.cune ? (
          <a href={`${URL_DIAN}${r.cune}`} target='_blank' rel='noreferrer' className='font-mono text-xs text-primary underline'>
            {r.cune.slice(0, 18)}…
          </a>
        ) : (
          "—"
        ),
    },
    { id: "f", titulo: "Fecha", valor: (r) => r.fecha },
  ];
  const colInc: Columna<IInconsistenciaNel>[] = [
    { id: "nn", titulo: "Número nómina", valor: (d) => d.numeroNomina },
    { id: "dn", titulo: "Devengados NE", valor: (d) => d.devengadosNel, celda: (d) => <Dif a={d.devengadosNel} b={d.devengadosNomina} />, alinear: "der" },
    { id: "dm", titulo: "Devengados nómina", valor: (d) => d.devengadosNomina, celda: (d) => cop(d.devengadosNomina), alinear: "der" },
    { id: "en", titulo: "Deducidos NE", valor: (d) => d.deducidosNel, celda: (d) => <Dif a={d.deducidosNel} b={d.deducidosNomina} />, alinear: "der" },
    { id: "em", titulo: "Deducidos nómina", valor: (d) => d.deducidosNomina, celda: (d) => cop(d.deducidosNomina), alinear: "der" },
  ];

  return (
    <Pagina eyebrow='Archivos planos' titulo='Nómina electrónica' descripcion='Generación, envío a la DIAN e inconsistencias contra la nómina.' demo={demo}>
      <Tarjeta sinPadding>
        <div className='grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[8rem_10rem_15rem_auto_1fr] lg:items-end'>
          <Campo etiqueta='Año' htmlFor='ne-anio'>
            <Selector id='ne-anio' value={anio} onChange={(e) => (setAnio(e.target.value), setDatos(null))} opciones={ANIOS} />
          </Campo>
          <Campo etiqueta='Mes' htmlFor='ne-mes'>
            <Selector id='ne-mes' value={mes} onChange={(e) => (setMes(e.target.value), setDatos(null))} opciones={MESES.map((x, i) => ({ valor: String(i + 1), texto: x }))} />
          </Campo>
          <Campo etiqueta='Tipo de nota' htmlFor='ne-tipo'>
            <Selector id='ne-tipo' value={tipo} onChange={(e) => (setTipo(e.target.value), setDatos(null))} opciones={TIPOS_NOTA} />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={consultar} disabled={ocupado}>
            Consultar
          </Boton>
          <div className='flex flex-wrap justify-end gap-2'>
            <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => setConfirmar("generar")} disabled={ocupado}>
              Generar
            </Boton>
            <Boton variante='secundario' icono={HiOutlinePaperAirplane} onClick={() => setConfirmar("enviar")} disabled={ocupado}>
              Enviar pendientes
            </Boton>
            <Boton variante='peligro' icono={HiOutlineTrash} onClick={() => setConfirmar("eliminar")} disabled={ocupado}>
              Eliminar
            </Boton>
          </div>
        </div>
        {datos ? (
          <div className='border-t px-4 py-3'>
            <Casilla etiqueta='Activar envío de nómina electrónica (tarea programada)' checked={datos.envioActivo} onChange={(e) => void cambiarEnvio(e.target.checked)} />
          </div>
        ) : null}
      </Tarjeta>

      {errores.length ? (
        <Aviso tono='advertencia' titulo='Documentos con errores' className='mt-4'>
          <ul className='list-disc pl-5'>
            {errores.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Aviso>
      ) : null}

      {datos || ocupado ? null : (
        <Indicacion titulo='Consulte un periodo' className='mt-4'>
          Elija el año, el mes y el tipo de nota y pulse Consultar para ver los documentos y su envío a la DIAN.
        </Indicacion>
      )}
      {datos ? (
        <>
          <div className='mt-4'>
            <GrillaKpi columnas={4}>
              <Kpi etiqueta='Generadas' valor={num(generados)} />
              <Kpi etiqueta='Enviadas' valor={num(enviados)} tono='exito' />
              <Kpi etiqueta='No enviadas' valor={num(Math.max(generados - enviados, 0))} tono='advertencia' />
              <Kpi etiqueta='Con error' valor={num(conError)} tono={conError ? "peligro" : "neutro"} />
            </GrillaKpi>
          </div>
          <div className='mt-4'>
            <Pestanas
              defecto='documentos'
              items={[
                { valor: "documentos", texto: "Documentos", conteo: generados },
                { valor: "respuestas", texto: "Respuesta envío", conteo: enviados },
                { valor: "inconsistencias", texto: "Inconsistencias", conteo: datos.inconsistencias.length },
                { valor: "tablas", texto: "Tablas" },
              ]}>
              <PestanaContenido valor='documentos'>
                <Tarjeta sinPadding descripcion='Pulse un documento para ver su detallado.'>
                  <Tabla densa columnas={colDocs} filas={datos.documentos} clave={(d) => d.numeroNomina} buscar exportar='nomina-electronica' porPagina={25} alSeleccionar={(d) => void abrirDocumento(d)} vacio='No hay nómina electrónica generada en el periodo.' />
                </Tarjeta>
              </PestanaContenido>
              <PestanaContenido valor='respuestas'>
                <Tarjeta sinPadding>
                  <Tabla densa columnas={colResp} filas={datos.respuestas} clave={(r) => `${r.numeroNomina}-${r.fecha}`} buscar exportar='respuestas-dian' porPagina={25} vacio='Sin respuestas de envío.' />
                </Tarjeta>
              </PestanaContenido>
              <PestanaContenido valor='inconsistencias'>
                <Tarjeta sinPadding descripcion='Empleados cuyos totales en nómina electrónica no cuadran con la nómina del mes.'>
                  <Tabla densa columnas={colInc} filas={datos.inconsistencias} clave={(d) => d.numeroNomina} buscar exportar='inconsistencias-ne' vacio='Sin inconsistencias.' />
                </Tarjeta>
              </PestanaContenido>
              <PestanaContenido valor='tablas'>
                <Tarjeta titulo='Registros por tabla'>
                  {Object.keys(datos.tablas).length ? <Datos columnas={4} items={Object.entries(datos.tablas).map(([k, v]) => ({ etiqueta: k, valor: num(v) }))} /> : <p className='text-sm text-muted-foreground'>Sin registros.</p>}
                </Tarjeta>
              </PestanaContenido>
            </Pestanas>
          </div>
        </>
      ) : null}

      <PanelLateral abierto={detalle !== null} alCambiar={(v) => !v && setDetalle(null)} titulo={detalle?.doc.nombre ?? ""} descripcion={detalle ? `${detalle.doc.numeroNomina} · CC ${detalle.doc.cedula}` : ""} ancho='xl'>
        {detalle ? <DetalleObjeto datos={detalle.datos} /> : null}
      </PanelLateral>

      <Confirmar abierto={confirmar === "generar"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Generar nómina electrónica' mensaje={`Se genera la nómina electrónica de ${MESES[m - 1]} ${anio} (${TIPOS_NOTA[t]!.texto}).`} textoAccion='Generar' alConfirmar={ejecutarConfirmacion} />
      <Confirmar abierto={confirmar === "enviar"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Enviar pendientes' mensaje='Se escriben en NOMINAEL los documentos del mes que aún no se enviaron.' textoAccion='Enviar' alConfirmar={ejecutarConfirmacion} />
      <Confirmar abierto={confirmar === "eliminar"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Eliminar nómina electrónica' mensaje={`Se elimina la nómina electrónica de ${MESES[m - 1]} ${anio}. No se puede si ya tiene respuestas de envío.`} textoAccion='Eliminar' variante='peligro' alConfirmar={ejecutarConfirmacion} />
    </Pagina>
  );
}

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const valorPlano = (v: unknown) => (v === null || v === undefined || v === "" ? "—" : typeof v === "number" ? (Number.isInteger(v) && Math.abs(v) >= 1000 ? cop(v) : String(v)) : String(v));

/** Aplana un objeto anidado en pares etiqueta/valor (los subobjetos se prefijan con su nombre). */
function aplanar(o: Record<string, unknown>, prefijo = ""): { etiqueta: string; valor: string }[] {
  return Object.entries(o).flatMap(([k, v]) => {
    const nombre = prefijo ? `${prefijo} · ${etiqueta(k)}` : etiqueta(k);
    if (esObjeto(v)) return aplanar(v, nombre);
    if (Array.isArray(v)) return v.length === 0 ? [] : v.every((x) => !esObjeto(x)) ? [{ etiqueta: nombre, valor: v.map(valorPlano).join(", ") }] : v.flatMap((x, i) => aplanar(x as Record<string, unknown>, `${nombre} ${i + 1}`));
    return [{ etiqueta: nombre, valor: valorPlano(v) }];
  });
}

/** Detallado del documento de nómina electrónica por secciones (general, trabajador, pago, devengados…). */
function DetalleObjeto({ datos }: { datos: Record<string, unknown> }) {
  const simples = Object.fromEntries(Object.entries(datos).filter(([, v]) => !esObjeto(v) && !Array.isArray(v)));
  const secciones = Object.entries(datos).filter(([, v]) => esObjeto(v) || (Array.isArray(v) && v.length));
  return (
    <div className='space-y-4'>
      <Tarjeta titulo='Documento'>
        <Datos columnas={2} items={aplanar(simples)} />
      </Tarjeta>
      {secciones.map(([k, v]) => (
        <Tarjeta key={k} titulo={etiqueta(k)}>
          <Datos columnas={2} items={Array.isArray(v) ? [{ etiqueta: etiqueta(k), valor: v.map(valorPlano).join(", ") }] : aplanar(v as Record<string, unknown>)} />
        </Tarjeta>
      ))}
    </div>
  );
}
