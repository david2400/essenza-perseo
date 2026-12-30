"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Boton, Campo, Entrada, Persona, SeleccionMultiple, Selector, Tabla, Tarjeta, fecha, notificar, num, type Columna } from "@/components/perseo";
import { fechaFinVacacionesServerAction, grabarVacacionesServerAction, pendientesVacacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { BuscadorEmpleado } from "./buscador";
import type { IEmpleadoVacaciones, IPendienteVacaciones, OperadorPeriodos } from "../models/prestacion.interface";
import { hoyColombia } from "@/components/perseo/formato";

type Edicion = { dias: string; inicio: string; fin: string; diasReales: number | null; tipo: "" | "DAYS" | "MONEY" };
const OPERADORES = ["<", "<=", "=", ">=", ">"].map((o) => ({ valor: o, texto: o }));
const primerDiaMes = () => `${hoyColombia().slice(0, 7)}-01`;

/**
 * Vacaciones pendientes (pestaña 1 del PHP): se filtra por funcionario o unidades y periodos; por cada fila se
 * fijan días (máximo los disponibles), inicio y tipo (días o pago) y se calcula la fecha fin con días hábiles.
 */
export function PendientesVacaciones({ unidades, empleados, alGrabar }: { unidades: { valor: string; texto: string }[]; empleados: IEmpleadoVacaciones[]; alGrabar: () => void }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoVacaciones | null>(null);
  const [uni, setUni] = React.useState<string[]>([]);
  const [operador, setOperador] = React.useState<OperadorPeriodos>(">=");
  const [periodos, setPeriodos] = React.useState("");
  const [hasta, setHasta] = React.useState(hoyColombia());
  const [filas, setFilas] = React.useState<IPendienteVacaciones[] | null>(null);
  const [ed, setEd] = React.useState<Record<number, Edicion>>({});
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async () => {
    if (!empleado && uni.length === 0) return notificar("Debe seleccionar mínimo un filtro", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() =>
      pendientesVacacionesServerAction({ hasta, empleadoId: empleado?.id ?? null, unidades: uni.map(Number), periodos: periodos === "" ? null : Number(periodos), operador }),
    );
    setOcupado(false);
    setFilas(r ?? []);
    setEd(Object.fromEntries((r ?? []).map((p) => [p.empleadoId, { dias: String(Math.max(0, p.dias)), inicio: primerDiaMes(), fin: "", diasReales: null, tipo: "" }])));
  };

  const recalcular = async (p: IPendienteVacaciones, cambio: Partial<Edicion>) => {
    const actual = { ...ed[p.empleadoId]!, ...cambio };
    const dias = Number(actual.dias || 0);
    if (dias > p.dias) {
      notificar(`Maximo ${p.dias} días`, "error");
      return;
    }
    setEd((x) => ({ ...x, [p.empleadoId]: { ...actual, fin: "", diasReales: null } }));
    if (!actual.inicio || dias <= 0) return;
    const r = await ejecutarAccion(() => fechaFinVacacionesServerAction(p.empleadoId, actual.inicio, dias));
    if (r) setEd((x) => ({ ...x, [p.empleadoId]: { ...x[p.empleadoId]!, fin: r.fechaFin, diasReales: r.dias } }));
  };

  const elegidas = (filas ?? []).filter((p) => ed[p.empleadoId]?.tipo);
  const grabar = async () => {
    if (elegidas.length === 0) return notificar("Debe seleccionar mínimo un registro", "error");
    const sinFin = elegidas.find((p) => !ed[p.empleadoId]?.fin);
    if (sinFin) return notificar(`Falta calcular la fecha fin de ${sinFin.nombre}`, "error");
    setOcupado(true);
    const r = await ejecutarAccion(() =>
      grabarVacacionesServerAction(elegidas.map((p) => ({ empleadoId: p.empleadoId, tipo: ed[p.empleadoId]!.tipo as "DAYS" | "MONEY", inicio: ed[p.empleadoId]!.inicio, fin: ed[p.empleadoId]!.fin, dias: Number(ed[p.empleadoId]!.dias) }))),
    );
    setOcupado(false);
    if (r) {
      notificar(r);
      alGrabar();
      void buscar();
    }
  };

  const columnas: Columna<IPendienteVacaciones>[] = [
    { id: "est", titulo: "Estado", valor: (p) => p.estado },
    { id: "n", titulo: "Funcionario", valor: (p) => `${p.nombre} ${p.cedula}`, celda: (p) => <Persona nombre={p.nombre} detalle={`CC ${p.cedula} · ${p.cargo}`} />, fija: true },
    { id: "u", titulo: "Unidad / área", valor: (p) => `${p.unidad} ${p.area}`, celda: (p) => <span className='text-xs'>{p.unidad}<br />{p.area}</span> },
    { id: "ic", titulo: "Ini. contrato", valor: (p) => p.inicioContrato, celda: (p) => fecha(p.inicioContrato) },
    { id: "per", titulo: "Último periodo", valor: (p) => p.finUltimoPeriodo, celda: (p) => <span className='text-xs'>{fecha(p.inicioUltimoPeriodo)}<br />{fecha(p.finUltimoPeriodo)}</span> },
    { id: "pp", titulo: "P. pendientes", valor: (p) => p.periodos, celda: (p) => num(p.periodos), alinear: "der" },
    { id: "dp", titulo: "Días P.", valor: (p) => p.diasPendientes, celda: (p) => num(p.diasPendientes), alinear: "der" },
    {
      id: "dias",
      titulo: "Días",
      celda: (p) => <Entrada aria-label={`Días para ${p.nombre}`} type='number' min={0} max={p.dias} title={`Máximo ${p.dias} días`} className='h-8 w-16' value={ed[p.empleadoId]?.dias ?? ""} onChange={(e) => void recalcular(p, { dias: e.target.value })} />,
    },
    { id: "ini", titulo: "Inicio", celda: (p) => <Entrada aria-label={`Inicio para ${p.nombre}`} type='date' className='h-8 w-36' value={ed[p.empleadoId]?.inicio ?? ""} onChange={(e) => void recalcular(p, { inicio: e.target.value })} /> },
    { id: "fin", titulo: "Fin", valor: (p) => ed[p.empleadoId]?.fin ?? "", celda: (p) => fecha(ed[p.empleadoId]?.fin) },
    { id: "real", titulo: "# Días", valor: (p) => ed[p.empleadoId]?.diasReales ?? "", celda: (p) => num(ed[p.empleadoId]?.diasReales ?? null), alinear: "der" },
    {
      id: "tipo",
      titulo: "Tipo",
      celda: (p) => (
        <Selector
          aria-label={`Tipo para ${p.nombre}`}
          className='h-8 w-28'
          vacio='—'
          value={ed[p.empleadoId]?.tipo ?? ""}
          onChange={(e) => setEd((x) => ({ ...x, [p.empleadoId]: { ...x[p.empleadoId]!, tipo: e.target.value as Edicion["tipo"] } }))}
          opciones={[{ valor: "DAYS", texto: "En días" }, { valor: "MONEY", texto: "Pagas" }]}
        />
      ),
    },
  ];

  return (
    <Tarjeta titulo='Vacaciones pendientes' descripcion='Elija el tipo (en días o pagas) en las filas que va a grabar.' sinPadding>
      <div className='grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_7rem_7rem_10rem_auto] lg:items-end'>
        <Campo etiqueta='Funcionario' htmlFor='vp-emp'>
          <BuscadorEmpleado id='vp-emp' empleados={empleados} alElegir={setEmpleado} />
        </Campo>
        <Campo etiqueta='Unidades' htmlFor='vp-uni'>
          <SeleccionMultiple id='vp-uni' buscar opciones={unidades} valor={uni} alCambiar={setUni} />
        </Campo>
        <Campo etiqueta='Operador' htmlFor='vp-op'>
          <Selector id='vp-op' value={operador} onChange={(e) => setOperador(e.target.value as OperadorPeriodos)} opciones={OPERADORES} />
        </Campo>
        <Campo etiqueta='Periodos' htmlFor='vp-per'>
          <Entrada id='vp-per' type='number' min={0} step='any' value={periodos} onChange={(e) => setPeriodos(e.target.value)} />
        </Campo>
        <Campo etiqueta='Hasta' requerido htmlFor='vp-hasta'>
          <Entrada id='vp-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </Campo>
        <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={buscar} disabled={ocupado}>
          Buscar
        </Boton>
      </div>
      {filas ? (
        <>
          <Tabla densa columnas={columnas} filas={filas} clave={(p) => p.empleadoId} buscar='Buscar funcionario' exportar='vacaciones-pendientes' porPagina={25} vacio='Sin vacaciones pendientes.' />
          <div className='flex justify-end border-t p-4'>
            <Boton variante='primario' icono={HiOutlineCheck} onClick={grabar} disabled={ocupado || elegidas.length === 0}>
              Grabar registro ({elegidas.length})
            </Boton>
          </div>
        </>
      ) : (
        <p className='p-4 text-sm text-muted-foreground'>Busque por funcionario o por unidades.</p>
      )}
    </Tarjeta>
  );
}
