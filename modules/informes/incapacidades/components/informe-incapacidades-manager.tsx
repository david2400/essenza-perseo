"use client";

import * as React from "react";
import { HiOutlineArrowPath } from "react-icons/hi2";
import { Barras, Boton, Campo, Dona, GrillaKpi, Kpi, MESES, Pagina, Selector, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import { informeIcServerAction, poblacionIcServerAction } from "@/app/[locale]/(protected)/informes/incapacidades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ALCANCES_IC, type AlcanceIc, type IDetalleIc, type IInformeIc, type IPoblacionIc } from "../models/incapacidades.interface";

/** Clases del reporte mensual con las etiquetas del PHP (Empresa = incapacidad de 2 días o menos). */
const CLASES = [
  { clase: "Profesional", texto: "IC profesional" },
  { clase: "Empresa", texto: "IC menor a 3 días" },
  { clase: "Enfermedad", texto: "IC mayor a 2 días" },
];
const clave = (anio: number, mes: number) => anio * 100 + mes;
const etiquetaMes = (k: number) => `${MESES[(k % 100) - 1]?.slice(0, 3) ?? k % 100} ${String(Math.floor(k / 100)).slice(2)}`;

/** Informe de incapacidades del último año (Incapacidad_controller::Incapacidades del PHP). */
export function InformeIncapacidadesManager({ demo = true, inicial, poblacionInicial, anio, mes, nombres }: { demo?: boolean; inicial: IInformeIc; poblacionInicial: IPoblacionIc[]; anio: number; mes: number; nombres: Record<number, string> }) {
  const [datos, setDatos] = React.useState(inicial);
  const [alcance, setAlcance] = React.useState<AlcanceIc>(inicial.alcance);
  const [poblacion, setPoblacion] = React.useState(poblacionInicial);
  const [periodo, setPeriodo] = React.useState({ anio, mes });
  const [ocupado, setOcupado] = React.useState(false);

  const cambiarAlcance = async (a: AlcanceIc) => {
    setAlcance(a);
    setOcupado(true);
    const [r, p] = await Promise.all([ejecutarAccion(() => informeIcServerAction(a)), ejecutarAccion(() => poblacionIcServerAction(a, periodo.anio, periodo.mes))]);
    setOcupado(false);
    if (r) setDatos(r);
    if (p) setPoblacion(p);
  };
  const actualizarPoblacion = async () => {
    const p = await ejecutarAccion(() => poblacionIcServerAction(alcance, periodo.anio, periodo.mes));
    if (p) setPoblacion(p);
  };

  const meses = [...new Set(datos.mensual.map((m) => clave(m.anio, m.mes)))].sort((a, b) => a - b);
  const serie = (campo: "cantidad" | "valor") =>
    CLASES.map((c) => ({ nombre: c.texto, valores: meses.map((k) => datos.mensual.filter((m) => clave(m.anio, m.mes) === k && m.clase === c.clase).reduce((s, m) => s + m[campo], 0)) }));
  const mesesPob = [...new Set(datos.poblacionMes.map((m) => clave(m.anio, m.mes)))].sort((a, b) => a - b);
  const seriePob = [
    { tipo: 1, nombre: "Enfermedad" },
    { tipo: 2, nombre: "Profesional" },
  ].map((t) => ({ nombre: t.nombre, valores: mesesPob.map((k) => datos.poblacionMes.filter((m) => clave(m.anio, m.mes) === k && m.tipoIc === t.tipo).reduce((s, m) => s + m.cantidad, 0)) }));
  const total = (clase: string, campo: "cantidad" | "valor") => datos.mensual.filter((m) => m.clase === clase).reduce((s, m) => s + m[campo], 0);

  const columnas: Columna<IDetalleIc>[] = [
    { id: "c", titulo: "Cédula", valor: (d) => d.cedula },
    { id: "n", titulo: "Nombre", valor: (d) => nombres[d.empleadoId] ?? d.cedula, celda: (d) => <span className='font-medium text-foreground'>{nombres[d.empleadoId] ?? d.cedula}</span> },
    { id: "a", titulo: "Área", valor: (d) => d.area },
    { id: "ca", titulo: "Cargo", valor: (d) => d.cargo },
    { id: "f", titulo: "Inicio – fin", valor: (d) => d.inicio, celda: (d) => `${fecha(d.inicio)} – ${fecha(d.fin)}` },
    { id: "d", titulo: "Días", valor: (d) => d.dias, alinear: "der" },
    { id: "o", titulo: "Origen", valor: (d) => d.tipoProfesional },
    { id: "k", titulo: "Clase", valor: (d) => d.clase },
    { id: "dg", titulo: "Diagnóstico", valor: (d) => d.diagnostico, celda: (d) => <span className='line-clamp-1'>{d.diagnostico}</span> },
    { id: "u", titulo: "Registró", valor: (d) => d.creadoPor },
  ];
  const anios = [anio, anio - 1];

  return (
    <Pagina
      eyebrow='Informes'
      titulo='Informe de incapacidades'
      descripcion='Incapacidades del último año por clase, valor y funcionarios afectados.'
      demo={demo}
      acciones={
        <div className='w-56'>
          <Selector aria-label='Alcance del informe' opciones={ALCANCES_IC} value={alcance} disabled={ocupado} onChange={(e) => void cambiarAlcance(e.target.value as AlcanceIc)} />
        </div>
      }>
      <GrillaKpi columnas={3}>
        {CLASES.map((c) => (
          <Kpi key={c.clase} etiqueta={c.texto} valor={num(total(c.clase, "cantidad"))} detalle={cop(total(c.clase, "valor"))} />
        ))}
      </GrillaKpi>
      <div className='grid gap-5 lg:grid-cols-2'>
        <Tarjeta titulo='Total de incapacidades'>
          <Barras titulo='Cantidad de incapacidades por mes' etiquetas={meses.map(etiquetaMes)} series={serie("cantidad")} formato={num} />
        </Tarjeta>
        <Tarjeta titulo='Valor de incapacidades'>
          <Barras titulo='Valor de incapacidades por mes' etiquetas={meses.map(etiquetaMes)} series={serie("valor")} />
        </Tarjeta>
      </div>
      <div className='grid gap-5 lg:grid-cols-[1fr_2fr]'>
        <Tarjeta
          titulo='Total de funcionarios en el mes'
          acciones={
            <div className='flex items-end gap-2'>
              <Campo etiqueta='Año' htmlFor='pob-anio'>
                <Selector id='pob-anio' opciones={anios.map(String)} value={String(periodo.anio)} onChange={(e) => setPeriodo((p) => ({ ...p, anio: Number(e.target.value) }))} />
              </Campo>
              <Campo etiqueta='Mes' htmlFor='pob-mes'>
                <Selector id='pob-mes' opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} value={String(periodo.mes)} onChange={(e) => setPeriodo((p) => ({ ...p, mes: Number(e.target.value) }))} />
              </Campo>
              <Boton icono={HiOutlineArrowPath} onClick={actualizarPoblacion}>
                Actualizar
              </Boton>
            </div>
          }>
          <Dona titulo='Funcionarios con incapacidad en el mes' items={poblacion.map((p) => ({ texto: p.clase, valor: p.cantidad }))} centro={num(poblacion.reduce((s, p) => s + p.cantidad, 0))} subtitulo='funcionarios' />
        </Tarjeta>
        <Tarjeta titulo='Funcionarios con incapacidad en el último año'>
          <Barras titulo='Funcionarios con incapacidad por mes' etiquetas={mesesPob.map(etiquetaMes)} series={seriePob} formato={num} />
        </Tarjeta>
      </div>
      <Tarjeta titulo='Detalle de incapacidades' descripcion={`${datos.detalle.length} incapacidad(es) del último año`} sinPadding>
        <Tabla densa columnas={columnas} filas={datos.detalle} clave={(d) => `${d.empleadoId}-${d.inicio}-${d.creadoEn}`} buscar='Buscar funcionario, área o diagnóstico' exportar='detalle-incapacidades' porPagina={25} />
      </Tarjeta>
    </Pagina>
  );
}
