"use client";

import * as React from "react";
import { HiOutlineCalculator, HiOutlineCheckBadge, HiOutlineMagnifyingGlass, HiOutlinePaperAirplane } from "react-icons/hi2";
import { Aviso, Boton, CeldaPie, Campo, Confirmar, Datos, Entrada, MESES, Pagina, PanelLateral, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import {
  asientosDotacionServerAction,
  buscarInscritosDotacionServerAction,
  contabilizarDotacionServerAction,
  entregarDotacionServerAction,
  enviarDotacionSiesaServerAction,
  itemsEntregaDotacionServerAction,
  pendientesDotacionServerAction,
} from "@/app/[locale]/(protected)/dotacion/entrega/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAsientoDotacion, IEntregaDotacion, IItemEntregaDotacion, IPaqueteDotacion, IPendienteDotacion, IResultadoContabilizacionDotacion } from "../models/entrega.interface";

type Inscrito = { empleadoId: number; cedula: string; nombre: string };

/** Entregar un paquete al empleado: solo los artículos pendientes, con la talla registrada y existencias del kardex. */
function Entregar({ paquetes, alEntregar }: { paquetes: IPaqueteDotacion[]; alEntregar: (e: IEntregaDotacion[]) => void }) {
  const [documento, setDocumento] = React.useState("");
  const [encontrados, setEncontrados] = React.useState<Inscrito[] | null>(null);
  const [empleado, setEmpleado] = React.useState<Inscrito | null>(null);
  const [paquete, setPaquete] = React.useState("");
  const [pendientes, setPendientes] = React.useState<IPendienteDotacion[]>([]);
  const [cantidades, setCantidades] = React.useState<Record<number, { cantidad: number; vale: string }>>({});
  const [ocupado, setOcupado] = React.useState(false);

  const buscar = async () => {
    if (!documento.trim()) return;
    setEmpleado(null);
    setPendientes([]);
    setEncontrados(await ejecutarAccion(() => buscarInscritosDotacionServerAction(documento.trim())));
  };
  const cargarPendientes = async (e: Inscrito | null, p: string) => {
    setPendientes([]);
    setCantidades({});
    if (!e || !p) return;
    const r = await ejecutarAccion(() => pendientesDotacionServerAction(Number(p), e.empleadoId));
    if (r) {
      setPendientes(r);
      setCantidades(Object.fromEntries(r.map((x) => [x.articuloId, { cantidad: x.porEntregar, vale: "" }])));
    }
  };
  const entregar = async () => {
    if (!empleado || !paquete) return;
    const lineas = pendientes.filter((p) => !p.completo).map((p) => ({ articuloId: p.articuloId, cantidad: cantidades[p.articuloId]?.cantidad ?? 0, referenciaVale: cantidades[p.articuloId]?.vale ?? "" }));
    setOcupado(true);
    const r = await ejecutarAccion(() => entregarDotacionServerAction(Number(paquete), empleado.empleadoId, lineas));
    setOcupado(false);
    if (r) {
      alEntregar(r.entregas);
      void cargarPendientes(empleado, paquete);
      notificarResultado(r.resultado.unidades, r.resultado.completa);
    }
  };
  const [mensaje, setMensaje] = React.useState<string | null>(null);
  const notificarResultado = (u: number, completa: boolean) => setMensaje(`Se entregaron ${num(u)} unidades. ${completa ? "El paquete quedó completo." : "El paquete queda con artículos pendientes."}`);

  const columnas: Columna<IPendienteDotacion>[] = [
    { id: "a", titulo: "Artículo", valor: (p) => p.articulo },
    { id: "t", titulo: "Tipo", valor: (p) => p.tipoArticulo },
    { id: "p", titulo: "Pendiente", valor: (p) => p.porEntregar, alinear: "der" },
    {
      id: "c",
      titulo: "Entregar",
      celda: (p) =>
        p.completo ? (
          <Pill tono='exito'>Completo</Pill>
        ) : (
          <Entrada
            type='number'
            min={0}
            max={p.porEntregar}
            className='w-20'
            aria-label={`Cantidad de ${p.articulo}`}
            value={cantidades[p.articuloId]?.cantidad ?? 0}
            onChange={(e) => setCantidades((c) => ({ ...c, [p.articuloId]: { vale: c[p.articuloId]?.vale ?? "", cantidad: Math.min(p.porEntregar, Math.max(0, Number(e.target.value) || 0)) } }))}
          />
        ),
    },
    {
      id: "v",
      titulo: "Referencia del vale",
      celda: (p) =>
        p.completo ? null : (
          <Entrada maxLength={50} aria-label={`Vale de ${p.articulo}`} value={cantidades[p.articuloId]?.vale ?? ""} onChange={(e) => setCantidades((c) => ({ ...c, [p.articuloId]: { cantidad: c[p.articuloId]?.cantidad ?? 0, vale: e.target.value } }))} />
        ),
    },
  ];
  const unidades = pendientes.filter((p) => !p.completo).reduce((s, p) => s + (cantidades[p.articuloId]?.cantidad ?? 0), 0);

  return (
    <div className='grid gap-4 xl:grid-cols-[22rem_1fr]'>
      <Tarjeta titulo='Empleado y paquete'>
        <div className='flex flex-col gap-3'>
          <Campo etiqueta='Documento' ayuda='Empleados inscritos a dotación; acepta el inicio del número.' htmlFor='dot-doc'>
            <div className='flex gap-2'>
              <Entrada id='dot-doc' inputMode='numeric' value={documento} onChange={(e) => setDocumento(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void buscar()} />
              <Boton icono={HiOutlineMagnifyingGlass} onClick={buscar}>
                Buscar
              </Boton>
            </div>
          </Campo>
          {encontrados && (
            <Campo etiqueta='Empleado'>
              <Selector
                value={empleado ? String(empleado.empleadoId) : ""}
                onChange={(e) => {
                  const x = encontrados.find((y) => String(y.empleadoId) === e.target.value) ?? null;
                  setEmpleado(x);
                  void cargarPendientes(x, paquete);
                }}
                opciones={[{ valor: "", texto: encontrados.length ? "Seleccione" : "Sin resultados" }, ...encontrados.map((x) => ({ valor: String(x.empleadoId), texto: `${x.cedula}${x.nombre ? ` · ${x.nombre}` : ""}` }))]}
              />
            </Campo>
          )}
          <Campo etiqueta='Paquete'>
            <Selector value={paquete} onChange={(e) => (setPaquete(e.target.value), void cargarPendientes(empleado, e.target.value))} opciones={[{ valor: "", texto: "Seleccione" }, ...paquetes.map((p) => ({ valor: String(p.id), texto: `${p.nombre} (${p.tipo})` }))]} />
          </Campo>
        </div>
      </Tarjeta>
      <Tarjeta
        titulo='Artículos del paquete'
        acciones={
          <Boton variante='primario' icono={HiOutlineCheckBadge} disabled={!unidades || ocupado} onClick={entregar}>
            Entregar {unidades ? `${num(unidades)} unidades` : ""}
          </Boton>
        }>
        {mensaje && <Aviso tono='exito' className='mb-3'>{mensaje}</Aviso>}
        {!empleado || !paquete ? (
          <p className='py-12 text-center text-sm text-muted-foreground'>Busque el empleado y elija el paquete para ver lo pendiente por entregar.</p>
        ) : (
          <Tabla columnas={columnas} filas={pendientes} clave={(p) => p.articuloId} densa vacio='El paquete no tiene artículos.' />
        )}
        <p className='mt-3 text-xs text-muted-foreground'>La talla se toma de las tallas registradas del empleado y la salida se descuenta del inventario del artículo en esa talla.</p>
      </Tarjeta>
    </div>
  );
}

function Historial({ entregas }: { entregas: IEntregaDotacion[] }) {
  const [abierta, setAbierta] = React.useState<IEntregaDotacion | null>(null);
  const [items, setItems] = React.useState<IItemEntregaDotacion[]>([]);
  const abrir = async (e: IEntregaDotacion) => {
    setAbierta(e);
    setItems((await ejecutarAccion(() => itemsEntregaDotacionServerAction(e.id))) ?? []);
  };
  const columnas: Columna<IEntregaDotacion>[] = [
    { id: "f", titulo: "Fecha", valor: (e) => e.fecha, celda: (e) => fecha(e.fecha) },
    { id: "c", titulo: "Cédula", valor: (e) => e.cedula },
    { id: "n", titulo: "Empleado", valor: (e) => e.nombre },
    { id: "p", titulo: "Paquete", valor: (e) => e.paquete },
    { id: "u", titulo: "Unidades", valor: (e) => e.cantidad, alinear: "der" },
    { id: "e", titulo: "Paquete completo", valor: (e) => (e.completa ? "Sí" : "No"), celda: (e) => <Pill tono={e.completa ? "exito" : "advertencia"}>{e.completa ? "Completo" : "Parcial"}</Pill> },
  ];
  const colItems: Columna<IItemEntregaDotacion>[] = [
    { id: "a", titulo: "Artículo", valor: (i) => i.articulo },
    { id: "t", titulo: "Talla", valor: (i) => i.talla },
    { id: "c", titulo: "Cant.", valor: (i) => i.cantidad, alinear: "der" },
    { id: "v", titulo: "Vale", valor: (i) => i.referenciaVale || "—" },
    { id: "p", titulo: "Proveedor", valor: (i) => i.proveedor },
    { id: "val", titulo: "Valor", valor: (i) => i.valor, celda: (i) => cop(i.valor), alinear: "der" },
  ];
  return (
    <>
      <Tarjeta>
        <Tabla columnas={columnas} filas={entregas} clave={(e) => e.id} buscar exportar='entregas-dotacion' alSeleccionar={(e) => void abrir(e)} vacio='Sin entregas registradas.' />
      </Tarjeta>
      <PanelLateral abierto={!!abierta} alCambiar={(v) => !v && setAbierta(null)} ancho='lg' titulo={abierta ? `Entrega del ${fecha(abierta.fecha)}` : ""} descripcion={abierta ? `${abierta.cedula} · ${abierta.nombre} · ${abierta.paquete}` : undefined}>
        <Tabla columnas={colItems} filas={items} clave={(i) => i.id} densa vacio='Sin artículos.' />
      </PanelLateral>
    </>
  );
}

function Contabilizacion() {
  const [mes, setMes] = React.useState("");
  const [asientos, setAsientos] = React.useState<IAsientoDotacion[] | null>(null);
  const [resultado, setResultado] = React.useState<IResultadoContabilizacionDotacion | null>(null);
  const [siesa, setSiesa] = React.useState<string | null>(null);
  const [confirmar, setConfirmar] = React.useState(false);

  const consultar = async (m = mes) => setAsientos((await ejecutarAccion(() => asientosDotacionServerAction(m ? Number(m) : null))) ?? []);
  React.useEffect(() => {
    void consultar("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const contabilizar = async () => {
    const r = await ejecutarAccion(() => contabilizarDotacionServerAction(), "Dotación contabilizada.");
    if (r) (setResultado(r), void consultar());
  };
  const enviar = async () => {
    setConfirmar(false);
    const r = await ejecutarAccion(() => enviarDotacionSiesaServerAction(), "Enviado a Siesa.");
    if (r) setSiesa(r);
  };
  const columnas: Columna<IAsientoDotacion>[] = [
    { id: "p", titulo: "Periodo", valor: (a) => `${a.anio}-${String(a.mes).padStart(2, "0")}` },
    { id: "d", titulo: "Descripción", valor: (a) => a.descripcion },
    { id: "c", titulo: "Cuenta", valor: (a) => a.cuenta },
    { id: "ce", titulo: "Centro", valor: (a) => `${a.centro} - ${a.subcentro}` },
    { id: "t", titulo: "Tercero", valor: (a) => a.tercero || "—" },
    { id: "n", titulo: "Nat.", valor: (a) => a.naturaleza },
    { id: "v", titulo: "Valor", valor: (a) => a.valor, celda: (a) => cop(a.valor), alinear: "der" },
  ];
  const total = (nat: string) => (asientos ?? []).filter((a) => a.naturaleza === nat).reduce((s, a) => s + a.valor, 0);

  return (
    <div className='flex flex-col gap-4'>
      <Tarjeta
        acciones={
          <div className='flex gap-2'>
            <Boton icono={HiOutlineCalculator} onClick={contabilizar}>
              Contabilizar entregas
            </Boton>
            <Boton variante='primario' icono={HiOutlinePaperAirplane} disabled={!asientos?.length} onClick={() => setConfirmar(true)}>
              Enviar a Siesa
            </Boton>
          </div>
        }>
        <Campo etiqueta='Mes'>
          <Selector className='w-48' value={mes} onChange={(e) => (setMes(e.target.value), void consultar(e.target.value))} opciones={[{ valor: "", texto: "Todos" }, ...MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))]} />
        </Campo>
        {resultado && (
          <div className='mt-4'>
            <Datos
              columnas={4}
              items={[
                { etiqueta: "Periodo", valor: `${MESES[resultado.mes - 1] ?? resultado.mes} ${resultado.anio}` },
                { etiqueta: "Líneas débito / crédito", valor: `${resultado.lineasDebito} / ${resultado.lineasCredito}` },
                { etiqueta: "Débito", valor: cop(resultado.debito) },
                { etiqueta: "Crédito", valor: cop(resultado.credito) },
              ]}
            />
            {resultado.omitidas > 0 && <Aviso tono='advertencia' className='mt-2'>{num(resultado.omitidas)} filas se omitieron por no tener cuenta o centro.</Aviso>}
          </div>
        )}
        {siesa && <Aviso tono='info' className='mt-3' titulo='Respuesta de Siesa'>{siesa}</Aviso>}
      </Tarjeta>
      <Tarjeta titulo='Movimiento contable'>
        <Tabla
          columnas={columnas}
          filas={asientos ?? []}
          clave={(a) => a.id}
          exportar='contabilizacion-dotacion'
          densa
          vacio={asientos ? "Sin movimiento contable." : "Consultando…"}
          pie={
            <tr>
              <CeldaPie colSpan={6}>Débito {cop(total("D"))} · Crédito</CeldaPie>
              <CeldaPie alinear='der'>{cop(total("C"))}</CeldaPie>
            </tr>
          }
        />
      </Tarjeta>
      <Confirmar abierto={confirmar} alCambiar={setConfirmar} titulo='Enviar a Siesa' mensaje='Se enviará el movimiento contable de dotación pendiente a Siesa. Esta acción no se puede deshacer desde aquí.' textoAccion='Enviar' alConfirmar={enviar} />
    </div>
  );
}

/** Entrega de dotación por paquete, historial y contabilización (EntregaDotacion y ContabilizacionDotacion del PHP). */
export function EntregaDotacionManager({ demo = true, paquetes, entregas: iniciales }: { demo?: boolean; paquetes: IPaqueteDotacion[]; entregas: IEntregaDotacion[] }) {
  const [entregas, setEntregas] = React.useState(iniciales);
  return (
    <Pagina eyebrow='Dotación' titulo='Entrega de dotación' descripcion='Entrega por paquete con los artículos pendientes de cada empleado, historial y contabilización.' demo={demo}>
      <Pestanas items={[{ valor: "e", texto: "Entregar" }, { valor: "h", texto: "Historial", conteo: entregas.length }, { valor: "c", texto: "Contabilización" }]}>
        <PestanaContenido valor='e'>
          <Entregar paquetes={paquetes} alEntregar={setEntregas} />
        </PestanaContenido>
        <PestanaContenido valor='h'>
          <Historial entregas={entregas} />
        </PestanaContenido>
        <PestanaContenido valor='c'>
          <Contabilizacion />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
