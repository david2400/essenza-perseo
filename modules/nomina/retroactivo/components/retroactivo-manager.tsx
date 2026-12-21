"use client";

import * as React from "react";
import { HiOutlineAdjustmentsHorizontal, HiOutlineArrowPath, HiOutlineCurrencyDollar, HiOutlineMagnifyingGlass, HiOutlineUserGroup } from "react-icons/hi2";
import {
  Aviso,
  Boton,
  CeldaPie,
  Campo,
  Confirmar,
  Entrada,
  GrillaKpi,
  Kpi,
  MESES,
  Pagina,
  PanelLateral,
  PestanaContenido,
  Pestanas,
  Pill,
  Selector,
  Tabla,
  Tarjeta,
  cop,
  fecha,
  notificar,
  num,
  type Columna,
} from "@/components/perseo";
import { ajustarSalarioRetroServerAction, grabarRetroactivoServerAction, simularRetroactivoServerAction } from "@/app/[locale]/(protected)/nomina/retroactivo/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { EquivalenciasRetro } from "./equivalencias-retro";
import { SeleccionMultiple } from "./seleccion-multiple";
import type {
  BaseSalarioRetro,
  CondicionRetro,
  IConceptoEmpleadoRetro,
  IConceptoRetro,
  IEmpleadoFiltroRetro,
  IEmpleadoRetro,
  IEquivalenciaRetro,
  IResultadoRetro,
  IResumenConceptoRetro,
  ISimulacionRetro,
  ISolicitudRetro,
  TipoAumentoRetro,
} from "../models/retroactivo.interface";

const CONDICIONES = [
  { valor: "<", texto: "Menor" },
  { valor: ">", texto: "Mayor" },
  { valor: "=", texto: "Igual" },
  { valor: "between", texto: "Entre" },
];
const BASES = [
  { valor: "SH", texto: "X horas" },
  { valor: "SF", texto: "Fijos" },
  { valor: "SHE", texto: "X horas (Médicos)" },
];
const TIPOS_AUMENTO = [
  { valor: "%", texto: "Porcentaje" },
  { valor: "VL", texto: "Aumento fijo" },
  { valor: "VA", texto: "Nuevo salario" },
];
const opcionesMeses = MESES.map((m, i) => ({ valor: String(i + 1), texto: m }));

interface Filtro {
  condicion: CondicionRetro;
  base1: string;
  base2: string;
  unidades: string[];
  bases: string[];
  empleados: string[];
  accion: "I" | "E";
  tipoAumento: TipoAumentoRetro;
  valorAumento: string;
  mesDesde: string;
  periodoDesde: "1" | "2";
  mesHasta: string;
  fechaCambio: string;
  cambioAnio: "N" | "S";
}

const MSG_AJUSTAR = "Con esta opción solo se hará el ajuste al salario y sera una variación del salario, no se grabará retroactivo. ¿Está seguro del cambio a realizar?";
const MSG_RETRO = "Con esta opción se hará el ajuste al salario (El cambio de salario no se vera como variación del salario) y se grabará retroactivo. ¿Está seguro del cambio a realizar?";

/**
 * Ajuste de salario y retroactivo (Retroactivo_view.php): se filtran los funcionarios por condición sobre el
 * salario, unidad, base salarial y lista de incluidos/excluidos; "Buscar" simula el ajuste por concepto pagado y
 * desde ahí se ajusta solo el salario o el salario más el retroactivo (con las equivalencias completas).
 */
