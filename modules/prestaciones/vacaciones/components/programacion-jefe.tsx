"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineMagnifyingGlass, HiOutlineNoSymbol } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, Persona, Pill, Selector, Tabla, Tarjeta, fecha, notificar, num, type Columna } from "@/components/perseo";
import { grabarProgramacionJefeServerAction, inactivarProgramacionJefeServerAction, programacionJefeServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFilaProgramacionJefe, IProgramacionJefe } from "../models/prestacion.interface";

const ESTADOS = [
  { valor: "P", texto: "Pendientes por programar" },
  { valor: "A", texto: "Programadas" },
  { valor: "S", texto: "Inactivas" },
];

/**
 * Programación de vacaciones del jefe (informeFuncionario del PHP): el jefe indica la fecha de inicio de las
 * vacaciones pendientes de su gente; se valida la anticipación mínima y las programadas se pueden inactivar.
 */
export function ProgramacionJefe() {
  const [estado, setEstado] = React.useState("P");
  const [datos, setDatos] = React.useState<IProgramacionJefe | null>(null);
  const [fechas, setFechas] = React.useState<Record<number, string>>({});
  const [errores, setErrores] = React.useState<string[]>([]);
  const [inactivar, setInactivar] = React.useState<IFilaProgramacionJefe | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async (e = estado) => {
    setOcupado(true);
    setErrores([]);
    const r = await ejecutarAccion(() => programacionJefeServerAction(e));
    setOcupado(false);
    setDatos(r);
    setFechas({});
  };

  const grabar = async () => {
    const items = Object.entries(fechas)
      .filter(([, f]) => f)
      .map(([id, f]) => ({ empleadoId: Number(id), fechaInicio: f }));
    if (items.length === 0) return notificar("Indique la fecha de inicio de al menos un funcionario", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() => grabarProgramacionJefeServerAction(items), "Programación grabada.");
    setOcupado(false);
    // Con 400 las fechas válidas sí quedan grabadas (como el PHP): se recarga en ambos casos.
    await buscar();
    if (r) setErrores(r.errores);
  };

  const confirmarInactivar = async () => {
    const f = inactivar;
    setInactivar(null);
    if (!f) return;
    const r = await ejecutarAccion(() => inactivarProgramacionJefeServerAction(f.empleadoId, f.programacionId), "Programación inactivada.");
    if (r) void buscar();
  };

  const pendientes = estado === "P";
  const columnas: Columna<IFilaProgramacionJefe>[] = [
    ...(estado === "A" ? [{ id: "inac", titulo: "", ancho: "2.5rem", celda: (f: IFilaProgramacionJefe) => <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => setInactivar(f)} /> }] : []),
    { id: "e", titulo: "Estado", valor: (f) => f.estadoTexto, celda: (f) => <Pill tono={f.estado === "A" ? "exito" : f.estado === "S" ? "neutro" : "advertencia"}>{f.estadoTexto || f.estado}</Pill> },
    { id: "n", titulo: "Funcionario", valor: (f) => `${f.nombre} ${f.cedula}`, celda: (f) => <Persona nombre={f.nombre} detalle={`CC ${f.cedula} · ${f.cargo}`} /> },
    pendientes
      ? {
          id: "fi",
          titulo: "Fecha inicio vacaciones",
          celda: (f: IFilaProgramacionJefe) => <Entrada aria-label={`Inicio de ${f.nombre}`} type='date' className='h-8 w-36' value={fechas[f.empleadoId] ?? ""} onChange={(e) => setFechas((x) => ({ ...x, [f.empleadoId]: e.target.value }))} />,
        }
      : { id: "fi", titulo: "Fecha inicio vacaciones", valor: (f: IFilaProgramacionJefe) => f.fechaInicio, celda: (f: IFilaProgramacionJefe) => fecha(f.fechaInicio) },
    { id: "a", titulo: "Área", valor: (f) => f.area },
    { id: "ic", titulo: "Ini. contrato", valor: (f) => f.inicioContrato, celda: (f) => fecha(f.inicioContrato) },
    { id: "ud", titulo: "Último disfrute", valor: (f) => f.inicioUltimoDisfrute, celda: (f) => (f.inicioUltimoDisfrute ? `${fecha(f.inicioUltimoDisfrute)} – ${fecha(f.finUltimoDisfrute)}` : "—") },
    { id: "up", titulo: "Último periodo", valor: (f) => f.inicioPeriodo, celda: (f) => `${fecha(f.inicioPeriodo)} – ${fecha(f.finPeriodo)}` },
    { id: "dp", titulo: "Días pend.", valor: (f) => f.diasPendientes, celda: (f) => num(f.diasPendientes), alinear: "der" },
    { id: "p", titulo: "Periodos", valor: (f) => f.periodos, celda: (f) => num(f.periodos), alinear: "der" },
    ...(!pendientes ? [{ id: "u", titulo: "Programó", valor: (f: IFilaProgramacionJefe) => `${f.creadoPor} ${f.creadoEn}`, celda: (f: IFilaProgramacionJefe) => <span className='text-xs'>{f.creadoPor}<br />{f.creadoEn.replace("T", " ").slice(0, 16)}</span> }] : []),
  ];

  return (
    <Tarjeta
      titulo='Programación del jefe'
      descripcion={datos ? `Alcance: ${datos.alcance || "área"} · anticipación mínima ${datos.diasMinimos} días` : "Vacaciones de los funcionarios a cargo."}
      sinPadding
      acciones={
        pendientes && datos ? (
          <Boton variante='primario' icono={HiOutlineCheck} onClick={grabar} disabled={ocupado}>
            Grabar
          </Boton>
        ) : null
      }>
      <div className='flex flex-wrap items-end gap-3 border-b p-4'>
        <Campo etiqueta='Estado' htmlFor='pj-est' className='w-60'>
          <Selector id='pj-est' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={ESTADOS} />
        </Campo>
        <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={() => void buscar()} disabled={ocupado}>
          Buscar
        </Boton>
      </div>
      {errores.length ? (
        <Aviso tono='advertencia' titulo='Algunas fechas no se grabaron' className='m-4'>
          <ul className='list-disc pl-5'>
            {errores.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Aviso>
      ) : null}
      {datos ? <Tabla densa columnas={columnas} filas={datos.filas} clave={(f) => `${f.empleadoId}-${f.programacionId}`} buscar='Buscar funcionario' exportar='programacion-vacaciones' porPagina={25} vacio='Sin funcionarios.' /> : null}
      <Confirmar abierto={inactivar !== null} alCambiar={(v) => !v && setInactivar(null)} titulo='Inactivar programación' mensaje={`¿Inactivar la programación de ${inactivar?.nombre ?? ""}?`} textoAccion='Inactivar' variante='peligro' alConfirmar={confirmarInactivar} />
    </Tarjeta>
  );
}
