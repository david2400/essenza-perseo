"use client";

import * as React from "react";
import { HiOutlineCalculator, HiOutlineCheck, HiOutlineListBullet } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Datos, Entrada, GrillaKpi, Kpi, Pagina, PanelLateral, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, fecha, num, type Columna, type Tono, Indicacion } from "@/components/perseo";
import {
  compensacionVacacionesServerAction,
  consolidarCesantiasServerAction,
  disfruteVacacionesServerAction,
  liquidarCesantiasRetiroServerAction,
  liquidarIndemnizacionServerAction,
  liquidarPrimaRetiroServerAction,
  liquidarPrimaServerAction,
  movimientosCesantiasServerAction,
  movimientosVacacionesServerAction,
  saldosContratoServerAction,
} from "@/app/[locale]/(protected)/prestaciones/saldos/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IEmpleadoSaldo, IMovimientoSaldo, IPrimaLiquidada, ISaldoCesantias, ISaldosContrato } from "../models/saldos.interface";
import { hoyColombia } from "@/components/perseo/formato";

const ESTADO_CES: Record<string, { texto: string; tono: Tono }> = {
  ABIERTO: { texto: "Acumulando", tono: "advertencia" },
  CONSOLIDADO: { texto: "Consolidado", tono: "exito" },
  LIQUIDADO_RETIRO: { texto: "Liquidado por retiro", tono: "neutro" },
};
const MOVIMIENTO: Record<string, string> = {
  PROVISION_MENSUAL: "Provisión mensual",
  INTERES_MENSUAL: "Interés mensual",
  CONSOLIDACION_ANUAL: "Consolidación anual",
  INTERES_PAGADO_CONSOLIDACION: "Interés pagado en consolidación",
  LIQUIDACION_RETIRO: "Liquidación por retiro",
  INTERES_LIQUIDACION_RETIRO: "Interés liquidado por retiro",
  CAUSACION_MENSUAL: "Causación mensual",
  DISFRUTE: "Disfrute",
  COMPENSACION_DINERO: "Compensación en dinero",
};
const hoy = hoyColombia;
type Accion = { titulo: string; mensaje: string; ejecutar: () => Promise<unknown | null> } | null;

