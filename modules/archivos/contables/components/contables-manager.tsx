"use client";

import * as React from "react";
import { HiOutlineArrowUpTray, HiOutlineCog6Tooth, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Aviso, Boton, Campo, CeldaPie, Confirmar, GrillaKpi, Kpi, MESES, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, TablasReporte, Tarjeta, cop, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import { consultarContableServerAction, generarContableServerAction, monitorContableServerAction, pasarASiesaServerAction } from "@/app/[locale]/(protected)/archivos/contables/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEncabezadoContable, ILineaContable, IMigracionSiesa, IResultadoContable, ITablaReporte } from "../models/contables.interface";

const hoy = new Date();
const ANIOS = Array.from({ length: 5 }, (_, i) => String(hoy.getFullYear() - i));
const FUENTES = [
  { valor: "", texto: "Todas las fuentes" },
  { valor: "RESUNOMINA", texto: "Resunómina" },
  { valor: "CAUSACION", texto: "Causación" },
  { valor: "CAUSACIONSYSPARA", texto: "Causación Ssypara" },
];
const suma = (xs: ILineaContable[], nat: string) => xs.filter((l) => l.naturaleza === nat).reduce((s, l) => s + l.valor, 0);

/**
 * Archivos planos de contabilidad (ArchivosPlanosContabilidad del PHP): por año, mes y unidad de pago se consulta el
 * monitor de causaciones o se genera la estructura contable; se revisan las fuentes y se pasa a Siesa.
 */
export function ContablesManager({ demo = true, unidades }: { demo?: boolean; unidades: { valor: string; texto: string }[] }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [unidad, setUnidad] = React.useState("");
  const [resultado, setResultado] = React.useState<IResultadoContable | null>(null);
  const [monitor, setMonitor] = React.useState<ITablaReporte[] | null>(null);
  const [fuente, setFuente] = React.useState("");
  const [migrados, setMigrados] = React.useState<IMigracionSiesa[] | null>(null);
  const [confirmar, setConfirmar] = React.useState<"generar" | "siesa" | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const a = Number(anio);
  const m = Number(mes);
  const u = Number(unidad);

  const validar = () => {
    if (!unidad) {
      notificar("Seleccione año, mes y unidad de pago", "error");
      return false;
    }
    return true;
  };
  const limpiar = () => {
    setResultado(null);
    setMonitor(null);
    setMigrados(null);
  };

  const consultar = async () => {
    if (!validar()) return;
    setOcupado(true);
    limpiar();
    const [r, mo] = await Promise.all([ejecutarAccion(() => consultarContableServerAction(a, m, u)), ejecutarAccion(() => monitorContableServerAction(a, m, u))]);
    setResultado(r);
    setMonitor(mo);
    setOcupado(false);
  };

  const ejecutarConfirmacion = async () => {
    const c = confirmar;
    setConfirmar(null);
    setOcupado(true);
    if (c === "generar") {
      limpiar();
      const r = await ejecutarAccion(() => generarContableServerAction(a, m, u), "Estructura contable generada.");
      setResultado(r);
      if (r) setMonitor(await ejecutarAccion(() => monitorContableServerAction(a, m, u)));
    } else if (c === "siesa") {
      const r = await ejecutarAccion(() => pasarASiesaServerAction(u));
      if (r) {
        setMigrados(r);
        notificar(`Paso a tablas Siesa exitoso: ${num(r.filter((x) => !x.omitido).length)} documento(s) enviados.`);
      }
    }
    setOcupado(false);
  };

  const lineas = resultado?.lineas.filter((l) => !fuente || l.fuente === fuente) ?? [];
  const agrupado = resultado?.agrupado.filter((l) => !fuente || l.fuente === fuente) ?? [];

  const colEnc: Columna<IEncabezadoContable>[] = [
    { id: "f", titulo: "Fuente", valor: (h) => h.fuente },
    { id: "d", titulo: "Documento", valor: (h) => `${h.codigoDocumento}-${h.numeroDocumento}` },
    { id: "fe", titulo: "Fecha", valor: (h) => h.fechaDocumento },
    { id: "c", titulo: "Centro", valor: (h) => h.centro },
    { id: "t", titulo: "Tercero", valor: (h) => h.tercero },
    { id: "de", titulo: "Descripción", valor: (h) => h.descripcion },
    { id: "s", titulo: "Siesa", valor: (h) => h.documentoSiesa ?? "", celda: (h) => (h.documentoSiesa ? <Pill tono='exito'>Doc. {h.documentoSiesa}</Pill> : <Pill tono='neutro'>Pendiente</Pill>) },
  ];
  const colLin = (agrup: boolean): Columna<ILineaContable>[] => [
    { id: "f", titulo: "Fuente", valor: (l) => l.fuente },
    { id: "cu", titulo: "Cuenta", valor: (l) => l.cuenta, celda: (l) => <span className='font-mono text-xs'>{l.cuenta}</span> },
    { id: "un", titulo: "U. negocio", valor: (l) => l.unidadNegocio },
    { id: "c", titulo: "Centro", valor: (l) => l.centro },
    { id: "sc", titulo: "Subcentro", valor: (l) => l.subcentro },
    ...(agrup ? [] : [{ id: "t", titulo: "Tercero", valor: (l: ILineaContable) => l.tercero }, { id: "co", titulo: "Concepto", valor: (l: ILineaContable) => l.conceptoId ?? "" }]),
    { id: "de", titulo: "Descripción", valor: (l) => l.descripcion },
    { id: "d", titulo: "Débito", valor: (l) => (l.naturaleza === "D" ? l.valor : 0), celda: (l) => (l.naturaleza === "D" ? cop(l.valor) : ""), alinear: "der" },
    { id: "cr", titulo: "Crédito", valor: (l) => (l.naturaleza === "C" ? l.valor : 0), celda: (l) => (l.naturaleza === "C" ? cop(l.valor) : ""), alinear: "der" },
  ];
  const pie = (xs: ILineaContable[], agrup: boolean) => (
    <tr>
      <CeldaPie colSpan={agrup ? 6 : 8}>Totales</CeldaPie>
      <CeldaPie alinear='der'>{cop(suma(xs, "D"))}</CeldaPie>
      <CeldaPie alinear='der'>{cop(suma(xs, "C"))}</CeldaPie>
    </tr>
  );

  return (
    <Pagina eyebrow='Archivos planos' titulo='Archivos contables' descripcion='Contabilización de la nómina por unidad de pago y paso a Siesa.' demo={demo}>
      <Tarjeta sinPadding>
        <div className='grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[8rem_10rem_1fr_auto_auto_auto] lg:items-end'>
          <Campo etiqueta='Año' htmlFor='co-anio'>
            <Selector id='co-anio' value={anio} onChange={(e) => (setAnio(e.target.value), limpiar())} opciones={ANIOS} />
          </Campo>
          <Campo etiqueta='Mes' htmlFor='co-mes'>
            <Selector id='co-mes' value={mes} onChange={(e) => (setMes(e.target.value), limpiar())} opciones={MESES.map((x, i) => ({ valor: String(i + 1), texto: x }))} />
          </Campo>
          <Campo etiqueta='Unidad de pago' htmlFor='co-uni'>
            <Selector id='co-uni' value={unidad} vacio='Seleccione' onChange={(e) => (setUnidad(e.target.value), limpiar())} opciones={unidades} />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={consultar} disabled={ocupado}>
            Consultar
          </Boton>
          <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => validar() && setConfirmar("generar")} disabled={ocupado}>
            Generar
          </Boton>
          <Boton variante='secundario' icono={HiOutlineArrowUpTray} onClick={() => validar() && setConfirmar("siesa")} disabled={ocupado}>
            Pasar a Siesa
          </Boton>
        </div>
      </Tarjeta>

      {resultado?.cerrado ? <Aviso tono='info' className='mt-4'>El periodo está cerrado: solo se puede consultar.</Aviso> : null}
      {resultado?.advertencias.length ? (
        <Aviso tono='advertencia' titulo='Conceptos faltantes' className='mt-4'>
          <ul className='list-disc pl-5'>
            {resultado.advertencias.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Aviso>
      ) : null}

      {migrados ? (
        <Tarjeta titulo='Documentos enviados a Siesa' sinPadding className='mt-4'>
          <Tabla
            densa
            columnas={[
              { id: "f", titulo: "Fuente", valor: (x) => x.fuente },
              { id: "p", titulo: "Periodo", valor: (x) => `${x.anio}-${String(x.mes).padStart(2, "0")}` },
              { id: "d", titulo: "Documento Siesa", valor: (x) => x.documentoSiesa ?? "" },
              { id: "e", titulo: "Estado", valor: (x) => (x.omitido ? "Ya estaba en Siesa" : "Enviado"), celda: (x) => <Pill tono={x.omitido ? "neutro" : "exito"}>{x.omitido ? "Ya estaba en Siesa" : "Enviado"}</Pill> },
            ] as Columna<IMigracionSiesa>[]}
            filas={migrados}
            clave={(x) => x.encabezadoId}
            vacio='No había documentos pendientes.'
          />
        </Tarjeta>
      ) : null}

      {resultado || monitor || migrados || ocupado ? null : (
        <Indicacion titulo='Consulte un periodo' className='mt-4'>
          Elija el año, el mes y la unidad de pago. Consultar muestra la contabilización existente y Generar la crea.
        </Indicacion>
      )}
      {resultado || monitor ? (
        <div className='mt-4'>
          {resultado && resultado.lineas.length ? (
            <div className='mb-4'>
              <GrillaKpi columnas={4}>
                <Kpi etiqueta='Documentos' valor={num(resultado.encabezados.length)} />
                <Kpi etiqueta='Movimientos' valor={num(resultado.lineas.length)} />
                <Kpi etiqueta='Débitos' valor={cop(suma(resultado.lineas, "D"))} />
                <Kpi etiqueta='Créditos' valor={cop(suma(resultado.lineas, "C"))} tono={suma(resultado.lineas, "D") === suma(resultado.lineas, "C") ? "exito" : "peligro"} />
              </GrillaKpi>
            </div>
          ) : null}
          <Pestanas
            defecto={resultado?.lineas.length ? "detalle" : "monitor"}
            items={[
              { valor: "monitor", texto: "Monitor de causaciones" },
              { valor: "encabezados", texto: "Documentos", conteo: resultado?.encabezados.length },
              { valor: "detalle", texto: "Detallado", conteo: resultado?.lineas.length },
              { valor: "agrupado", texto: "Agrupado Siesa", conteo: resultado?.agrupado.length },
            ]}>
            <PestanaContenido valor='monitor'>{monitor ? <TablasReporte tablas={monitor} /> : null}</PestanaContenido>
            <PestanaContenido valor='encabezados'>
              <Tarjeta sinPadding>
                <Tabla densa columnas={colEnc} filas={resultado?.encabezados ?? []} clave={(h) => h.id} vacio='Sin estructura contable para el periodo. Use Generar.' />
              </Tarjeta>
            </PestanaContenido>
            <PestanaContenido valor='detalle'>
              <Tarjeta sinPadding acciones={<Selector aria-label='Fuente' value={fuente} onChange={(e) => setFuente(e.target.value)} opciones={FUENTES} className='h-8 w-48' />}>
                <Tabla densa columnas={colLin(false)} filas={lineas} clave={(l) => `${l.id}-${l.fuente}-${l.cuenta}-${l.naturaleza}-${l.tercero}`} buscar exportar={`contabilidad-${fuente || "todas"}-${anio}-${mes}`} porPagina={50} pie={pie(lineas, false)} vacio='Sin movimientos.' />
              </Tarjeta>
            </PestanaContenido>
            <PestanaContenido valor='agrupado'>
              <Tarjeta sinPadding acciones={<Selector aria-label='Fuente' value={fuente} onChange={(e) => setFuente(e.target.value)} opciones={FUENTES} className='h-8 w-48' />}>
                <Tabla densa columnas={colLin(true)} filas={agrupado} clave={(l) => `${l.fuente}-${l.cuenta}-${l.naturaleza}-${l.centro}-${l.subcentro}-${l.descripcion}`} buscar exportar={`contabilidad-siesa-${anio}-${mes}`} porPagina={50} pie={pie(agrupado, true)} vacio='Sin movimientos.' />
              </Tarjeta>
            </PestanaContenido>
          </Pestanas>
        </div>
      ) : null}

      <Confirmar abierto={confirmar === "generar"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Generar estructura contable' mensaje={`Se genera la contabilización de ${MESES[m - 1]} ${anio} para la unidad seleccionada.`} textoAccion='Generar' alConfirmar={ejecutarConfirmacion} />
      <Confirmar abierto={confirmar === "siesa"} alCambiar={(v) => !v && setConfirmar(null)} titulo='Pasar a Siesa' mensaje='Se envían a Siesa los documentos contables pendientes (de todos los periodos) del origen nómina de la unidad.' textoAccion='Pasar a Siesa' alConfirmar={ejecutarConfirmacion} />
    </Pagina>
  );
}
