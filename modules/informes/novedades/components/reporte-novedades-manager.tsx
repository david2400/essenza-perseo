"use client";

import * as React from "react";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Boton, Campo, MESES, Pagina, PestanaContenido, Pestanas, Selector, SeleccionMultiple, TablaReporte, TablasReporte, Tarjeta, Indicacion } from "@/components/perseo";
import { listadoNovedadesServerAction, novedadesPagadasServerAction, quinqueniosServerAction } from "@/app/[locale]/(protected)/informes/actions";
import { BuscadorEmpleado, type IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ANIOS, distintos, hoy } from "@/modules/informes/compartido/utiles";
import type { ITablaReporte } from "../models/novedades.interface";

type Op = { valor: string; texto: string };
const MESES_OP = MESES.map((x, i) => ({ valor: String(i + 1), texto: x }));
/** Estados de la novedad en el legado (BuscarNovedadesPagas). */
const ESTADOS_PAGADAS: Op[] = [
  { valor: "A", texto: "Sin movimiento" },
  { valor: "P", texto: "Con movimiento" },
  { valor: "T", texto: "Terminado" },
  { valor: "C", texto: "Cancelado" },
];
const ESTADOS_LISTADO: Op[] = [
  { valor: "A", texto: "Activo" },
  { valor: "T", texto: "Terminado" },
  { valor: "C", texto: "Cancelado" },
];
const NOMINA: Op[] = [
  { valor: "0", texto: "Todos" },
  { valor: "1", texto: "Pagado 100%" },
  { valor: "2", texto: "Abonado" },
  { valor: "3", texto: "Sin abono" },
];
/** Tipos de concepto de novedades (getTipoConceptos del PHP). */
const TIPOS: Op[] = [
  { valor: "DDN", texto: "Descuentos" },
  { valor: "EMB", texto: "Embargos" },
  { valor: "IC", texto: "Incapacidades" },
  { valor: "LMA", texto: "Licencias de maternidad" },
  { valor: "LR", texto: "Licencias remuneradas" },
  { valor: "NR", texto: "Licencias no remuneradas" },
  { valor: "OI", texto: "Ingresos" },
  { valor: "OID", texto: "Ingresos proporcionales a días laborados" },
];

function Periodo({ prefijo, anio, mes, setAnio, setMes }: { prefijo: string; anio: string; mes: string; setAnio: (v: string) => void; setMes: (v: string) => void }) {
  return (
    <>
      <Campo etiqueta='Año' htmlFor={`${prefijo}-anio`}>
        <Selector id={`${prefijo}-anio`} value={anio} onChange={(e) => setAnio(e.target.value)} opciones={ANIOS} />
      </Campo>
      <Campo etiqueta='Mes' htmlFor={`${prefijo}-mes`}>
        <Selector id={`${prefijo}-mes`} value={mes} onChange={(e) => setMes(e.target.value)} opciones={MESES_OP} />
      </Campo>
    </>
  );
}

/** Reportes de novedades (ReportesNovedades del PHP): novedades pagadas, consulta de novedades y quinquenios. */
export function ReporteNovedadesManager({ demo = true, unidades, areas, empleados }: { demo?: boolean; unidades: Op[]; areas: Op[]; empleados: IEmpleadoBusqueda[] }) {
  return (
    <Pagina eyebrow='Informes' titulo='Reporte de novedades' descripcion='Novedades del mes contra lo aplicado en nómina, consulta de novedades y quinquenios.' demo={demo}>
      <Pestanas
        defecto='pagadas'
        items={[
          { valor: "pagadas", texto: "Novedades pagadas" },
          { valor: "listado", texto: "Consulta de novedades" },
          { valor: "quinquenios", texto: "Quinquenios" },
        ]}>
        <PestanaContenido valor='pagadas'>
          <NovedadesPagadas unidades={unidades} />
        </PestanaContenido>
        <PestanaContenido valor='listado'>
          <ListadoNovedades unidades={unidades} areas={areas} empleados={empleados} />
        </PestanaContenido>
        <PestanaContenido valor='quinquenios'>
          <Quinquenios />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}

function NovedadesPagadas({ unidades }: { unidades: Op[] }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [sel, setSel] = React.useState<string[]>([]);
  const [estados, setEstados] = React.useState(["A", "P", "T"]);
  const [nomina, setNomina] = React.useState("0");
  const [tipos, setTipos] = React.useState<string[]>([]);
  const [conceptos, setConceptos] = React.useState<string[]>([]);
  const [opcionesConceptos, setOpcionesConceptos] = React.useState<Op[]>([]);
  const [tablas, setTablas] = React.useState<ITablaReporte[] | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => novedadesPagadasServerAction(Number(anio), Number(mes), { unidades: sel.map(Number), estados, tiposConcepto: tipos, conceptos: conceptos.map(Number), nomina: Number(nomina) as 0 | 1 | 2 | 3 }));
    setOcupado(false);
    setTablas(r);
    if (r && !conceptos.length) setOpcionesConceptos(distintos(r[0] ?? null, "id_concepto", "concepto"));
  };

  return (
    <div className='space-y-4'>
      <Tarjeta>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end'>
          <Campo etiqueta='Unidades' htmlFor='np-uni'>
            <SeleccionMultiple id='np-uni' opciones={unidades} valor={sel} alCambiar={setSel} vacio='Todas' />
          </Campo>
          <Campo etiqueta='Estados' htmlFor='np-est'>
            <SeleccionMultiple id='np-est' opciones={ESTADOS_PAGADAS} valor={estados} alCambiar={setEstados} vacio='Todos' />
          </Campo>
          <Campo etiqueta='Nómina' htmlFor='np-nom'>
            <Selector id='np-nom' value={nomina} onChange={(e) => setNomina(e.target.value)} opciones={NOMINA} />
          </Campo>
          <Campo etiqueta='Tipo conceptos' htmlFor='np-tip'>
            <SeleccionMultiple id='np-tip' opciones={TIPOS} valor={tipos} alCambiar={setTipos} vacio='Todos' />
          </Campo>
          <Campo etiqueta='Conceptos' htmlFor='np-con' ayuda={opcionesConceptos.length ? undefined : "Consulte una vez para listar los conceptos del mes."}>
            <SeleccionMultiple id='np-con' opciones={opcionesConceptos} valor={conceptos} alCambiar={setConceptos} vacio='Todos' buscar />
          </Campo>
          <Periodo prefijo='np' anio={anio} mes={mes} setAnio={setAnio} setMes={setMes} />
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {tablas || ocupado ? null : (
        <Indicacion titulo='Consulte las novedades'>
          Elija el año, el mes y los filtros que necesite y pulse Buscar.
        </Indicacion>
      )}
      {tablas ? <TablasReporte tablas={tablas} /> : null}
    </div>
  );
}

