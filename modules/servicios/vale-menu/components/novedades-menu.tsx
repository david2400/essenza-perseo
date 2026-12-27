"use client";

import * as React from "react";
import { HiOutlineArrowPath, HiOutlineDocumentPlus } from "react-icons/hi2";
import { Aviso, Boton, Campo, Confirmar, Entrada, Pill, SeleccionMultiple, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import { consultarNovedadesMenuServerAction, grabarNovedadesMenuServerAction, subcentrosNovedadesMenuServerAction } from "@/app/[locale]/(protected)/servicios/vale-menu/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IConsultaNovedadesMenu, IFilaNovedadMenu, IFiltroNovedadesMenu, IResultadoNovedadesMenu } from "../models/vale-menu.interface";

const ESTADOS = [
  { valor: "A", texto: "A · Autorizado" },
  { valor: "E", texto: "E · Entregado" },
  { valor: "I", texto: "I · Anulado" },
];
const TONO: Record<string, "exito" | "info" | "peligro"> = { E: "exito", A: "info", I: "peligro" };

/**
 * Novedades de nómina por vales entregados (NovedadesMenu del PHP). Grabar crea la deducción
 * (concepto 40) por empleado, marca sus vales y genera el movimiento contable que va a Siesa.
 */
export function NovedadesMenu({ centros }: { centros: string[] }) {
  const [filtro, setFiltro] = React.useState<IFiltroNovedadesMenu>({ centros: [], subcentros: [], estados: ["E"], desde: "", hasta: "" });
  const [subcentros, setSubcentros] = React.useState<string[]>([]);
  const [datos, setDatos] = React.useState<IConsultaNovedadesMenu | null>(null);
  const [consultado, setConsultado] = React.useState<IFiltroNovedadesMenu | null>(null);
  const [fechaNovedad, setFechaNovedad] = React.useState("");
  const [confirmar, setConfirmar] = React.useState(false);
  const [resultado, setResultado] = React.useState<IResultadoNovedadesMenu | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const cambiarCentros = async (cs: string[]) => {
    setFiltro((f) => ({ ...f, centros: cs, subcentros: [] }));
    setSubcentros([]);
    if (!cs.length) return;
    const r = await ejecutarAccion(() => subcentrosNovedadesMenuServerAction(cs));
    if (r) setSubcentros([...new Set(r.map((x) => x.subcentro))].sort());
  };
  const consultar = async () => {
    setOcupado(true);
    const f = filtro;
    const r = await ejecutarAccion(() => consultarNovedadesMenuServerAction(f));
    setOcupado(false);
    if (r) {
      setDatos(r);
      setConsultado(f);
      setResultado(null);
    }
  };
  const grabar = async () => {
    if (!consultado) return;
    const f = consultado;
    setOcupado(true);
    const r = await ejecutarAccion(() => grabarNovedadesMenuServerAction(f, fechaNovedad), "Novedades grabadas.");
    setOcupado(false);
    if (r) {
      setResultado(r);
      await consultar();
      setResultado(r);
    }
  };

  const agrupado = datos?.agrupado ?? false;
  const columnas: Columna<IFilaNovedadMenu>[] = [
    ...(agrupado ? ([{ id: "q", titulo: "Cantidad", valor: (x) => x.cantidad ?? 0, alinear: "der" }] satisfies Columna<IFilaNovedadMenu>[]) : []),
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "n", titulo: "Nombre", valor: (x) => x.nombre, celda: (x) => <div className='min-w-0'><p className='truncate font-medium text-foreground'>{x.nombre}</p><p className='truncate text-xs text-muted-foreground'>{x.cargo}</p></div> },
    { id: "cc", titulo: "Centro", valor: (x) => x.centro },
    { id: "sc", titulo: "Subcentro", valor: (x) => x.subcentro },
    ...(agrupado ? [] : ([{ id: "f", titulo: "Fecha", valor: (x) => x.fecha ?? "", celda: (x) => (x.fecha ? fecha(x.fecha) : "—") }] satisfies Columna<IFilaNovedadMenu>[])),
    { id: "v", titulo: "Valor", valor: (x) => x.valor, celda: (x) => cop(x.valor), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (x) => x.estado, celda: (x) => <Pill tono={TONO[x.estado] ?? "info"}>{x.estado}</Pill> },
    { id: "k", titulo: "Causado", valor: (x) => (x.causado ? "S" : "N"), celda: (x) => (x.causado ? "Sí" : <span className='text-muted-foreground'>No</span>) },
    { id: "o", titulo: "Observación", valor: (x) => x.observacion },
  ];
  const total = datos?.filas.reduce((s, x) => s + x.valor, 0) ?? 0;
  const rangoCompleto = !!consultado?.desde && !!consultado?.hasta;
  const puedeGrabar = !!datos?.puedeGrabar && rangoCompleto && !!fechaNovedad && !ocupado;

  return (
    <div className='flex flex-col gap-4'>
      <Tarjeta titulo='Novedades de nómina por vales entregados' descripcion='Solo salen los vales sin novedad cuyo centro y subcentro tienen equivalencia en Siesa. Sin estados se ve el detalle; con estados se agrupa por empleado.'>
        <div className='flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Centros'>
            <SeleccionMultiple id='nov-centros' opciones={centros.map((c) => ({ valor: c, texto: c }))} valor={filtro.centros} alCambiar={cambiarCentros} vacio='Seleccione' buscar />
          </Campo>
          <Campo etiqueta='Subcentros'>
            <SeleccionMultiple id='nov-subcentros' opciones={subcentros.map((c) => ({ valor: c, texto: c }))} valor={filtro.subcentros} alCambiar={(v) => setFiltro((f) => ({ ...f, subcentros: v }))} vacio='Todos' buscar />
          </Campo>
          <Campo etiqueta='Estados'>
            <SeleccionMultiple id='nov-estados' opciones={ESTADOS} valor={filtro.estados} alCambiar={(v) => setFiltro((f) => ({ ...f, estados: v as IFiltroNovedadesMenu["estados"] }))} vacio='Ninguno (detalle)' />
          </Campo>
          <Campo etiqueta='Entregados desde'>
            <Entrada type='date' value={filtro.desde} onChange={(e) => setFiltro((f) => ({ ...f, desde: e.target.value }))} />
          </Campo>
          <Campo etiqueta='Hasta'>
            <Entrada type='date' value={filtro.hasta} onChange={(e) => setFiltro((f) => ({ ...f, hasta: e.target.value }))} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineArrowPath} disabled={!filtro.centros.length || ocupado} onClick={consultar}>
            {ocupado ? "Consultando…" : "Consultar"}
          </Boton>
        </div>
      </Tarjeta>

      {datos ? (
        <Tarjeta
          sinPadding
          titulo={`${num(datos.filas.length)} ${agrupado ? "grupos" : "vales"} · ${cop(total)}`}
          acciones={
            <div className='flex flex-wrap items-end gap-2'>
              <Campo etiqueta='Fecha de la novedad'>
                <Entrada type='date' value={fechaNovedad} onChange={(e) => setFechaNovedad(e.target.value)} />
              </Campo>
              <Boton variante='primario' icono={HiOutlineDocumentPlus} disabled={!puedeGrabar} onClick={() => setConfirmar(true)}>
                Grabar novedades
              </Boton>
            </div>
          }>
          {!datos.puedeGrabar && datos.filas.length ? (
            <div className='p-3'>
              <Aviso tono='info'>Para grabar, consulte solo con el estado E y con todos los vales causados.</Aviso>
            </div>
          ) : datos.puedeGrabar && !rangoCompleto ? (
            <div className='p-3'>
              <Aviso tono='info'>Para grabar se necesitan las fechas desde y hasta en la consulta.</Aviso>
            </div>
          ) : null}
          <Tabla columnas={columnas} filas={datos.filas} clave={(x) => `${x.empleadoId}-${x.subcentro}-${x.fecha ?? ""}-${x.valor}-${x.estado}-${x.observacion}-${x.causado}`} buscar='Buscar' exportar='novedades-vale-menu' densa porPagina={100} vacio='No hay vales pendientes de novedad con estos filtros.' />
        </Tarjeta>
      ) : null}

      {resultado ? (
        <Aviso tono='exito' titulo='Novedades grabadas'>
          {num(resultado.novedades.length)} novedades (concepto 40), {num(resultado.valesMarcados)} vales marcados y {num(resultado.externos)} externos. Movimiento contable {resultado.encabezadoId ?? "—"}: débito {cop(resultado.debito)}, crédito {cop(resultado.credito)}
          {resultado.sinEquivalencia ? `, ${num(resultado.sinEquivalencia)} sin equivalencia` : ""}. Siesa: {resultado.resultadoSiesa || "—"}.
        </Aviso>
      ) : null}

      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        variante='peligro'
        titulo='Grabar novedades de vale menú'
        textoAccion='Grabar'
        mensaje={`Se creará una deducción de nómina (concepto 40) por empleado con sus vales entregados y causados entre ${consultado?.desde ?? ""} y ${consultado?.hasta ?? ""}, con fecha ${fechaNovedad}. Como en el PHP, se marcan todos los vales pendientes de cada empleado, también los que están fuera del rango. Luego se genera el movimiento contable y se envía a Siesa. No se puede deshacer desde esta pantalla.`}
        alConfirmar={grabar}
      />
    </div>
  );
}
