"use client";

import * as React from "react";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
import { Boton, CeldaPie, Confirmar, GrillaKpi, Kpi, Pagina, Persona, PestanaContenido, Pestanas, Tabla, Tarjeta, cop, fecha, num, type Columna, Indicacion } from "@/components/perseo";
import { generarPrimasServerAction } from "@/app/[locale]/(protected)/prestaciones/primas/actions";
import { listadoPrestacionServerAction, pendientesPrimaServerAction, resultadoPrimasServerAction } from "@/app/[locale]/(protected)/prestaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { DesgloseAreas, DetallePrestacion, FiltroPrestacion } from "@/modules/prestaciones/consultas";
import { Bonificaciones } from "./bonificaciones";
import type { FuentePrestacion, IFilaListadoPrestacion, IFiltroPrestacion, IPendientePrima, IResultadoPrimas, IUnidadPrima } from "../models/prestacion.interface";

/**
 * Primas (CesantiasYPrimas::primas del PHP): resultados del semestre por unidad, pendientes por unidad, desglose
 * por área y persona, detallado, listado, primas extralegales y quinquenios.
 */
export function PrimasManager({ demo = true, unidades }: { demo?: boolean; unidades: { valor: string; texto: string }[] }) {
  const hoy = new Date();
  const [anio, setAnio] = React.useState(String(hoy.getFullYear()));
  const [semestre, setSemestre] = React.useState(hoy.getMonth() < 6 ? "1" : "2");
  const [unidad, setUnidad] = React.useState("");
  const [fuente, setFuente] = React.useState<FuentePrestacion>("DRAFT");
  const [filtro, setFiltro] = React.useState<IFiltroPrestacion | null>(null);
  const [resultado, setResultado] = React.useState<IResultadoPrimas | null>(null);
  const [listado, setListado] = React.useState<IFilaListadoPrestacion[] | null>(null);
  const [desglose, setDesglose] = React.useState<IUnidadPrima | null>(null);
  const [pendientes, setPendientes] = React.useState<{ unidad: string; filas: IPendientePrima[] | null } | null>(null);
  const [persona, setPersona] = React.useState<{ id: number; nombre: string; cedula: string } | null>(null);
  const [confirmar, setConfirmar] = React.useState(false);
  const [ocupado, setOcupado] = React.useState(false);

  const consultar = async () => {
    const f: IFiltroPrestacion = { anio: Number(anio), semestre: Number(semestre), unidadId: unidad ? Number(unidad) : null, fuente };
    setOcupado(true);
    setDesglose(null);
    setPendientes(null);
    const [r, l] = await Promise.all([ejecutarAccion(() => resultadoPrimasServerAction(f)), ejecutarAccion(() => listadoPrestacionServerAction("P", f))]);
    setOcupado(false);
    setFiltro(f);
    setResultado(r);
    setListado(l);
  };

  const verPendientes = async (u: { unidadId: number; unidad: string }) => {
    if (!filtro) return;
    setPendientes({ unidad: u.unidad, filas: null });
    const r = await ejecutarAccion(() => pendientesPrimaServerAction(filtro.anio, filtro.semestre ?? 2, u.unidadId));
    setPendientes({ unidad: u.unidad, filas: r ?? [] });
  };

  const generar = async () => {
    setConfirmar(false);
    const r = await ejecutarAccion(() => generarPrimasServerAction(Number(anio), Number(semestre)), "Primas del semestre generadas.");
    if (r) void consultar();
  };

  const pendientesDe = (id: number) => resultado?.pendientes.find((p) => p.unidadId === id)?.cantidad ?? 0;
  const colUnidades: Columna<IUnidadPrima>[] = [
    { id: "uni", titulo: "Unidad", valor: (u) => u.unidad },
    { id: "n", titulo: "Registros", valor: (u) => u.cantidad, celda: (u) => num(u.cantidad), alinear: "der" },
    {
      id: "val",
      titulo: "Prima",
      valor: (u) => u.valor,
      alinear: "der",
      celda: (u) => (
        <button type='button' className='font-semibold text-primary hover:underline' onClick={() => setDesglose(u)}>
          {cop(u.valor)}
        </button>
      ),
    },
    {
      id: "pen",
      titulo: "Sin prima",
      valor: (u) => pendientesDe(u.unidadId),
      alinear: "der",
      celda: (u) =>
        pendientesDe(u.unidadId) > 0 ? (
          <button type='button' className='font-medium text-destructive hover:underline' onClick={() => void verPendientes(u)}>
            {num(pendientesDe(u.unidadId))}
          </button>
        ) : (
          "0"
        ),
    },
  ];
  const colPendientes: Columna<IPendientePrima>[] = [
    { id: "n", titulo: "Funcionario", valor: (p) => `${p.nombre} ${p.cedula}`, celda: (p) => <Persona nombre={p.nombre} detalle={`CC ${p.cedula}`} /> },
    { id: "tc", titulo: "Contrato", valor: (p) => p.tipoContrato },
    { id: "ic", titulo: "Inicio", valor: (p) => p.inicioContrato, celda: (p) => fecha(p.inicioContrato) },
    { id: "fc", titulo: "Fin", valor: (p) => p.finContrato, celda: (p) => fecha(p.finContrato) },
    { id: "s", titulo: "Salario", valor: (p) => p.salario, celda: (p) => cop(p.salario), alinear: "der" },
    { id: "up", titulo: "Último periodo", valor: (p) => p.finUltimoPeriodo, celda: (p) => `${fecha(p.inicioUltimoPeriodo)} – ${fecha(p.finUltimoPeriodo)}` },
  ];
  const colListado: Columna<IFilaListadoPrestacion>[] = [
    { id: "n", titulo: "Funcionario", valor: (c) => `${c.nombre} ${c.cedula}`, celda: (c) => <Persona nombre={c.nombre} detalle={`CC ${c.cedula}`} />, fija: true },
    { id: "u", titulo: "Unidad", valor: (c) => c.unidad },
    { id: "a", titulo: "Área", valor: (c) => c.area },
    { id: "car", titulo: "Cargo", valor: (c) => c.cargo },
    { id: "i", titulo: "Ini. contrato", valor: (c) => c.inicioContrato, celda: (c) => fecha(c.inicioContrato) },
    { id: "s", titulo: "Salario", valor: (c) => c.salario, celda: (c) => cop(c.salario), alinear: "der" },
    { id: "d", titulo: "Días", valor: (c) => c.cantidad, celda: (c) => num(c.cantidad), alinear: "der" },
    { id: "dev", titulo: "Devengado", valor: (c) => c.devengado, celda: (c) => cop(c.devengado), alinear: "der" },
    { id: "ded", titulo: "Deducido", valor: (c) => c.deducido, celda: (c) => cop(c.deducido), alinear: "der" },
    { id: "net", titulo: "Neto", valor: (c) => c.devengado - c.deducido, celda: (c) => <span className='font-semibold'>{cop(c.devengado - c.deducido)}</span>, alinear: "der" },
  ];

  return (
    <Pagina
      eyebrow='Prestaciones sociales'
      titulo='Primas y quinquenios'
      descripcion='Prima de servicios del semestre por unidad, área y funcionario; primas extralegales y quinquenios.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlineCog6Tooth} onClick={() => setConfirmar(true)}>
          Generar primas
        </Boton>
      }>
      <Pestanas
        defecto='servicios'
        items={[
          { valor: "servicios", texto: "Prima de servicios" },
          { valor: "extralegal", texto: "Prima extralegal" },
          { valor: "quinquenios", texto: "Quinquenios" },
        ]}>
        <PestanaContenido valor='servicios'>
          <div className='space-y-4'>
            <Tarjeta>
              <FiltroPrestacion
                anio={anio}
                semestre={semestre}
                unidad={unidad}
                fuente={fuente}
                unidades={unidades}
                ocupado={ocupado}
                alCambiar={(c) => {
                  if (c.anio) setAnio(c.anio);
                  if (c.semestre) setSemestre(c.semestre);
                  if (c.unidad !== undefined) setUnidad(c.unidad);
                  if (c.fuente) setFuente(c.fuente);
                }}
                alConsultar={consultar}
              />
            </Tarjeta>
            {(resultado && filtro) || ocupado ? null : (
              <Indicacion titulo='Consulte la prima'>
                Elija el año, el semestre, la unidad y la fuente y pulse Consultar para ver los resultados.
              </Indicacion>
            )}
            {resultado && filtro ? (
              <>
                <GrillaKpi columnas={3}>
                  <Kpi etiqueta='Prima del semestre' valor={cop(resultado.total)} detalle={`${num(resultado.cantidad)} registros`} tono='info' />
                  <Kpi etiqueta='Sin prima' valor={num(resultado.pendientes.reduce((s, p) => s + p.cantidad, 0))} detalle='Funcionarios con contrato sin prima' tono='advertencia' />
                  <Kpi etiqueta='Fuente' valor={filtro.fuente === "DRAFT" ? "Prenómina" : "Nómina asentada"} detalle={`${filtro.anio} · semestre ${filtro.semestre}`} />
                </GrillaKpi>
                <Pestanas
                  variante='segmentos'
                  defecto='unidades'
                  items={[
                    { valor: "unidades", texto: "Por unidad", conteo: resultado.unidades.length },
                    { valor: "listado", texto: "Listado", conteo: listado?.length },
                  ]}>
                  <PestanaContenido valor='unidades'>
                    <div className='space-y-4'>
                      <Tarjeta titulo='Resultados por unidad' descripcion='Seleccione la prima para verla por área, o "Sin prima" para ver los pendientes.' sinPadding>
                        <Tabla
                          columnas={colUnidades}
                          filas={resultado.unidades}
                          clave={(u) => u.unidadId}
                          vacio='Sin resultados.'
                          pie={
                            <>
                              <CeldaPie>Total</CeldaPie>
                              <CeldaPie alinear='der'>{num(resultado.cantidad)}</CeldaPie>
                              <CeldaPie alinear='der'>{cop(resultado.total)}</CeldaPie>
                              <CeldaPie alinear='der'>{num(resultado.pendientes.reduce((s, p) => s + p.cantidad, 0))}</CeldaPie>
                            </>
                          }
                        />
                      </Tarjeta>
                      {pendientes ? (
                        <Tarjeta
                          titulo={`Sin prima · ${pendientes.unidad}`}
                          sinPadding
                          acciones={
                            <Boton variante='fantasma' onClick={() => setPendientes(null)}>
                              Cerrar
                            </Boton>
                          }>
                          <Tabla columnas={colPendientes} filas={pendientes.filas ?? []} clave={(p) => p.empleadoId} exportar='primas-pendientes' vacio={pendientes.filas ? "Sin pendientes." : "Cargando…"} />
                        </Tarjeta>
                      ) : null}
                      {desglose ? (
                        <DesgloseAreas
                          concepto='PREMIUM'
                          filtro={filtro}
                          unidad={{ id: desglose.unidadId, nombre: desglose.unidad }}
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
                        exportar={`primas-${filtro.anio}-${filtro.semestre}`}
                        alSeleccionar={(c) => setPersona({ id: c.empleadoId, nombre: c.nombre, cedula: c.cedula })}
                        vacio='Sin funcionarios.'
                      />
                    </Tarjeta>
                  </PestanaContenido>
                </Pestanas>
              </>
            ) : null}
          </div>
        </PestanaContenido>
        <PestanaContenido valor='extralegal'>
          <Bonificaciones clase='extralegal' />
        </PestanaContenido>
        <PestanaContenido valor='quinquenios'>
          <Bonificaciones clase='quinquenio' />
        </PestanaContenido>
      </Pestanas>

      <DetallePrestacion tipo='P' anio={filtro?.anio ?? Number(anio)} semestre={filtro?.semestre ?? Number(semestre)} empleado={persona} alCerrar={() => setPersona(null)} />
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Generar primas del semestre'
        mensaje={`Se generarán en prenómina las primas de ${anio}, semestre ${semestre}, para los funcionarios que aplican.`}
        textoAccion='Generar'
        alConfirmar={generar}
      />
    </Pagina>
  );
}
