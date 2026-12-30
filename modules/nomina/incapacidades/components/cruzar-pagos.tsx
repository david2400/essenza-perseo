"use client";

import * as React from "react";
import { HiOutlineArrowsRightLeft, HiOutlineCheck, HiOutlineMagnifyingGlass, HiOutlineShieldCheck } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Casilla, CeldaPie, Datos, Entrada, PanelLateral, Pill, SeleccionMultiple, Selector, Tabla, Tarjeta, cop, fecha, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import {
  confirmacionesIcServerAction,
  confirmarIcServerAction,
  cruzarPagosIcServerAction,
  pagosIcServerAction,
  previaCruceIcServerAction,
} from "@/app/[locale]/(protected)/nomina/incapacidades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { EstadoPagoIc, IConfirmacionIc, IIcPendiente, IPagoIc } from "../models/incapacidad.interface";
import { ESTADO_PAGO, opcionesAdmin, tonoEstadoIc, useIc } from "./comun";

/**
 * Novedad que se graba al confirmar (resumenPagadoConfirmacion del PHP): saldo = pagado en nómina − abonos;
 * saldo positivo → cobro DDN (concepto 142), negativo → devolución OI (concepto 137), cero → solo confirma.
 */
export const conceptoConfirmacion = (saldo: number) => (saldo > 0 ? { id: 142, codigo: "DDN" } : saldo < 0 ? { id: 137, codigo: "OI" } : { id: 0, codigo: "" });

/** Cruzar pagos y grabar las novedades (consultarPagos, validarCruce, cruzarPagos, Confirmar del PHP). */
export function CruzarPagos() {
  const { administradoras } = useIc();
  const [estado, setEstado] = React.useState<EstadoPagoIc>("G");
  const [admins, setAdmins] = React.useState<string[]>([]);
  const [consulta, setConsulta] = React.useState<{ estado: EstadoPagoIc; admins: number[] } | null>(null);
  const [n, setN] = React.useState(0);
  const consultar = () => {
    setConsulta({ estado, admins: admins.map(Number) });
    setN((x) => x + 1);
  };
  return (
    <div className='space-y-4'>
      <Tarjeta titulo='Pagos de cartera IC'>
        <div className='grid gap-3 sm:grid-cols-[14rem_1fr_auto] sm:items-end'>
          <Campo etiqueta='Estado del pago' htmlFor='cp-estado'>
            <Selector
              id='cp-estado'
              opciones={[
                { valor: "G", texto: "Grabado" },
                { valor: "C", texto: "Cruzado" },
                { valor: "CC", texto: "Cruzado y confirmado" },
              ]}
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoPagoIc)}
            />
          </Campo>
          <Campo etiqueta='EPS / ARL' htmlFor='cp-admin'>
            <SeleccionMultiple id='cp-admin' opciones={opcionesAdmin(administradoras)} valor={admins} alCambiar={setAdmins} vacio='Todas' buscar />
          </Campo>
          <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={consultar}>
            Consultar
          </Boton>
        </div>
      </Tarjeta>
      {consulta ? null : (
        <Indicacion titulo='Consulte los pagos'>
          Elija el estado del pago y pulse Consultar.
        </Indicacion>
      )}
      {consulta?.estado === "G" ? <PagosGrabados key={n} admins={consulta.admins} /> : null}
      {consulta?.estado === "C" ? <Confirmaciones key={n} admins={consulta.admins} /> : null}
      {consulta?.estado === "CC" ? <PagosConfirmados key={n} admins={consulta.admins} /> : null}
    </div>
  );
}

function usePagos(estado: string, admins: number[]) {
  const [pagos, setPagos] = React.useState<IPagoIc[] | null>(null);
  const cargar = React.useCallback(async () => setPagos((await ejecutarAccion(() => pagosIcServerAction(estado, admins))) ?? []), [estado, admins]);
  React.useEffect(() => {
    void cargar();
  }, [cargar]);
  return { pagos, cargar };
}

