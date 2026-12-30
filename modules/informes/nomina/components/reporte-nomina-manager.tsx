"use client";

import * as React from "react";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Aviso, Boton, Campo, CeldaPie, Entrada, GrillaKpi, Kpi, MESES, Pagina, PanelLateral, PestanaContenido, Pestanas, Selector, SeleccionMultiple, Tabla, TablaReporte, Tarjeta, cop, num, type Columna, Indicacion } from "@/components/perseo";
import {
  contratosActivosServerAction,
  nominaContableServerAction,
  nominaDetalleServerAction,
  nominaResumenServerAction,
  resumenAnualServerAction,
} from "@/app/[locale]/(protected)/informes/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ANIOS, agrupar, distintos, hoy, n } from "@/modules/informes/compartido/utiles";
import type { FuenteNomina, IFiltroNominaReporte, IReporteNomina, ITablaReporte, NaturalezaReporte } from "../models/nomina.interface";

type Op = { valor: string; texto: string };
const FUENTES: Op[] = [
  { valor: "", texto: "Automática" },
  { valor: "PAYROLL", texto: "Nómina asentada" },
  { valor: "DRAFT", texto: "Prenómina" },
  { valor: "SCHEDULE", texto: "Programación de turnos" },
];
const TEXTO_FUENTE: Record<FuenteNomina, string> = { PAYROLL: "nómina asentada", DRAFT: "prenómina", SCHEDULE: "programación de turnos" };
const NATURALEZAS: Op[] = [
  { valor: "ALL", texto: "Todos" },
  { valor: "EARNED", texto: "Solo devengados" },
  { valor: "DEDUCTED", texto: "Solo deducidos" },
];
const FUENTES_CONTABLES: Op[] = [
  { valor: "", texto: "Todas" },
  { valor: "RESUNOMINA", texto: "Resunómina" },
  { valor: "CAUSACION", texto: "Causación" },
  { valor: "CAUSACIONSYSPARA", texto: "Causación Ssypara" },
];
const MESES_OP = MESES.map((x, i) => ({ valor: String(i + 1), texto: x }));