export function RetroactivoManager({
  demo = true,
  conceptos,
  equivalencias: eq0,
  empleados,
  unidades,
}: {
  demo?: boolean;
  conceptos: IConceptoRetro[];
  equivalencias: IEquivalenciaRetro[];
  empleados: IEmpleadoFiltroRetro[];
  unidades: { valor: string; texto: string }[];
}) {
  const [equivalencias, setEquivalencias] = React.useState(eq0);
  const [f, setF] = React.useState<Filtro>({
    condicion: "<",
    base1: "",
    base2: "",
    unidades: [],
    bases: ["SH", "SF", "SHE"],
    empleados: [],
    accion: "I",
    tipoAumento: "%",
    valorAumento: "",
    mesDesde: "",
    periodoDesde: "1",
    mesHasta: String(new Date().getMonth() + 1),
    fechaCambio: "",
    cambioAnio: "N",
  });
  const [solicitud, setSolicitud] = React.useState<ISolicitudRetro | null>(null);
  const [sim, setSim] = React.useState<ISimulacionRetro | null>(null);
  const [resultado, setResultado] = React.useState<IResultadoRetro | null>(null);
  const [confirmar, setConfirmar] = React.useState<"ajustar" | "retro" | null>(null);
  const [detalle, setDetalle] = React.useState<IEmpleadoRetro | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const cambiar = <K extends keyof Filtro>(k: K, v: Filtro[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    setSim(null);
    setSolicitud(null);
  };

  // Funcionarios de las unidades elegidas (Retroactivo::funcionarios del PHP).
  const nombresUnidad = new Set(f.unidades.map((u) => unidades.find((x) => x.valor === u)?.texto));
  const empleadosUnidad = empleados.filter((e) => nombresUnidad.has(e.unidad));
  const nombres = new Map(empleados.map((e) => [e.id, e]));

  const buscar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!f.base1) return notificar("Debe indicar el valor base", "error");
    if (f.condicion === "between" && !f.base2) return notificar("Debe indicar el valor final del rango de salario", "error");
    if (f.unidades.length === 0) return notificar("Seleccione al menos una unidad", "error");
    if (f.bases.length === 0) return notificar("Seleccione al menos una base de salario", "error");
    if (!f.valorAumento) return notificar("Debe indicar el valor del aumento", "error");
    if (!f.mesDesde || !f.mesHasta) return notificar("Seleccione los meses desde y hasta", "error");
    if (!f.fechaCambio) return notificar("Debe indicar la fecha de aplicación del cambio de salario", "error");
    // "Todos" en el PHP equivale a no enviar lista de funcionarios.
    const todos = f.empleados.length === 0 || f.empleados.length === empleadosUnidad.length;
    const s: ISolicitudRetro = {
      unidades: f.unidades.map(Number),
      empleados: todos ? [] : f.empleados.map(Number),
      accion: f.accion,
      basesSalario: f.bases as BaseSalarioRetro[],
      condicion: f.condicion,
      base1: Number(f.base1),
      base2: f.condicion === "between" ? Number(f.base2) : null,
      tipoAumento: f.tipoAumento,
      valorAumento: Number(f.valorAumento),
      mesDesde: Number(f.mesDesde),
      mesHasta: Number(f.mesHasta),
      periodoDesde: Number(f.periodoDesde) as 1 | 2,
      fechaCambio: f.fechaCambio,
      cambioAnio: f.cambioAnio === "S",
    };
    setOcupado(true);
    setResultado(null);
    const r = await ejecutarAccion(() => simularRetroactivoServerAction(s));
    setOcupado(false);
    setSim(r);
    setSolicitud(r ? s : null);
  };

  const ejecutar = async () => {
    const tipo = confirmar;
    setConfirmar(null);
    if (!solicitud || !tipo) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => (tipo === "ajustar" ? ajustarSalarioRetroServerAction(solicitud) : grabarRetroactivoServerAction(solicitud)));
    setOcupado(false);
    if (r) {
      notificar(r.mensaje || "Valor agregado correctamente");
      setResultado(r);
      setSim(null);
      setSolicitud(null);
    }
  };

  const total = sim?.lineas.reduce((s, l) => s + l.total, 0) ?? 0;

  const colResumen: Columna<IResumenConceptoRetro>[] = [
    { id: "con", titulo: "Concepto", valor: (c) => c.nombre },
    { id: "aj", titulo: "Valor", valor: (c) => c.ajuste, celda: (c) => cop(c.ajuste), alinear: "der" },
    { id: "eq", titulo: "Equivalencia", valor: (c) => c.equivalente ?? "Sin definir", celda: (c) => (c.equivalenteId ? <Pill tono='exito'>{c.equivalente}</Pill> : <Pill tono='peligro'>Sin definir</Pill>) },
  ];
  const colEmpleados: Columna<IEmpleadoRetro>[] = [
    { id: "ced", titulo: "Cédula", valor: (l) => l.cedula },
    { id: "nom", titulo: "Funcionario", valor: (l) => l.nombre || nombres.get(l.empleadoId)?.nombre || "" },
    { id: "base", titulo: "Base", valor: (l) => BASES.find((b) => b.valor === l.baseSalario)?.texto ?? l.baseSalario },
    { id: "act", titulo: "Salario actual", valor: (l) => l.baseActual, celda: (l) => cop(l.baseActual), alinear: "der" },
    { id: "nue", titulo: "Salario nuevo", valor: (l) => l.salarioNuevo, celda: (l) => cop(l.salarioNuevo), alinear: "der" },
    { id: "fac", titulo: "Factor", valor: (l) => l.factor, celda: (l) => l.factor.toFixed(4), alinear: "der" },
    { id: "tot", titulo: "Ajuste", valor: (l) => l.total, celda: (l) => <span className='font-semibold'>{cop(l.total)}</span>, alinear: "der" },
  ];
  const colConceptos: Columna<IConceptoEmpleadoRetro>[] = [
    { id: "con", titulo: "Concepto", valor: (c) => `${c.codigo ?? ""} ${c.nombre}`.trim() },
    { id: "hor", titulo: "Horas", valor: (c) => c.horas, celda: (c) => num(c.horas), alinear: "der" },
    { id: "pag", titulo: "Pagado", valor: (c) => c.pagado, celda: (c) => cop(c.pagado), alinear: "der" },
    { id: "aj", titulo: "Ajuste", valor: (c) => c.ajuste, celda: (c) => cop(c.ajuste), alinear: "der" },
    { id: "eq", titulo: "Equivalente", valor: (c) => conceptos.find((x) => x.conceptoId === c.equivalenteId)?.nombre ?? "Sin definir" },
  ];

  return (
    <Pagina eyebrow='Nómina' titulo='Ajuste de salario y retroactivo' descripcion='Incremento salarial por condición y retroactivo sobre los conceptos pagados en el año.' demo={demo}>
      <Pestanas
        defecto='ajuste'
        items={[
          { valor: "ajuste", texto: "Ajuste y retroactivo" },
          { valor: "equivalencias", texto: "Equivalencias", conteo: equivalencias.length },
        ]}>
        <PestanaContenido valor='ajuste'>
          <div className='space-y-4'>
            <form onSubmit={buscar}>
              <Tarjeta
                titulo='Ajuste de salario'
                descripcion='Defina a quién aplica el aumento y desde qué periodo se calcula el retroactivo.'
                acciones={
                  <Boton variante='primario' type='submit' icono={HiOutlineMagnifyingGlass} disabled={ocupado}>
                    Buscar
                  </Boton>
                }>
                <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                  <Campo etiqueta='Condicional' htmlFor='rt-cond'>
                    <Selector id='rt-cond' value={f.condicion} onChange={(e) => cambiar("condicion", e.target.value as CondicionRetro)} opciones={CONDICIONES} />
                  </Campo>
                  <Campo etiqueta='Valor base' requerido htmlFor='rt-b1' ayuda='Salario mensual'>
                    <Entrada id='rt-b1' type='number' min={0} value={f.base1} onChange={(e) => cambiar("base1", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Hasta' requerido={f.condicion === "between"} htmlFor='rt-b2'>
                    <Entrada id='rt-b2' type='number' min={0} readOnly={f.condicion !== "between"} value={f.condicion === "between" ? f.base2 : ""} onChange={(e) => cambiar("base2", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Unidad' requerido htmlFor='rt-uni'>
                    <SeleccionMultiple id='rt-uni' buscar opciones={unidades} valor={f.unidades} alCambiar={(v) => (cambiar("unidades", v), cambiar("empleados", []))} />
                  </Campo>
                  <Campo etiqueta='Base salario' requerido htmlFor='rt-base'>
                    <SeleccionMultiple id='rt-base' opciones={BASES} valor={f.bases} alCambiar={(v) => cambiar("bases", v)} />
                  </Campo>
                  <Campo etiqueta='Funcionarios' htmlFor='rt-emp' ayuda={f.unidades.length ? `${empleadosUnidad.length} en las unidades elegidas` : "Elija primero la unidad"}>
                    <SeleccionMultiple
                      id='rt-emp'
                      buscar
                      vacio='Todos'
                      opciones={empleadosUnidad.map((e) => ({ valor: String(e.id), texto: `${e.nombre} - ${e.cedula}` }))}
                      valor={f.empleados}
                      alCambiar={(v) => cambiar("empleados", v)}
                    />
                  </Campo>
                  <Campo etiqueta='Acción' htmlFor='rt-acc' ayuda='Sobre los funcionarios elegidos'>
                    <Selector id='rt-acc' value={f.accion} onChange={(e) => cambiar("accion", e.target.value as "I" | "E")} opciones={[{ valor: "I", texto: "Incluir" }, { valor: "E", texto: "Excluir" }]} />
                  </Campo>
                  <Campo etiqueta='Tipo aumento' htmlFor='rt-tipo'>
                    <Selector id='rt-tipo' value={f.tipoAumento} onChange={(e) => cambiar("tipoAumento", e.target.value as TipoAumentoRetro)} opciones={TIPOS_AUMENTO} />
                  </Campo>
                  <Campo etiqueta='Valor aumento' requerido htmlFor='rt-val' ayuda={f.tipoAumento === "%" ? "Porcentaje" : "Pesos"}>
                    <Entrada id='rt-val' type='number' min={0} step='any' value={f.valorAumento} onChange={(e) => cambiar("valorAumento", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Aplicar desde' requerido htmlFor='rt-desde'>
                    <Selector id='rt-desde' vacio='Seleccionar' value={f.mesDesde} onChange={(e) => cambiar("mesDesde", e.target.value)} opciones={opcionesMeses} />
                  </Campo>
                  <Campo etiqueta='Periodo desde' htmlFor='rt-per'>
                    <Selector id='rt-per' value={f.periodoDesde} onChange={(e) => cambiar("periodoDesde", e.target.value as "1" | "2")} opciones={["1", "2"]} />
                  </Campo>
                  <Campo etiqueta='Hasta' requerido htmlFor='rt-hasta'>
                    <Selector id='rt-hasta' vacio='Seleccionar' value={f.mesHasta} onChange={(e) => cambiar("mesHasta", e.target.value)} opciones={opcionesMeses} />
                  </Campo>
                  <Campo etiqueta='Salario desde' requerido htmlFor='rt-fecha' ayuda='Fecha del cambio de salario'>
                    <Entrada id='rt-fecha' type='date' value={f.fechaCambio} onChange={(e) => cambiar("fechaCambio", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Cambios/año' htmlFor='rt-anio'>
                    <Selector id='rt-anio' value={f.cambioAnio} onChange={(e) => cambiar("cambioAnio", e.target.value as "N" | "S")} opciones={[{ valor: "N", texto: "No" }, { valor: "S", texto: "Sí" }]} />
                  </Campo>
                </div>
              </Tarjeta>
            </form>

            {sim ? (
              <>
                <GrillaKpi columnas={3}>
                  <Kpi etiqueta='Funcionarios afectados' valor={num(sim.empleados)} icono={HiOutlineUserGroup} />
                  <Kpi etiqueta='Total del retroactivo' valor={cop(total)} icono={HiOutlineCurrencyDollar} />
                  <Kpi etiqueta='Conceptos ajustados' valor={num(sim.resumen.length)} icono={HiOutlineAdjustmentsHorizontal} tono={sim.equivalenciasCompletas ? "exito" : "advertencia"} detalle={sim.equivalenciasCompletas ? "Equivalencias completas" : "Faltan equivalencias"} />
                </GrillaKpi>
                {sim.omitidos.length > 0 ? (
                  <Aviso tono='advertencia' titulo={`${sim.omitidos.length} funcionario(s) omitidos`}>
                    No tienen contrato activo o base para calcular el factor: {sim.omitidos.map((id) => nombres.get(id)?.nombre ?? id).join(", ")}.
                  </Aviso>
                ) : null}
                <div className='grid gap-4 xl:grid-cols-[20rem_1fr]'>
                  <Tarjeta titulo='Aplicar'>
                    <div className='space-y-4'>
                      <div>
                        <p className='text-xs font-semibold uppercase text-muted-foreground'>Solo ajustar salario</p>
                        <Boton variante='peligro' className='mt-2 w-full' onClick={() => setConfirmar("ajustar")} disabled={ocupado || sim.empleados === 0}>
                          Ajustar
                        </Boton>
                      </div>
                      <div>
                        <p className='text-xs font-semibold uppercase text-muted-foreground'>Ajustar salario y hacer retroactivo</p>
                        {sim.equivalenciasCompletas ? (
                          <Boton variante='primario' className='mt-2 w-full' onClick={() => setConfirmar("retro")} disabled={ocupado || sim.empleados === 0}>
                            Ajuste + Retroactivo
                          </Boton>
                        ) : (
                          <p className='mt-2 text-sm font-medium text-destructive'>Debe configurar las equivalencias</p>
                        )}
                      </div>
                    </div>
                  </Tarjeta>
                  <Tarjeta titulo='Resumen' sinPadding>
                    <Tabla
                      densa
                      columnas={colResumen}
                      filas={sim.resumen}
                      clave={(c) => c.conceptoId}
                      porPagina={20}
                      vacio='No hay conceptos pagados en el rango.'
                      pie={
                        <>
                          <CeldaPie>Total</CeldaPie>
                          <CeldaPie alinear='der'>{cop(sim.resumen.reduce((s, c) => s + c.ajuste, 0))}</CeldaPie>
                          <CeldaPie />
                        </>
                      }
                    />
                  </Tarjeta>
                </div>
                <Tarjeta titulo='Detalle por funcionario' descripcion='Seleccione un funcionario para ver el ajuste por concepto.' sinPadding>
                  <Tabla columnas={colEmpleados} filas={sim.lineas} clave={(l) => l.empleadoId} buscar alSeleccionar={setDetalle} exportar='retroactivo-detalle' vacio='Ningún funcionario cumple la condición.' />
                </Tarjeta>
              </>
            ) : null}

            {resultado ? <ResultadoRetro resultado={resultado} nombres={nombres} conceptos={conceptos} alNuevo={() => setResultado(null)} /> : null}
          </div>
        </PestanaContenido>
        <PestanaContenido valor='equivalencias'>
          <EquivalenciasRetro
            conceptos={conceptos}
            inicial={equivalencias}
            alGuardar={(e) => {
              setEquivalencias(e);
              setSim(null);
              setSolicitud(null);
            }}
          />
        </PestanaContenido>
      </Pestanas>

      <PanelLateral abierto={detalle !== null} alCambiar={(v) => !v && setDetalle(null)} ancho='lg' titulo={detalle?.nombre ?? ""} descripcion={detalle ? `C.C. ${detalle.cedula} · factor ${detalle.factor.toFixed(4)}` : undefined}>
        {detalle ? (
          <Tabla
            densa
            columnas={colConceptos}
            filas={detalle.conceptos}
            clave={(c) => c.conceptoId}
            pie={
              <>
                <CeldaPie colSpan={3}>Total</CeldaPie>
                <CeldaPie alinear='der'>{cop(detalle.total)}</CeldaPie>
                <CeldaPie />
              </>
            }
          />
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={confirmar !== null}
        alCambiar={(v) => !v && setConfirmar(null)}
        titulo='Notificación'
        mensaje={confirmar === "ajustar" ? MSG_AJUSTAR : MSG_RETRO}
        textoAccion='Sí'
        variante={confirmar === "ajustar" ? "peligro" : "primario"}
        alConfirmar={ejecutar}
      />
    </Pagina>
  );
}

function ResultadoRetro({
  resultado,
  nombres,
  conceptos,
  alNuevo,
}: {
  resultado: IResultadoRetro;
  nombres: Map<number, IEmpleadoFiltroRetro>;
  conceptos: IConceptoRetro[];
  alNuevo: () => void;
}) {
  type Cambio = IResultadoRetro["cambiosSalario"][number];
  type Novedad = IResultadoRetro["novedades"][number];
  const persona = (id: number) => nombres.get(id);
  const colCambios: Columna<Cambio>[] = [
    { id: "ced", titulo: "Cédula", valor: (c) => persona(c.empleadoId)?.cedula ?? c.empleadoId },
    { id: "nom", titulo: "Nombre", valor: (c) => persona(c.empleadoId)?.nombre ?? "" },
    { id: "sn", titulo: "Salario nuevo", valor: (c) => c.salarioNuevo, celda: (c) => cop(c.salarioNuevo), alinear: "der" },
    { id: "sa", titulo: "Salario anterior", valor: (c) => c.salarioAnterior, celda: (c) => cop(c.salarioAnterior), alinear: "der" },
    { id: "hn", titulo: "Vlr. hora nuevo", valor: (c) => c.horaNueva, celda: (c) => cop(c.horaNueva), alinear: "der" },
    { id: "ha", titulo: "Vlr. hora anterior", valor: (c) => c.horaAnterior, celda: (c) => cop(c.horaAnterior), alinear: "der" },
  ];
  const colNovedades: Columna<Novedad>[] = [
    { id: "ced", titulo: "Cédula", valor: (n) => persona(n.empleadoId)?.cedula ?? n.empleadoId },
    { id: "nom", titulo: "Nombre", valor: (n) => persona(n.empleadoId)?.nombre ?? "" },
    { id: "fec", titulo: "Fecha", valor: (n) => n.fecha, celda: (n) => fecha(n.fecha) },
    { id: "con", titulo: "Concepto", valor: (n) => conceptos.find((c) => c.conceptoId === n.conceptoId)?.nombre ?? n.conceptoId },
    { id: "val", titulo: "Valor", valor: (n) => n.valor, celda: (n) => cop(n.valor), alinear: "der" },
  ];
  return (
    <div className='space-y-4'>
      <Aviso tono='exito' titulo={resultado.mensaje || "Valor agregado correctamente"}>
        {resultado.cambiosSalario.length} salario(s) ajustado(s) y {resultado.novedades.length} novedad(es) de retroactivo grabadas.
      </Aviso>
      <Tarjeta
        titulo='Cambios de salario'
        sinPadding
        acciones={
          <Boton variante='secundario' icono={HiOutlineArrowPath} onClick={alNuevo}>
            Nuevo ajuste
          </Boton>
        }>
        <Tabla columnas={colCambios} filas={resultado.cambiosSalario} clave={(c) => c.empleadoId} exportar='retroactivo-salarios' />
      </Tarjeta>
      {resultado.novedades.length > 0 ? (
        <Tarjeta titulo='Novedades grabadas' sinPadding>
          <Tabla columnas={colNovedades} filas={resultado.novedades} clave={(n) => n.novedadId} exportar='retroactivo-novedades' />
        </Tarjeta>
      ) : null}
    </div>
  );
}