function columnasPago(nombre: (id: number, c?: string) => string): Columna<IPagoIc>[] {
  return [
    { id: "c", titulo: "Cédula", valor: (p) => p.cedula },
    { id: "n", titulo: "Nombre", valor: (p) => nombre(p.empleadoId, p.cedula), celda: (p) => <span className='font-medium text-foreground'>{nombre(p.empleadoId, p.cedula)}</span> },
    { id: "a", titulo: "EPS / ARL", valor: (p) => p.administradora },
    { id: "t", titulo: "Tipo", valor: (p) => p.tipo, alinear: "der" },
    { id: "f", titulo: "Inicio IC", valor: (p) => p.inicioIc, celda: (p) => fecha(p.inicioIc) },
    { id: "v", titulo: "Valor", valor: (p) => p.valor, celda: (p) => cop(p.valor), alinear: "der" },
    { id: "o", titulo: "Observación", valor: (p) => p.observacion, celda: (p) => <span className='line-clamp-1'>{p.observacion}</span> },
    { id: "u", titulo: "Grabado por", valor: (p) => p.creadoPor, celda: (p) => `${p.creadoPor} · ${fecha(p.creadoEn.slice(0, 10))}` },
  ];
}

/** Pagos grabados sin cruzar: se indica la novedad IC de cada uno, se valida y se cruzan los marcados. */
function PagosGrabados({ admins }: { admins: number[] }) {
  const { nombre } = useIc();
  const { pagos, cargar } = usePagos("G", admins);
  const [ics, setIcs] = React.useState<Record<number, string>>({});
  const [marcados, setMarcados] = React.useState<Set<number>>(new Set());
  const [previa, setPrevia] = React.useState<{ pago: IPagoIc; ic: IIcPendiente } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const validar = async (p: IPagoIc) => {
    const raiz = Number(ics[p.id]);
    if (!raiz) return notificar("Indique el número de la novedad IC.", "error");
    const ic = await ejecutarAccion(() => previaCruceIcServerAction(raiz));
    if (ic) setPrevia({ pago: p, ic });
  };
  const alternar = (id: number) =>
    setMarcados((s) => {
      const x = new Set(s);
      if (x.has(id)) x.delete(id);
      else x.add(id);
      return x;
    });
  const cruzar = async () => {
    const cruces = [...marcados].map((id) => ({ carteraId: id, raizId: Number(ics[id]) }));
    if (cruces.some((c) => !c.raizId)) return notificar("Todos los pagos marcados deben tener la novedad IC.", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() => cruzarPagosIcServerAction(cruces));
    setOcupado(false);
    if (r) {
      notificar(`${num(r.length)} pago(s) cruzados.`);
      setMarcados(new Set());
      await cargar();
    }
  };

  const columnas: Columna<IPagoIc>[] = [
    { id: "sel", titulo: <span className='sr-only'>Cruzar</span>, ancho: "2.5rem", celda: (p) => <Casilla aria-label={`Cruzar pago ${p.id}`} checked={marcados.has(p.id)} onChange={() => alternar(p.id)} /> },
    ...columnasPago(nombre),
    {
      id: "ic",
      titulo: "Novedad IC",
      celda: (p) => (
        <div className='flex items-center gap-1'>
          <Entrada aria-label={`Novedad IC del pago ${p.id}`} type='number' className='h-8 w-28' value={ics[p.id] ?? ""} onChange={(e) => setIcs((m) => ({ ...m, [p.id]: e.target.value }))} />
          <BotonIcono icono={HiOutlineShieldCheck} etiqueta='Validar cruce' onClick={() => validar(p)} />
        </div>
      ),
    },
  ];
  if (!pagos) return null;
  return (
    <>
      <Tarjeta
        titulo='Pagos grabados'
        descripcion={`${pagos.length} pago(s) sin cruzar · ${marcados.size} marcado(s)`}
        sinPadding
        acciones={
          <Boton variante='primario' icono={HiOutlineArrowsRightLeft} onClick={cruzar} disabled={!marcados.size || ocupado}>
            Cruzar pagos
          </Boton>
        }>
        <Tabla densa columnas={columnas} filas={pagos} clave={(p) => p.id} buscar exportar='pagos-ic-grabados' porPagina={25} vacio='No hay pagos grabados pendientes de cruce.' />
      </Tarjeta>
      <PanelLateral abierto={!!previa} alCambiar={(v) => !v && setPrevia(null)} titulo={`Incapacidad ${previa?.ic.raizId ?? ""}`} descripcion='Confirme que el pago corresponde a esta incapacidad.'>
        {previa ? (
          <div className='space-y-4'>
            <Datos
              columnas={2}
              items={[
                { etiqueta: "Funcionario", valor: nombre(previa.pago.empleadoId, previa.pago.cedula) },
                { etiqueta: "Estado", valor: previa.ic.estadoIc ? <Pill tono={tonoEstadoIc(previa.ic.estadoIc)}>{previa.ic.estadoIc}</Pill> : "—" },
                { etiqueta: "Inicio – fin", valor: `${fecha(previa.ic.inicio)} – ${fecha(previa.ic.fin)}` },
                { etiqueta: "Días", valor: num(previa.ic.dias) },
                { etiqueta: "Pagado en nómina", valor: cop(previa.ic.pagado) },
                { etiqueta: "Saldo", valor: cop(previa.ic.saldo) },
                { etiqueta: "Valor del pago", valor: cop(previa.pago.valor) },
                { etiqueta: "Diagnóstico", valor: previa.ic.diagnostico || "—" },
                { etiqueta: "Observación IC", valor: previa.ic.observacion || "—" },
              ]}
            />
            <Boton
              variante='primario'
              icono={HiOutlineCheck}
              onClick={() => {
                setMarcados((s) => new Set(s).add(previa.pago.id));
                setPrevia(null);
              }}>
              Marcar para cruzar
            </Boton>
          </div>
        ) : null}
      </PanelLateral>
    </>
  );
}