/** Informes de nómina (ReporteNomina, ReporteNominaContable y resumen de volantes del PHP). */
export function ReporteNominaManager({ demo = true, unidades, empleados }: { demo?: boolean; unidades: Op[]; empleados: { id: number; cedula: string; nombre: string }[] }) {
  const [contratos, setContratos] = React.useState<number | null>(null);
  React.useEffect(() => {
    void contratosActivosServerAction().then((r) => r.success && setContratos(r.data));
  }, []);
  return (
    <Pagina eyebrow='Informes' titulo='Informes de nómina' descripcion='Nómina por área y concepto, nómina contable y resumen anual por funcionario.' demo={demo} acciones={contratos !== null ? <span className='text-sm text-muted-foreground'>Contratos activos: <b className='text-foreground'>{num(contratos)}</b></span> : null}>
      <Pestanas
        defecto='areas'
        items={[
          { valor: "areas", texto: "Nómina por área" },
          { valor: "contable", texto: "Nómina contable" },
          { valor: "anual", texto: "Resumen anual" },
        ]}>
        <PestanaContenido valor='areas'>
          <NominaAreas unidades={unidades} />
        </PestanaContenido>
        <PestanaContenido valor='contable'>
          <NominaContable unidades={unidades} />
        </PestanaContenido>
        <PestanaContenido valor='anual'>
          <ResumenAnual unidades={unidades} empleados={empleados} />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}

function FiltroPeriodo({ prefijo, anio, mes, unidad, alCambiar, unidades }: { prefijo: string; anio: string; mes: string; unidad: string; alCambiar: (c: { anio?: string; mes?: string; unidad?: string }) => void; unidades: Op[] }) {
  return (
    <>
      <Campo etiqueta='Año' htmlFor={`${prefijo}-anio`}>
        <Selector id={`${prefijo}-anio`} value={anio} onChange={(e) => alCambiar({ anio: e.target.value })} opciones={ANIOS} />
      </Campo>
      <Campo etiqueta='Mes' htmlFor={`${prefijo}-mes`}>
        <Selector id={`${prefijo}-mes`} value={mes} onChange={(e) => alCambiar({ mes: e.target.value })} opciones={MESES_OP} />
      </Campo>
      <Campo etiqueta='Unidad de pago' htmlFor={`${prefijo}-uni`}>
        <Selector id={`${prefijo}-uni`} value={unidad} onChange={(e) => alCambiar({ unidad: e.target.value })} opciones={[{ valor: "", texto: "Todo" }, ...unidades]} />
      </Campo>
    </>
  );
}

function FiltroConceptos({ prefijo, opciones, conceptos, setConceptos, incluir, setIncluir, naturaleza, setNaturaleza }: { prefijo: string; opciones: Op[]; conceptos: string[]; setConceptos: (v: string[]) => void; incluir: boolean; setIncluir: (v: boolean) => void; naturaleza: string; setNaturaleza: (v: string) => void }) {
  return (
    <>
      <Campo etiqueta='Concepto' htmlFor={`${prefijo}-con`} ayuda={opciones.length ? undefined : "Consulte una vez para listar los conceptos del periodo."}>
        <SeleccionMultiple id={`${prefijo}-con`} opciones={opciones} valor={conceptos} alCambiar={setConceptos} vacio='Todos' buscar />
      </Campo>
      <Campo etiqueta='Incluir/excluir' htmlFor={`${prefijo}-inc`}>
        <Selector id={`${prefijo}-inc`} value={incluir ? "1" : "0"} onChange={(e) => setIncluir(e.target.value === "1")} opciones={[{ valor: "1", texto: "Incluir" }, { valor: "0", texto: "Excluir" }]} />
      </Campo>
      <Campo etiqueta='Mostrar conceptos' htmlFor={`${prefijo}-nat`}>
        <Selector id={`${prefijo}-nat`} value={naturaleza} onChange={(e) => setNaturaleza(e.target.value)} opciones={NATURALEZAS} />
      </Campo>
    </>
  );
}

type FilaAgrupada = Record<string, unknown> & { clave: string; texto: string; devengado: number; deducido: number };

/** Nómina por área y concepto (ReporteNomina::pintarTabla) con el detallado del área (getDetalladoAreas). */
function NominaAreas({ unidades }: { unidades: Op[] }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [unidad, setUnidad] = React.useState("");
  const [fuente, setFuente] = React.useState("");
  const [conceptos, setConceptos] = React.useState<string[]>([]);
  const [incluir, setIncluir] = React.useState(true);
  const [naturaleza, setNaturaleza] = React.useState("ALL");
  const [reporte, setReporte] = React.useState<IReporteNomina | null>(null);
  const [opcionesConceptos, setOpcionesConceptos] = React.useState<Op[]>([]);
  const [detalle, setDetalle] = React.useState<{ area: string; tabla: ITablaReporte } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const filtro = (): IFiltroNominaReporte => ({ anio: Number(anio), mes: Number(mes), unidadId: unidad ? Number(unidad) : null, fuente: (fuente || null) as FuenteNomina | null, conceptos: conceptos.map(Number), incluir, naturaleza: naturaleza as NaturalezaReporte });
  const buscar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => nominaResumenServerAction(filtro()));
    setOcupado(false);
    setReporte(r);
    if (r && !conceptos.length) setOpcionesConceptos(distintos(r.tabla, "id_concepto", "concepto"));
  };
  const abrirArea = async (f: FilaAgrupada) => {
    const r = await ejecutarAccion(() => nominaDetalleServerAction(Number(f.clave), filtro()));
    if (r) setDetalle({ area: f.texto, tabla: r.tabla });
  };

  const porArea = reporte ? (agrupar(reporte.tabla, "id_area", "area", ["devengado", "deducido"]) as FilaAgrupada[]) : [];
  const porConcepto = reporte ? (agrupar(reporte.tabla, "id_concepto", "concepto", ["devengado", "deducido"]) as FilaAgrupada[]) : [];
  const dev = porArea.reduce((s, f) => s + f.devengado, 0);
  const ded = porArea.reduce((s, f) => s + f.deducido, 0);
  const columnas = (titulo: string): Columna<FilaAgrupada>[] => [
    { id: "t", titulo, valor: (f) => f.texto },
    { id: "dv", titulo: "Devengado", valor: (f) => f.devengado, celda: (f) => cop(f.devengado), alinear: "der" },
    { id: "dd", titulo: "Deducido", valor: (f) => f.deducido, celda: (f) => cop(f.deducido), alinear: "der" },
    { id: "ne", titulo: "Neto", valor: (f) => f.devengado - f.deducido, celda: (f) => cop(f.devengado - f.deducido), alinear: "der" },
  ];
  const pie = (
    <tr>
      <CeldaPie>Total</CeldaPie>
      <CeldaPie alinear='der'>{cop(dev)}</CeldaPie>
      <CeldaPie alinear='der'>{cop(ded)}</CeldaPie>
      <CeldaPie alinear='der'>{cop(dev - ded)}</CeldaPie>
    </tr>
  );

  return (
    <div className='space-y-4'>
      <Tarjeta>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end'>
          <FiltroPeriodo prefijo='na' anio={anio} mes={mes} unidad={unidad} unidades={unidades} alCambiar={(c) => (c.anio && setAnio(c.anio), c.mes && setMes(c.mes), c.unidad !== undefined && setUnidad(c.unidad))} />
          <Campo etiqueta='Periodo a filtrar' htmlFor='na-fue'>
            <Selector id='na-fue' value={fuente} onChange={(e) => setFuente(e.target.value)} opciones={FUENTES} />
          </Campo>
          <FiltroConceptos prefijo='na' opciones={opcionesConceptos} conceptos={conceptos} setConceptos={setConceptos} incluir={incluir} setIncluir={setIncluir} naturaleza={naturaleza} setNaturaleza={setNaturaleza} />
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {reporte || ocupado ? null : (
        <Indicacion titulo='Consulte el informe'>
          Elija el año, el mes y los filtros que necesite y pulse Buscar.
        </Indicacion>
      )}
      {reporte ? (
        <>
          {reporte.fuente ? <Aviso tono='info'>Datos tomados de {TEXTO_FUENTE[reporte.fuente]}.</Aviso> : null}
          <GrillaKpi columnas={3}>
            <Kpi etiqueta='Devengado' valor={cop(dev)} />
            <Kpi etiqueta='Deducido' valor={cop(ded)} />
            <Kpi etiqueta='Neto' valor={cop(dev - ded)} tono='primario' />
          </GrillaKpi>
          <div className='grid gap-4 xl:grid-cols-2'>
            <Tarjeta titulo='Por área' descripcion='Pulse un área para ver el detalle por funcionario.' sinPadding>
              <Tabla densa columnas={columnas("Área")} filas={porArea} clave={(f) => f.clave} exportar={`nomina-areas-${anio}-${mes}`} alSeleccionar={(f) => void abrirArea(f)} pie={pie} vacio='Sin nómina en el periodo.' />
            </Tarjeta>
            <Tarjeta titulo='Por concepto' sinPadding>
              <Tabla densa columnas={columnas("Concepto")} filas={porConcepto} clave={(f) => f.clave} buscar exportar={`nomina-conceptos-${anio}-${mes}`} pie={pie} vacio='Sin nómina en el periodo.' />
            </Tarjeta>
          </div>
          <TablaReporte tabla={reporte.tabla} exportar={`nomina-area-concepto-${anio}-${mes}`} />
        </>
      ) : null}
      <PanelLateral abierto={detalle !== null} alCambiar={(v) => !v && setDetalle(null)} titulo={detalle?.area ?? ""} descripcion={`${MESES[Number(mes) - 1]} ${anio}`} ancho='xl'>
        {detalle ? <TablaReporte tabla={detalle.tabla} sinTarjeta exportar={`nomina-detalle-${detalle.area}`} /> : null}
      </PanelLateral>
    </div>
  );
}

