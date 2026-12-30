"use client";

import * as React from "react";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
import { Boton, CeldaPie, Confirmar, GrillaKpi, Kpi, Pagina, Persona, PestanaContenido, Pestanas, Tabla, Tarjeta, cop, fecha, num, type Columna, Indicacion } from "@/components/perseo";
import { generarCesantiasServerAction } from "@/app/[locale]/(protected)/prestaciones/cesantias/actions";
import { listadoPrestacionServerAction, resultadoCesantiasServerAction } from "@/app/[locale]/(protected)/prestaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { DesgloseAreas, DetallePrestacion, FiltroPrestacion } from "@/modules/prestaciones/consultas";
import type { FuentePrestacion, IFilaListadoPrestacion, IFiltroPrestacion, IResultadoCesantias, IUnidadCesantias } from "../models/prestacion.interface";

/**
 * Cesantías e intereses (CesantiasYPrimas::cesantias del PHP): resultados por unidad desde la prenómina o la
 * nómina asentada, desglose por área y persona, detallado del funcionario y listado.
 */
export function CesantiasManager({ demo = true, unidades }: { demo?: boolean; unidades: { valor: string; texto: string }[] }) {
  const [anio, setAnio] = React.useState(String(new Date().getFullYear()));
  const [unidad, setUnidad] = React.useState("");
  const [fuente, setFuente] = React.useState<FuentePrestacion>("DRAFT");
  const [filtro, setFiltro] = React.useState<IFiltroPrestacion | null>(null);
  const [resultado, setResultado] = React.useState<IResultadoCesantias | null>(null);
  const [listado, setListado] = React.useState<IFilaListadoPrestacion[] | null>(null);
  const [desglose, setDesglose] = React.useState<{ concepto: "SEVERANCE" | "INTEREST"; unidad: IUnidadCesantias } | null>(null);
  const [persona, setPersona] = React.useState<{ id: number; nombre: string; cedula: string } | null>(null);
  const [confirmar, setConfirmar] = React.useState(false);
  const [ocupado, setOcupado] = React.useState(false);

  const consultar = async () => {
    const f: IFiltroPrestacion = { anio: Number(anio), unidadId: unidad ? Number(unidad) : null, fuente };
    setOcupado(true);
    setDesglose(null);
    const [r, l] = await Promise.all([ejecutarAccion(() => resultadoCesantiasServerAction(f)), ejecutarAccion(() => listadoPrestacionServerAction("C", f))]);
    setOcupado(false);
    setFiltro(f);
    setResultado(r);
    setListado(l);
  };

  const generar = async () => {
    setConfirmar(false);
    const r = await ejecutarAccion(() => generarCesantiasServerAction(Number(anio)), `Cesantías ${anio} generadas.`);
    if (r) void consultar();
  };

  const totalC = resultado?.unidades.reduce((s, u) => s + u.cesantias, 0) ?? 0;
  const totalI = resultado?.unidades.reduce((s, u) => s + u.intereses, 0) ?? 0;

  const colUnidades: Columna<IUnidadCesantias>[] = [
    { id: "uni", titulo: "Unidad", valor: (u) => u.unidad },
    { id: "nc", titulo: "Registros", valor: (u) => u.cantidadCesantias, celda: (u) => num(u.cantidadCesantias), alinear: "der" },
    {
      id: "ces",
      titulo: "Cesantías",
      valor: (u) => u.cesantias,
      alinear: "der",
      celda: (u) => (
        <button type='button' className='font-semibold text-primary hover:underline' onClick={() => setDesglose({ concepto: "SEVERANCE", unidad: u })}>
          {cop(u.cesantias)}
        </button>
      ),
    },
    { id: "ni", titulo: "Registros", valor: (u) => u.cantidadIntereses, celda: (u) => num(u.cantidadIntereses), alinear: "der" },
    {
      id: "int",
      titulo: "Intereses",
      valor: (u) => u.intereses,
      alinear: "der",
      celda: (u) => (
        <button type='button' className='font-semibold text-primary hover:underline' onClick={() => setDesglose({ concepto: "INTEREST", unidad: u })}>
          {cop(u.intereses)}
        </button>
      ),
    },
  ];
  const colListado: Columna<IFilaListadoPrestacion>[] = [
    { id: "n", titulo: "Funcionario", valor: (c) => `${c.nombre} ${c.cedula}`, celda: (c) => <Persona nombre={c.nombre} detalle={`CC ${c.cedula}`} />, fija: true },
    { id: "u", titulo: "Unidad", valor: (c) => c.unidad },
    { id: "a", titulo: "Área", valor: (c) => c.area },
    { id: "car", titulo: "Cargo", valor: (c) => c.cargo },
    { id: "i", titulo: "Ini. contrato", valor: (c) => c.inicioContrato, celda: (c) => fecha(c.inicioContrato) },
    { id: "s", titulo: "Salario", valor: (c) => c.salario, celda: (c) => cop(c.salario), alinear: "der" },
    { id: "d", titulo: "Días", valor: (c) => c.cantidad, celda: (c) => num(c.cantidad), alinear: "der" },
    { id: "c", titulo: "Cesantías", valor: (c) => c.cesantias, celda: (c) => cop(c.cesantias), alinear: "der" },
    { id: "in", titulo: "Intereses", valor: (c) => c.intereses, celda: (c) => cop(c.intereses), alinear: "der" },
    { id: "de", titulo: "Deducido", valor: (c) => c.deducido, celda: (c) => cop(c.deducido), alinear: "der" },
  ];

  return (
    <Pagina
      eyebrow='Prestaciones sociales'
      titulo='Cesantías e intereses'
      descripcion='Resultados de cesantías e intereses por unidad, área y funcionario, desde la prenómina o la nómina asentada.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => setConfirmar(true)}>
          Generar cesantías {anio}
        </Boton>
      }>
      <Tarjeta>
        <FiltroPrestacion
          anio={anio}
          unidad={unidad}
          fuente={fuente}
          unidades={unidades}
          ocupado={ocupado}
          alCambiar={(c) => {
            if (c.anio) setAnio(c.anio);
            if (c.unidad !== undefined) setUnidad(c.unidad);
            if (c.fuente) setFuente(c.fuente);
          }}
          alConsultar={consultar}
        />
      </Tarjeta>

      {(resultado && filtro) || ocupado ? null : (
        <Indicacion titulo='Consulte las cesantías'>
          Elija el año, la unidad y la fuente y pulse Consultar para ver los resultados.
        </Indicacion>
      )}
      {resultado && filtro ? (
        <>
          {totalC + totalI <= 0 ? <p className='text-sm text-muted-foreground'>No hay datos para el filtro seleccionado.</p> : null}
          <GrillaKpi columnas={3}>
            <Kpi etiqueta='Cesantías' valor={cop(totalC)} detalle={`${num(resultado.cantidadCesantias)} registros`} tono='info' />
            <Kpi etiqueta='Intereses' valor={cop(totalI)} detalle={`${num(resultado.cantidadIntereses)} registros`} tono='exito' />
            <Kpi etiqueta='Fuente' valor={filtro.fuente === "DRAFT" ? "Prenómina" : "Nómina asentada"} detalle={`Año ${filtro.anio}`} />
          </GrillaKpi>
          <Pestanas
            defecto='unidades'
            items={[
              { valor: "unidades", texto: "Por unidad", conteo: resultado.unidades.length },
              { valor: "listado", texto: "Listado", conteo: listado?.length },
            ]}>
            <PestanaContenido valor='unidades'>
              <div className='space-y-4'>
                <Tarjeta titulo='Resultados por unidad' descripcion='Seleccione el valor de cesantías o intereses para verlo por área.' sinPadding>
                  <Tabla
                    columnas={colUnidades}
                    filas={resultado.unidades}
                    clave={(u) => u.unidadId}
                    vacio='Sin resultados.'
                    pie={
                      <>
                        <CeldaPie>Total</CeldaPie>
                        <CeldaPie alinear='der'>{num(resultado.cantidadCesantias)}</CeldaPie>
                        <CeldaPie alinear='der'>{cop(totalC)}</CeldaPie>
                        <CeldaPie alinear='der'>{num(resultado.cantidadIntereses)}</CeldaPie>
                        <CeldaPie alinear='der'>{cop(totalI)}</CeldaPie>
                      </>
                    }
                  />
                </Tarjeta>
                {desglose ? (
                  <DesgloseAreas
                    concepto={desglose.concepto}
                    filtro={filtro}
                    unidad={{ id: desglose.unidad.unidadId, nombre: desglose.unidad.unidad }}
                    alCerrar={() => setDesglose(null)}
                    alElegirPersona={(p) => setPersona({ id: p.empleadoId, nombre: p.nombre, cedula: p.cedula })}
                  />
                ) : null}
              </div>
            </PestanaContenido>
            <PestanaContenido valor='listado'>
              <Tarjeta sinPadding>
                <Tabla
                  densa
                  columnas={colListado}
                  filas={listado ?? []}
                  clave={(c) => c.empleadoId}
                  buscar='Buscar funcionario'
                  exportar={`cesantias-${filtro.anio}`}
                  alSeleccionar={(c) => setPersona({ id: c.empleadoId, nombre: c.nombre, cedula: c.cedula })}
                  vacio='Sin funcionarios.'
                />
              </Tarjeta>
            </PestanaContenido>
          </Pestanas>
        </>
      ) : null}

      <DetallePrestacion tipo='C' anio={filtro?.anio ?? Number(anio)} semestre={2} empleado={persona} alCerrar={() => setPersona(null)} />
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo={`Generar cesantías ${anio}`}
        mensaje='Se generarán en prenómina las cesantías e intereses del año para los funcionarios que aplican.'
        textoAccion='Generar'
        alConfirmar={generar}
      />
    </Pagina>
  );
}