/** Saldos de prestaciones por contrato que acumula el motor de nómina (prima, cesantías, vacaciones, indemnización). */
export function SaldosManager({ demo = true, empleados }: { demo?: boolean; empleados: IEmpleadoSaldo[] }) {
  const [empleado, setEmpleado] = React.useState<IEmpleadoSaldo | null>(null);
  const [datos, setDatos] = React.useState<ISaldosContrato | null>(null);
  const [movs, setMovs] = React.useState<{ titulo: string; filas: IMovimientoSaldo[]; dias: boolean } | null>(null);
  const [accion, setAccion] = React.useState<Accion>(null);

  const cargar = React.useCallback(async (e: IEmpleadoSaldo | null) => {
    setDatos(null);
    if (e) setDatos(await ejecutarAccion(() => saldosContratoServerAction(e.id)));
  }, []);
  const recargar = () => cargar(empleado);
  const confirmar = async () => {
    if (!accion) return;
    const r = await accion.ejecutar();
    setAccion(null);
    if (r !== null) await recargar();
  };

  return (
    <Pagina eyebrow='Prestaciones' titulo='Saldos de prestaciones por contrato' descripcion='Prima, cesantías, vacaciones e indemnización que acumula la liquidación de nómina sobre el contrato vigente.' demo={demo}>
      <Tarjeta titulo='Funcionario'>
        <div className='max-w-xl'>
          <BuscadorEmpleado
            id='sp-emp'
            empleados={empleados}
            alElegir={(e) => {
              setEmpleado(e);
              void cargar(e);
            }}
          />
        </div>
      </Tarjeta>
      {empleado ? null : (
        <Indicacion titulo='Seleccione un funcionario'>
          Busque por cédula o nombre para ver los saldos de su contrato vigente.
        </Indicacion>
      )}
      {datos ? (
        <>
          <GrillaKpi columnas={4}>
            <Kpi etiqueta='Contrato vigente' valor={String(datos.contrato.id)} detalle={datos.contrato.inicio ? `Desde ${fecha(datos.contrato.inicio)}` : undefined} />
            <Kpi etiqueta='Cesantías acumuladas' valor={cop(datos.cesantias.filter((c) => c.estado === "ABIERTO").reduce((s, c) => s + c.cesantias, 0))} />
            <Kpi etiqueta='Intereses acumulados' valor={cop(datos.cesantias.filter((c) => c.estado === "ABIERTO").reduce((s, c) => s + c.intereses, 0))} />
            <Kpi etiqueta='Días de vacaciones causados' valor={datos.vacaciones ? num(datos.vacaciones.diasCausados) : "—"} />
          </GrillaKpi>
          <Pestanas
            defecto='prima'
            items={[
              { valor: "prima", texto: "Prima" },
              { valor: "cesantias", texto: "Cesantías" },
              { valor: "vacaciones", texto: "Vacaciones" },
              { valor: "indemnizacion", texto: "Indemnización" },
            ]}>
            <PestanaContenido valor='prima'>
              <Prima datos={datos} pedir={setAccion} />
            </PestanaContenido>
            <PestanaContenido valor='cesantias'>
              <Cesantias datos={datos} pedir={setAccion} verMovimientos={(c) => void ejecutarAccion(() => movimientosCesantiasServerAction(c.id)).then((f) => f && setMovs({ titulo: `Cesantías ${c.anio}`, filas: f, dias: false }))} />
            </PestanaContenido>
            <PestanaContenido valor='vacaciones'>
              <Vacaciones datos={datos} alCambiar={recargar} verMovimientos={(id) => void ejecutarAccion(() => movimientosVacacionesServerAction(id)).then((f) => f && setMovs({ titulo: "Vacaciones", filas: f, dias: true }))} />
            </PestanaContenido>
            <PestanaContenido valor='indemnizacion'>
              <Indemnizacion datos={datos} pedir={setAccion} />
            </PestanaContenido>
          </Pestanas>
        </>
      ) : null}
      <PanelLateral abierto={!!movs} alCambiar={(v) => !v && setMovs(null)} titulo={`Movimientos · ${movs?.titulo ?? ""}`} ancho='xl'>
        {movs ? (
          <Tabla
            densa
            clave={(m) => m.id}
            filas={movs.filas}
            vacio='Sin movimientos.'
            columnas={[
              { id: "f", titulo: "Fecha", valor: (m) => m.fecha, celda: (m) => fecha(m.fecha.slice(0, 10)) },
              { id: "t", titulo: "Tipo", valor: (m) => MOVIMIENTO[m.tipo] ?? m.tipo },
              { id: "p", titulo: "Periodo", valor: (m) => m.periodoId ?? "", celda: (m) => m.periodoId ?? "—" },
              ...(movs.dias ? [{ id: "d", titulo: "Días", valor: (m: IMovimientoSaldo) => m.dias ?? "", alinear: "der" as const }, { id: "r", titulo: "Desde – hasta", valor: (m: IMovimientoSaldo) => m.desde, celda: (m: IMovimientoSaldo) => (m.desde ? `${fecha(m.desde)} – ${fecha(m.hasta)}` : "—") }] : []),
              { id: "v", titulo: "Valor", valor: (m) => m.valor, celda: (m) => cop(m.valor), alinear: "der" },
              { id: "n", titulo: "Nota", valor: (m) => m.nota || m.referencia },
            ]}
          />
        ) : null}
      </PanelLateral>
      <Confirmar abierto={!!accion} alCambiar={(v) => !v && setAccion(null)} titulo={accion?.titulo ?? ""} mensaje={accion?.mensaje ?? ""} textoAccion='Liquidar' alConfirmar={confirmar} />
    </Pagina>
  );
}