/** Nómina contable por grupo de concepto y centro (ReporteNominaContable del PHP). */
function NominaContable({ unidades }: { unidades: Op[] }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [unidad, setUnidad] = React.useState("");
  const [fuente, setFuente] = React.useState("");
  const [centros, setCentros] = React.useState<string[]>([]);
  const [conceptos, setConceptos] = React.useState<string[]>([]);
  const [incluir, setIncluir] = React.useState(true);
  const [naturaleza, setNaturaleza] = React.useState("ALL");
  const [tabla, setTabla] = React.useState<ITablaReporte | null>(null);
  const [opciones, setOpciones] = React.useState<{ conceptos: Op[]; centros: Op[] }>({ conceptos: [], centros: [] });
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => nominaContableServerAction({ anio: Number(anio), mes: Number(mes), unidadId: unidad ? Number(unidad) : null, fuente: fuente || null, conceptos: conceptos.map(Number), incluir, naturaleza: naturaleza as NaturalezaReporte, centros }));
    setOcupado(false);
    setTabla(r);
    if (r && !conceptos.length && !centros.length) setOpciones({ conceptos: distintos(r, "id_concepto", "concepto"), centros: distintos(r, "centro", "centro").map((o) => ({ ...o, texto: o.valor })) });
  };

  return (
    <div className='space-y-4'>
      <Tarjeta>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end'>
          <FiltroPeriodo prefijo='nc' anio={anio} mes={mes} unidad={unidad} unidades={unidades} alCambiar={(c) => (c.anio && setAnio(c.anio), c.mes && setMes(c.mes), c.unidad !== undefined && setUnidad(c.unidad))} />
          <Campo etiqueta='Fuente' htmlFor='nc-fue'>
            <Selector id='nc-fue' value={fuente} onChange={(e) => setFuente(e.target.value)} opciones={FUENTES_CONTABLES} />
          </Campo>
          <Campo etiqueta='Centro' htmlFor='nc-cen'>
            <SeleccionMultiple id='nc-cen' opciones={opciones.centros} valor={centros} alCambiar={setCentros} vacio='Todos' />
          </Campo>
          <FiltroConceptos prefijo='nc' opciones={opciones.conceptos} conceptos={conceptos} setConceptos={setConceptos} incluir={incluir} setIncluir={setIncluir} naturaleza={naturaleza} setNaturaleza={setNaturaleza} />
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {tabla || ocupado ? null : (
        <Indicacion titulo='Consulte el informe'>
          Elija el año, el mes y los filtros que necesite y pulse Buscar.
        </Indicacion>
      )}
      {tabla ? <TablaReporte tabla={tabla} exportar={`nomina-contable-${anio}-${mes}`} /> : null}
    </div>
  );
}

