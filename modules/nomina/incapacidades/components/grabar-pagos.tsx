"use client";

import * as React from "react";
import { HiOutlineArrowUpTray, HiOutlineCheck, HiOutlineMagnifyingGlass, HiOutlineShieldCheck } from "react-icons/hi2";
import { AreaTexto, Aviso, Boton, Campo, Entrada, GrillaKpi, Kpi, Pill, Selector, Tabla, Tarjeta, cop, fecha, notificar, num, type Columna } from "@/components/perseo";
import {
  importarArchivoIcServerAction,
  pendientesIcServerAction,
  registrarPagoIcServerAction,
  verificarArchivoIcServerAction,
} from "@/app/[locale]/(protected)/nomina/incapacidades/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { camposFaltantes, ejecutarAccion } from "@/modules/shared/utils/feedback";
import { TIPOS_IC, type IEmpleadoIc, type IIcPendiente, type IResultadoPagoIc, type IVerificacionArchivoIc, type TipoIc } from "../models/incapacidad.interface";
import { opcionesAdmin, tonoEstadoIc, useIc } from "./comun";

const resumen = (r: IResultadoPagoIc) =>
  r.estado === "C" ? `Pago cruzado con la IC ${r.raizId}; saldo ${cop(r.saldo ?? 0)} (${r.estadoIc === "PA" ? "cartera pagada" : "con saldo pendiente"}).` : "Pago grabado. No se encontró la incapacidad: queda pendiente de cruce.";

/** Grabar pagos de EPS/ARL uno a uno (guardarPagoManual) o por archivo (verificarFile + guardarPagoArchivo). */
export function GrabarPagos() {
  return (
    <div className='space-y-4'>
      <PagoManual />
      <PagoArchivo />
    </div>
  );
}