function Prima({ datos, pedir }: { datos: ISaldosContrato; pedir: (a: Accion) => void }) {
  const actual = new Date().getFullYear();
  const [anio, setAnio] = React.useState(String(actual));
  const [semestre, setSemestre] = React.useState(new Date().getMonth() < 6 ? "1" : "2");
  const c = datos.contrato.id;
  const columnas: Columna<IPrimaLiquidada>[] = [
    { id: "p", titulo: "Periodo", valor: (p) => `${p.anio}-${p.semestre}`, celda: (p) => `${p.anio} · semestre ${p.semestre}` },
    { id: "r", titulo: "Desde – hasta", valor: (p) => p.desde, celda: (p) => `${fecha(p.desde)} – ${fecha(p.hasta)}` },
    { id: "d", titulo: "Días", valor: (p) => p.dias, alinear: "der" },
    { id: "b", titulo: "Base promedio", valor: (p) => p.basePromedio, celda: (p) => cop(p.basePromedio), alinear: "der" },
    { id: "v", titulo: "Valor", valor: (p) => p.valor, celda: (p) => <span className='font-medium text-foreground'>{cop(p.valor)}</span>, alinear: "der" },
    { id: "l", titulo: "Liquidada", valor: (p) => p.liquidadaEn, celda: (p) => fecha(p.liquidadaEn.slice(0, 10)) },
  ];
  return (
    <Tarjeta
      titulo='Primas liquidadas'
      sinPadding
      acciones={
        <div className='flex flex-wrap items-end gap-2'>
          <Campo etiqueta='Año' htmlFor='pr-anio'>
            <Selector id='pr-anio' opciones={[actual, actual - 1].map(String)} value={anio} onChange={(e) => setAnio(e.target.value)} />
          </Campo>
          <Campo etiqueta='Semestre' htmlFor='pr-sem'>
            <Selector id='pr-sem' opciones={["1", "2"]} value={semestre} onChange={(e) => setSemestre(e.target.value)} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineCalculator} onClick={() => pedir({ titulo: "Liquidar prima", mensaje: `Se liquidará la prima del semestre ${semestre} de ${anio} para el contrato ${c}.`, ejecutar: () => ejecutarAccion(() => liquidarPrimaServerAction(c, Number(anio), Number(semestre)), "Prima liquidada.") })}>
            Liquidar prima
          </Boton>
          <Boton onClick={() => pedir({ titulo: "Liquidar prima por retiro", mensaje: "Se liquida la prima proporcional a la fecha de terminación del contrato.", ejecutar: () => ejecutarAccion(() => liquidarPrimaRetiroServerAction(c), "Prima por retiro liquidada.") })}>Por retiro</Boton>
        </div>
      }>
      <Tabla densa columnas={columnas} filas={datos.primas} clave={(p) => p.id} vacio='El contrato no tiene primas liquidadas.' />
    </Tarjeta>
  );
}

function Cesantias({ datos, pedir, verMovimientos }: { datos: ISaldosContrato; pedir: (a: Accion) => void; verMovimientos: (c: ISaldoCesantias) => void }) {
  const [fechaAccion, setFechaAccion] = React.useState(hoy());
  const c = datos.contrato.id;
  const columnas: Columna<ISaldoCesantias>[] = [
    { id: "a", titulo: "Año", valor: (s) => s.anio },
    { id: "c", titulo: "Cesantías", valor: (s) => s.cesantias, celda: (s) => cop(s.cesantias), alinear: "der" },
    { id: "i", titulo: "Intereses", valor: (s) => s.intereses, celda: (s) => cop(s.intereses), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (s) => s.estado, celda: (s) => <Pill tono={ESTADO_CES[s.estado]?.tono ?? "neutro"}>{ESTADO_CES[s.estado]?.texto ?? s.estado}</Pill> },
    { id: "l", titulo: "Liquidado", valor: (s) => s.liquidadoEn, celda: (s) => (s.liquidadoEn ? `${fecha(s.liquidadoEn)} · ${cop(s.cesantiasLiquidadas + s.interesesLiquidados)}` : "—") },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (s) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlineListBullet} etiqueta='Movimientos' onClick={() => verMovimientos(s)} />
          {s.estado === "ABIERTO" ? (
            <>
              <Boton tamano='sm' onClick={() => pedir({ titulo: `Consolidar cesantías ${s.anio}`, mensaje: `Consignación anual al fondo con fecha ${fecha(fechaAccion)}.`, ejecutar: () => ejecutarAccion(() => consolidarCesantiasServerAction(c, s.anio, fechaAccion), "Cesantías consolidadas.") })}>
                Consolidar
              </Boton>
              <Boton tamano='sm' onClick={() => pedir({ titulo: `Liquidar cesantías ${s.anio} por retiro`, mensaje: `Liquidación definitiva con fecha de terminación ${fecha(fechaAccion)}.`, ejecutar: () => ejecutarAccion(() => liquidarCesantiasRetiroServerAction(c, s.anio, fechaAccion), "Cesantías liquidadas por retiro.") })}>
                Por retiro
              </Boton>
            </>
          ) : null}
        </div>
      ),
    },
  ];
  return (
    <Tarjeta
      titulo='Saldos anuales de cesantías'
      descripcion='La liquidación de nómina provisiona cada mes cesantías e intereses sobre el saldo abierto.'
      sinPadding
      acciones={
        <Campo etiqueta='Fecha de consolidación o retiro' htmlFor='ce-fecha'>
          <Entrada id='ce-fecha' type='date' value={fechaAccion} onChange={(e) => setFechaAccion(e.target.value)} />
        </Campo>
      }>
      <Tabla densa columnas={columnas} filas={datos.cesantias} clave={(s) => s.id} vacio='El contrato no tiene saldos de cesantías.' />
    </Tarjeta>
  );
}