/** Resumen anual por funcionario y concepto (ReporteNomina::getResumenVolante). */
function ResumenAnual({ unidades, empleados }: { unidades: Op[]; empleados: { id: number; cedula: string; nombre: string }[] }) {
  const [unidad, setUnidad] = React.useState("");
  const [seleccion, setSeleccion] = React.useState<string[]>([]);
  const [desde, setDesde] = React.useState(`${hoy.getFullYear()}-01-01`);
  const [hasta, setHasta] = React.useState(`${hoy.getFullYear()}-12-31`);
  const [contrato, setContrato] = React.useState("1");
  const [estado, setEstado] = React.useState("1");
  const [tabla, setTabla] = React.useState<ITablaReporte | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const opcionesEmpleados = React.useMemo(() => empleados.map((e) => ({ valor: String(e.id), texto: `${e.cedula} · ${e.nombre}` })), [empleados]);

  const buscar = async () => {
    setOcupado(true);
    setTabla(await ejecutarAccion(() => resumenAnualServerAction({ unidadId: unidad ? Number(unidad) : null, empleados: seleccion.map(Number), desde, hasta, soloContratoActual: contrato === "1", soloActivos: estado === "1" })));
    setOcupado(false);
  };
  const total = tabla?.filas.reduce((s, f) => s + n(f.valor), 0) ?? 0;

  return (
    <div className='space-y-4'>
      <Tarjeta>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end'>
          <Campo etiqueta='Unidad de pago' htmlFor='ra-uni'>
            <Selector id='ra-uni' value={unidad} onChange={(e) => setUnidad(e.target.value)} opciones={[{ valor: "", texto: "Todo" }, ...unidades]} />
          </Campo>
          <Campo etiqueta='Funcionarios' htmlFor='ra-emp'>
            <SeleccionMultiple id='ra-emp' opciones={opcionesEmpleados} valor={seleccion} alCambiar={setSeleccion} vacio='Todos' buscar />
          </Campo>
          <Campo etiqueta='Fecha inicial' htmlFor='ra-desde'>
            <Entrada id='ra-desde' type='date' value={desde} onChange={(e) => setDesde(e.target.value)} />
          </Campo>
          <Campo etiqueta='Fecha fin' htmlFor='ra-hasta'>
            <Entrada id='ra-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </Campo>
          <Campo etiqueta='Contrato' htmlFor='ra-con'>
            <Selector id='ra-con' value={contrato} onChange={(e) => setContrato(e.target.value)} opciones={[{ valor: "1", texto: "Solo contrato actual" }, { valor: "0", texto: "Todos los contratos" }]} />
          </Campo>
          <Campo etiqueta='Estado empleado' htmlFor='ra-est'>
            <Selector id='ra-est' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={[{ valor: "1", texto: "Solo activos a la fecha" }, { valor: "0", texto: "Todos" }]} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {tabla || ocupado ? null : (
        <Indicacion titulo='Consulte el resumen'>
          Elija las fechas y los filtros que necesite y pulse Buscar.
        </Indicacion>
      )}
      {tabla ? (
        <>
          {total ? <Kpi etiqueta='Total del periodo' valor={cop(total)} /> : null}
          <TablaReporte tabla={tabla} exportar={`resumen-anual-${desde}-${hasta}`} />
        </>
      ) : null}
    </div>
  );
}