function PagoManual() {
  const { empleados, administradoras } = useIc();
  const [tipo, setTipo] = React.useState<TipoIc>(1);
  const [admin, setAdmin] = React.useState("");
  const [empleado, setEmpleado] = React.useState<IEmpleadoIc | null>(null);
  const [clave, setClave] = React.useState(0);
  const [inicio, setInicio] = React.useState("");
  const [valor, setValor] = React.useState("");
  const [obs, setObs] = React.useState("");
  const [errores, setErrores] = React.useState<Partial<Record<"admin" | "empleado" | "inicio" | "valor", string>>>({});
  const [pendientes, setPendientes] = React.useState<IIcPendiente[] | null>(null);
  const [resultado, setResultado] = React.useState<IResultadoPagoIc | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  // El PHP ofrece la EPS o la ARL que realiza el pago; la ARL corresponde a la incapacidad profesional (tipo 2).
  const lista = administradoras.filter((a) => (tipo === 2 ? a.tipo === "ARL" : a.tipo === "EPS"));
  React.useEffect(() => setAdmin(""), [tipo]);
  React.useEffect(() => setPendientes(null), [tipo, empleado, inicio]);

  const consultar = async () => {
    if (!empleado || !inicio) return notificar("Seleccione el funcionario y la fecha de inicio de la IC.", "error");
    setPendientes(await ejecutarAccion(() => pendientesIcServerAction(empleado.id, inicio, tipo)));
  };
  const guardar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const faltan = camposFaltantes({ admin: [tipo === 2 ? "ARL que realiza el pago" : "EPS que realiza el pago", !!admin], empleado: ["Funcionario", !!empleado], inicio: ["Fecha inicio IC", !!inicio], valor: ["Valor pagado", !!Number(valor)] });
    setErrores(faltan ?? {});
    if (faltan || !empleado) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => registrarPagoIcServerAction({ empleadoId: empleado.id, inicioIc: inicio, tipo, administradoraId: Number(admin), valor: Number(valor), observacion: obs }));
    setOcupado(false);
    if (r) {
      notificar(resumen(r));
      setResultado(r);
      setValor("");
      setObs("");
      setInicio("");
      setEmpleado(null);
      setClave((k) => k + 1);
    }
  };

  const columnas: Columna<IIcPendiente>[] = [
    { id: "id", titulo: "Id IC", valor: (x) => x.raizId },
    { id: "f", titulo: "Inicio – fin", valor: (x) => x.inicio, celda: (x) => `${fecha(x.inicio)} – ${fecha(x.fin)}` },
    { id: "d", titulo: "Días", valor: (x) => x.dias, alinear: "der" },
    { id: "p", titulo: "Pagado nómina", valor: (x) => x.pagado, celda: (x) => cop(x.pagado), alinear: "der" },
    { id: "s", titulo: "Saldo", valor: (x) => x.saldo, celda: (x) => cop(x.saldo), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (x) => x.estadoIc, celda: (x) => (x.estadoIc ? <Pill tono={tonoEstadoIc(x.estadoIc)}>{x.estadoIc}</Pill> : null) },
    { id: "dg", titulo: "Diagnóstico", valor: (x) => x.diagnostico },
  ];

  return (
    <Tarjeta titulo='Grabar pago uno a uno' descripcion='Si se encuentra una sola incapacidad con ese inicio y tipo, el pago se cruza de inmediato; si no, queda grabado para cruzarlo después.'>
      <form onSubmit={guardar} className='space-y-4'>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          <Campo etiqueta='Tipo de incapacidad' htmlFor='pm-tipo' requerido>
            <Selector id='pm-tipo' opciones={TIPOS_IC.map((t) => ({ valor: String(t.valor), texto: t.texto }))} value={String(tipo)} onChange={(e) => setTipo(Number(e.target.value) as TipoIc)} />
          </Campo>
          <Campo etiqueta={tipo === 2 ? "ARL que realiza el pago" : "EPS que realiza el pago"} htmlFor='pm-admin' requerido error={errores.admin}>
            <Selector id='pm-admin' opciones={opcionesAdmin(lista)} vacio='Seleccione' value={admin} onChange={(e) => setAdmin(e.target.value)} />
          </Campo>
          <Campo etiqueta='Funcionario' htmlFor='pm-emp' requerido error={errores.empleado}>
            <BuscadorEmpleado key={clave} id='pm-emp' empleados={empleados} alElegir={setEmpleado} />
          </Campo>
          <Campo etiqueta='Fecha inicio IC' htmlFor='pm-ini' requerido error={errores.inicio}>
            <Entrada id='pm-ini' type='date' value={inicio} onChange={(e) => setInicio(e.target.value)} />
          </Campo>
          <Campo etiqueta='Valor pagado' htmlFor='pm-valor' requerido error={errores.valor}>
            <Entrada id='pm-valor' type='number' min={1} step='1' className='text-right' value={valor} onChange={(e) => setValor(e.target.value)} />
          </Campo>
          <Campo etiqueta='Observaciones' htmlFor='pm-obs' className='sm:col-span-2 lg:col-span-3'>
            <AreaTexto id='pm-obs' rows={2} maxLength={2000} value={obs} onChange={(e) => setObs(e.target.value)} />
          </Campo>
        </div>
        <div className='flex flex-wrap justify-end gap-2'>
          <Boton icono={HiOutlineMagnifyingGlass} onClick={consultar} disabled={!empleado || !inicio}>
            Ver incapacidades
          </Boton>
          <Boton type='submit' variante='primario' icono={HiOutlineCheck} disabled={ocupado}>
            Guardar pago
          </Boton>
        </div>
      </form>
      {pendientes ? (
        <div className='mt-4'>
          {pendientes.length > 1 ? <Aviso tono='advertencia' titulo='Inconsistencia'>Hay más de una incapacidad con ese inicio y tipo: el pago se rechazará. Se debe revisar esta IC.</Aviso> : null}
          <Tabla densa columnas={columnas} filas={pendientes} clave={(x) => x.raizId} vacio='No se encontró la incapacidad: el pago quedará grabado sin cruzar.' />
        </div>
      ) : null}
      {resultado ? (
        <Aviso className='mt-4' tono={resultado.estado === "C" ? "exito" : "info"} titulo={`Pago ${resultado.carteraId}`}>
          {resumen(resultado)}
        </Aviso>
      ) : null}
    </Tarjeta>
  );
}