function ListadoNovedades({ unidades, areas, empleados }: { unidades: Op[]; areas: Op[]; empleados: IEmpleadoBusqueda[] }) {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [sel, setSel] = React.useState<string[]>([]);
  const [selAreas, setSelAreas] = React.useState<string[]>([]);
  const [empleado, setEmpleado] = React.useState<IEmpleadoBusqueda | null>(null);
  const [estados, setEstados] = React.useState(["A"]);
  const [conceptos, setConceptos] = React.useState<string[]>([]);
  const [opcionesConceptos, setOpcionesConceptos] = React.useState<Op[]>([]);
  const [tabla, setTabla] = React.useState<ITablaReporte | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => listadoNovedadesServerAction(Number(anio), Number(mes), { unidades: sel.map(Number), areas: selAreas.map(Number), empleadoId: empleado?.id ?? null, estados, conceptos: conceptos.map(Number) }));
    setOcupado(false);
    setTabla(r);
    if (r && !conceptos.length) setOpcionesConceptos(distintos(r, "id_concepto", "concepto"));
  };

  return (
    <div className='space-y-4'>
      <Tarjeta>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end'>
          <Campo etiqueta='Unidades' htmlFor='nl-uni'>
            <SeleccionMultiple id='nl-uni' opciones={unidades} valor={sel} alCambiar={setSel} vacio='Todas' />
          </Campo>
          <Campo etiqueta='Áreas' htmlFor='nl-are'>
            <SeleccionMultiple id='nl-are' opciones={areas} valor={selAreas} alCambiar={setSelAreas} vacio='Todas' buscar />
          </Campo>
          <Campo etiqueta='Empleado' htmlFor='nl-emp'>
            <BuscadorEmpleado id='nl-emp' empleados={empleados} alElegir={setEmpleado} />
          </Campo>
          <Campo etiqueta='Estados' htmlFor='nl-est'>
            <SeleccionMultiple id='nl-est' opciones={ESTADOS_LISTADO} valor={estados} alCambiar={setEstados} vacio='Todos' />
          </Campo>
          <Campo etiqueta='Conceptos' htmlFor='nl-con'>
            <SeleccionMultiple id='nl-con' opciones={opcionesConceptos} valor={conceptos} alCambiar={setConceptos} vacio='Todos' buscar />
          </Campo>
          <Periodo prefijo='nl' anio={anio} mes={mes} setAnio={setAnio} setMes={setMes} />
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {tabla || ocupado ? null : (
        <Indicacion titulo='Consulte las novedades'>
          Elija el año, el mes y los filtros que necesite y pulse Buscar.
        </Indicacion>
      )}
      {tabla ? <TablaReporte tabla={tabla} exportar={`novedades-${anio}-${mes}`} /> : null}
    </div>
  );
}

/** Bonificaciones de quinquenio (ReportesNovedades::bonificaciones). */
function Quinquenios() {
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [mes, setMes] = React.useState(String(hoy.getMonth() + 1));
  const [tablas, setTablas] = React.useState<ITablaReporte[] | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const buscar = async () => {
    setOcupado(true);
    setTablas(await ejecutarAccion(() => quinqueniosServerAction(Number(anio), Number(mes))));
    setOcupado(false);
  };
  return (
    <div className='space-y-4'>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Periodo prefijo='qq' anio={anio} mes={mes} setAnio={setAnio} setMes={setMes} />
          <Boton variante='primario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
            Buscar
          </Boton>
        </div>
      </Tarjeta>
      {tablas || ocupado ? null : (
        <Indicacion titulo='Consulte los quinquenios'>
          Elija el año y el mes y pulse Buscar.
        </Indicacion>
      )}
      {tablas ? <TablasReporte tablas={tablas} /> : null}
    </div>
  );
}