function Vacaciones({ datos, alCambiar, verMovimientos }: { datos: ISaldosContrato; alCambiar: () => void; verMovimientos: (id: number) => void }) {
  const [disf, setDisf] = React.useState({ desde: "", hasta: "", dias: "" });
  const [comp, setComp] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);
  const v = datos.vacaciones;
  const c = datos.contrato.id;
  if (!v) return <Aviso tono='info'>El contrato todavía no tiene saldo de vacaciones: se crea con la primera causación de la nómina.</Aviso>;
  const correr = async (fn: () => Promise<unknown | null>) => {
    setOcupado(true);
    const r = await fn();
    setOcupado(false);
    if (r !== null) alCambiar();
  };
  return (
    <div className='grid gap-4 lg:grid-cols-3'>
      <Tarjeta titulo='Saldo' acciones={<BotonIcono icono={HiOutlineListBullet} etiqueta='Movimientos' onClick={() => verMovimientos(v.id)} />}>
        <Datos columnas={2} items={[{ etiqueta: "Días causados", valor: num(v.diasCausados) }, { etiqueta: "Última causación (periodo)", valor: v.ultimoPeriodoId ?? "—" }]} />
        <p className='mt-3 text-xs text-muted-foreground'>15 días hábiles por cada 360 días trabajados (art. 186 CST).</p>
      </Tarjeta>
      <Tarjeta titulo='Registrar disfrute' descripcion='Resta días del saldo; el pago va como salario del periodo.'>
        <div className='space-y-3'>
          <div className='grid grid-cols-2 gap-2'>
            <Campo etiqueta='Desde' htmlFor='vd-desde' requerido>
              <Entrada id='vd-desde' type='date' value={disf.desde} onChange={(e) => setDisf((d) => ({ ...d, desde: e.target.value }))} />
            </Campo>
            <Campo etiqueta='Hasta' htmlFor='vd-hasta' requerido>
              <Entrada id='vd-hasta' type='date' value={disf.hasta} onChange={(e) => setDisf((d) => ({ ...d, hasta: e.target.value }))} />
            </Campo>
          </div>
          <Campo etiqueta='Días' htmlFor='vd-dias' requerido>
            <Entrada id='vd-dias' type='number' min={0.5} step='0.5' value={disf.dias} onChange={(e) => setDisf((d) => ({ ...d, dias: e.target.value }))} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineCheck} disabled={ocupado} onClick={() => correr(() => ejecutarAccion(() => disfruteVacacionesServerAction(c, disf.desde, disf.hasta, Number(disf.dias)), "Disfrute registrado."))}>
            Registrar disfrute
          </Boton>
        </div>
      </Tarjeta>
      <Tarjeta titulo='Compensar en dinero' descripcion='Días no disfrutados (al retiro o hasta la mitad del saldo, art. 189 CST).'>
        <div className='space-y-3'>
          <Campo etiqueta='Días a compensar' htmlFor='vc-dias' requerido>
            <Entrada id='vc-dias' type='number' min={0.5} step='0.5' value={comp} onChange={(e) => setComp(e.target.value)} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineCalculator} disabled={ocupado} onClick={() => correr(() => ejecutarAccion(() => compensacionVacacionesServerAction(c, Number(comp)), "Compensación liquidada."))}>
            Liquidar compensación
          </Boton>
        </div>
      </Tarjeta>
    </div>
  );
}

function Indemnizacion({ datos, pedir }: { datos: ISaldosContrato; pedir: (a: Accion) => void }) {
  const i = datos.indemnizacion;
  const c = datos.contrato.id;
  return (
    <Tarjeta
      titulo='Indemnización por terminación'
      descripcion='Aplica cuando el contrato termina sin justa causa (art. 64 CST).'
      acciones={
        !i ? (
          <Boton variante='primario' icono={HiOutlineCalculator} onClick={() => pedir({ titulo: "Liquidar indemnización", mensaje: `Se liquidará la indemnización del contrato ${c} según su fecha y motivo de terminación.`, ejecutar: () => ejecutarAccion(() => liquidarIndemnizacionServerAction(c), "Indemnización liquidada.") })}>
            Liquidar indemnización
          </Boton>
        ) : null
      }>
      {i ? (
        <Datos
          items={[
            { etiqueta: "Fecha de retiro", valor: fecha(i.fechaRetiro) },
            { etiqueta: "Motivo", valor: i.motivo },
            { etiqueta: "Días indemnizados", valor: num(i.dias) },
            { etiqueta: "Valor", valor: cop(i.valor) },
            { etiqueta: "Liquidada", valor: fecha(i.liquidadaEn.slice(0, 10)) },
          ]}
        />
      ) : (
        <p className='text-sm text-muted-foreground'>El contrato no tiene indemnización liquidada.</p>
      )}
    </Tarjeta>
  );
}