/** Pagos cruzados por confirmar: se graba la novedad de cobro o devolución con la fecha de la próxima nómina. */
function Confirmaciones({ admins }: { admins: number[] }) {
  const { nombre } = useIc();
  const [filas, setFilas] = React.useState<IConfirmacionIc[] | null>(null);
  const [marcados, setMarcados] = React.useState<Set<number>>(new Set());
  const [fechas, setFechas] = React.useState<Record<number, string>>({});
  const [ocupado, setOcupado] = React.useState(false);
  const cargar = React.useCallback(async () => {
    const r = (await ejecutarAccion(() => confirmacionesIcServerAction(admins))) ?? [];
    setFilas(r);
    setFechas(Object.fromEntries(r.map((c) => [c.raizId, c.fechaSugerida])));
    setMarcados(new Set());
  }, [admins]);
  React.useEffect(() => {
    void cargar();
  }, [cargar]);

  const confirmar = async () => {
    const items = (filas ?? []).filter((c) => marcados.has(c.raizId)).map((c) => ({ raizId: c.raizId, conceptoId: conceptoConfirmacion(c.saldo).id, fecha: fechas[c.raizId] ?? "" }));
    if (items.some((i) => !i.fecha)) return notificar("Todas las incapacidades marcadas deben tener fecha.", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() => confirmarIcServerAction(items), "Ok");
    setOcupado(false);
    if (r) await cargar();
  };
  if (!filas) return null;
  const todos = filas.length > 0 && marcados.size === filas.length;
  const columnas: Columna<IConfirmacionIc>[] = [
    {
      id: "sel",
      titulo: <Casilla aria-label='Marcar todas' checked={todos} onChange={() => setMarcados(todos ? new Set() : new Set(filas.map((f) => f.raizId)))} />,
      ancho: "2.5rem",
      celda: (c) => (
        <Casilla
          aria-label={`Confirmar IC ${c.raizId}`}
          checked={marcados.has(c.raizId)}
          onChange={() =>
            setMarcados((s) => {
              const x = new Set(s);
              if (x.has(c.raizId)) x.delete(c.raizId);
              else x.add(c.raizId);
              return x;
            })
          }
        />
      ),
    },
    { id: "c", titulo: "Cédula", valor: (c) => c.cedula },
    { id: "n", titulo: "Nombre", valor: (c) => nombre(c.empleadoId, c.cedula), celda: (c) => <span className='font-medium text-foreground'>{nombre(c.empleadoId, c.cedula)}</span> },
    { id: "f", titulo: "Inicio – fin IC", valor: (c) => c.inicio, celda: (c) => `${fecha(c.inicio)} – ${fecha(c.fin)}` },
    { id: "d", titulo: "Días", valor: (c) => c.dias, alinear: "der" },
    { id: "id", titulo: "Id IC", valor: (c) => c.raizId, alinear: "der" },
    { id: "p", titulo: "Pagado nómina", valor: (c) => c.pagadoNomina, celda: (c) => cop(c.pagadoNomina), alinear: "der" },
    { id: "a", titulo: "Total abono", valor: (c) => c.abonado, celda: (c) => cop(c.abonado), alinear: "der" },
    { id: "s", titulo: "Saldo IC", valor: (c) => c.saldo, celda: (c) => cop(c.saldo), alinear: "der" },
    { id: "ca", titulo: "Abonos", valor: (c) => c.abonos, alinear: "der" },
    { id: "e", titulo: "Estado", valor: (c) => c.estadoIc, celda: (c) => (c.estadoIc ? <Pill tono={tonoEstadoIc(c.estadoIc)}>{c.estadoIc}</Pill> : null) },
    {
      id: "nov",
      titulo: "Grabar novedad",
      valor: (c) => conceptoConfirmacion(c.saldo).codigo,
      celda: (c) => {
        const k = conceptoConfirmacion(c.saldo);
        return k.id ? (
          <span className='whitespace-nowrap'>
            {cop(Math.abs(c.saldo))} <Pill tono={c.saldo > 0 ? "advertencia" : "info"}>{k.codigo}</Pill>
          </span>
        ) : (
          <span className='text-muted-foreground'>Confirmar pago</span>
        );
      },
    },
    {
      id: "fe",
      titulo: "Fecha",
      celda: (c) => <Entrada aria-label={`Fecha de la novedad IC ${c.raizId}`} type='date' className='h-8 w-36' value={fechas[c.raizId] ?? ""} onChange={(e) => setFechas((m) => ({ ...m, [c.raizId]: e.target.value }))} />,
    },
  ];
  return (
    <Tarjeta
      titulo='Pagos cruzados por confirmar'
      descripcion='Saldo positivo graba un cobro DDN y saldo negativo una devolución OI; la fecha propuesta es la próxima nómina del funcionario.'
      sinPadding
      acciones={
        <Boton variante='primario' icono={HiOutlineCheck} onClick={confirmar} disabled={!marcados.size || ocupado}>
          Confirmar
        </Boton>
      }>
      <Tabla
        densa
        columnas={columnas}
        filas={filas}
        clave={(c) => c.raizId}
        buscar
        exportar='confirmacion-ic'
        porPagina={25}
        vacio='No hay pagos cruzados pendientes de confirmar.'
        pie={
          <tr>
            <CeldaPie colSpan={6}>Total</CeldaPie>
            <CeldaPie alinear='der'>{cop(filas.reduce((s, c) => s + c.pagadoNomina, 0))}</CeldaPie>
            <CeldaPie alinear='der'>{cop(filas.reduce((s, c) => s + c.abonado, 0))}</CeldaPie>
            <CeldaPie alinear='der'>{cop(filas.reduce((s, c) => s + c.saldo, 0))}</CeldaPie>
            <CeldaPie alinear='der'>{num(filas.reduce((s, c) => s + c.abonos, 0))}</CeldaPie>
            <CeldaPie colSpan={3} />
          </tr>
        }
      />
    </Tarjeta>
  );
}

function PagosConfirmados({ admins }: { admins: number[] }) {
  const { nombre } = useIc();
  const { pagos } = usePagos("CC", admins);
  if (!pagos) return null;
  const columnas: Columna<IPagoIc>[] = [
    ...columnasPago(nombre),
    { id: "ic", titulo: "Id IC", valor: (p) => p.raizId ?? "", alinear: "der" },
    { id: "nc", titulo: "Novedad cruce", valor: (p) => p.novedadCruceId ?? "", alinear: "der" },
    { id: "e", titulo: "Estado", valor: (p) => ESTADO_PAGO[p.estado] ?? p.estado },
  ];
  return (
    <Tarjeta titulo='Pagos cruzados y confirmados' descripcion={`${pagos.length} pago(s)`} sinPadding>
      <Tabla densa columnas={columnas} filas={pagos} clave={(p) => p.id} buscar exportar='pagos-ic-confirmados' porPagina={25} vacio='Sin pagos confirmados.' />
    </Tarjeta>
  );
}