function PagoArchivo() {
  const [separador, setSeparador] = React.useState(";");
  const [archivo, setArchivo] = React.useState<{ nombre: string; contenido: string } | null>(null);
  const [revision, setRevision] = React.useState<IVerificacionArchivoIc | null>(null);
  const [resultado, setResultado] = React.useState<IResultadoPagoIc[] | null>(null);
  const [ocupado, setOcupado] = React.useState(false);
  const entrada = React.useRef<HTMLInputElement>(null);

  const leer = async (f: File | undefined) => {
    setRevision(null);
    setResultado(null);
    setArchivo(f ? { nombre: f.name, contenido: await f.text() } : null);
  };
  React.useEffect(() => setRevision(null), [separador]);

  const verificar = async () => {
    if (!archivo) return notificar("Adjunte el archivo de pagos.", "error");
    setOcupado(true);
    setRevision(await ejecutarAccion(() => verificarArchivoIcServerAction(separador, archivo.contenido)));
    setOcupado(false);
  };
  const cargar = async () => {
    if (!archivo) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => importarArchivoIcServerAction(separador, archivo.contenido), "Archivo de pagos cargado.");
    setOcupado(false);
    if (r) {
      setResultado(r);
      setRevision(null);
      setArchivo(null);
      if (entrada.current) entrada.current.value = "";
    }
  };

  return (
    <Tarjeta titulo='Cargar archivo de pagos' descripcion='Estructura por línea: cédula, IdEPS (id de la administradora), TipoIc, FechaInicio (AAAA-MM-DD), valorPago, Observación.'>
      <div className='grid gap-3 sm:grid-cols-[12rem_1fr_auto_auto] sm:items-end'>
        <Campo etiqueta='Separador' htmlFor='pa-sep'>
          <Selector id='pa-sep' opciones={[{ valor: ";", texto: "Punto y coma (;)" }, { valor: ",", texto: "Coma (,)" }]} value={separador} onChange={(e) => setSeparador(e.target.value)} />
        </Campo>
        <Campo etiqueta='Adjuntar archivo' htmlFor='pa-file' requerido>
          <Entrada ref={entrada} id='pa-file' type='file' accept='.txt,.csv' onChange={(e) => void leer(e.target.files?.[0])} />
        </Campo>
        <Boton icono={HiOutlineShieldCheck} onClick={verificar} disabled={!archivo || ocupado}>
          Verificar
        </Boton>
        <Boton variante='primario' icono={HiOutlineArrowUpTray} onClick={cargar} disabled={!revision || ocupado}>
          Cargar archivo de pagos
        </Boton>
      </div>
      {revision ? (
        <div className='mt-4 space-y-3'>
          <GrillaKpi columnas={3}>
            <Kpi etiqueta='Líneas' valor={num(revision.lineas)} />
            <Kpi etiqueta='Valor total' valor={cop(revision.total)} />
            <Kpi etiqueta='Errores' valor={num(revision.errores)} tono={revision.errores ? "peligro" : "exito"} />
          </GrillaKpi>
          {revision.lineasError.length ? (
            <Aviso tono='peligro' titulo='Líneas con error'>
              <ul className='list-disc pl-4 font-mono text-xs'>{revision.lineasError.map((l, i) => <li key={i}>{l}</li>)}</ul>
            </Aviso>
          ) : null}
          {revision.advertencias.length ? (
            <Aviso tono='advertencia' titulo='Incapacidades no encontradas (el pago quedará grabado sin cruzar)'>
              <ul className='list-disc pl-4 font-mono text-xs'>{revision.advertencias.map((l, i) => <li key={i}>{l}</li>)}</ul>
            </Aviso>
          ) : null}
        </div>
      ) : null}
      {resultado ? (
        <Aviso className='mt-4' tono='exito' titulo='Resultado de la carga'>
          {num(resultado.length)} pago(s) registrados: {num(resultado.filter((r) => r.estado === "C").length)} cruzados y {num(resultado.filter((r) => r.estado !== "C").length)} pendientes de cruce.
        </Aviso>
      ) : null}
    </Tarjeta>
  );
}
