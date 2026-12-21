"use client";

import * as React from "react";
import { HiOutlineCheckCircle, HiOutlineDocumentDuplicate, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash, HiOutlineArrowUturnLeft } from "react-icons/hi2";
import {
  Aviso,
  Boton,
  BotonIcono,
  Campo,
  Casilla,
  Confirmar,
  Entrada,
  MESES,
  Pagina,
  PanelLateral,
  PestanaContenido,
  Pestanas,
  Selector,
  Tabla,
  Tarjeta,
  cop,
  type Columna,
} from "@/components/perseo";
import {
  aprobarBorradorServerAction,
  copiarLineaBorradorServerAction,
  crearLineaBorradorServerAction,
  desaprobarBorradorServerAction,
  detalleEmpleadoPilaServerAction,
  eliminarBorradorServerAction,
  empleadosPilaServerAction,
  guardarBorradorLineaServerAction,
} from "@/app/[locale]/(protected)/seguridad-social/visto-bueno/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IBorradorAporte, IEmpleadoPila, ILineaPila, IRevisionBorradores } from "../models/visto-bueno.interface";

type Periodo = { anio: number; mes: number };
type Valores = Record<string, string | null>;

/* Campos que el formulario del PHP (AjusteSeguridadSocial) deja modificar; el resto se conserva de la línea original. */
const NOVEDADES: [string, string][] = [["ing", "ING"], ["ret", "RET"], ["vsp", "VSP"], ["vst", "VST"], ["sln", "SLN"], ["ige", "IGE"], ["lma", "LMA"], ["vac_lr", "VAC/LR"]];
const DIAS: [string, string][] = [["nro_dias_coti_afp", "Días pensión"], ["nro_dias_coti_salud", "Días salud"], ["nro_dias_coti_riesgos", "Días riesgos"], ["nro_dias_coti_caja", "Días caja"], ["irl", "Días IRL"]];
const MONTOS: [string, string][] = [
  ["salario_basico", "Salario básico"], ["ibc_pension", "IBC pensión"], ["ibc_salud", "IBC salud"], ["ibc_arl", "IBC riesgos"], ["ibc_ccf", "IBC caja"],
  ["ibc_otros_parafiscales", "IBC otros parafiscales"], ["apor_solidaridad", "Fondo solidaridad"], ["apor_subsistencia", "Fondo subsistencia"],
];
const FECHAS: [string, string][] = [
  ["fecha_ingreso", "Ingreso"], ["fecha_retiro", "Retiro"], ["fecha_inicio_vsp", "Inicio VSP"], ["fecha_inicio_sln", "Inicio SLN"], ["fecha_fin_sln", "Fin SLN"],
  ["fecha_inicio_ige", "Inicio IGE"], ["fecha_fin_ige", "Fin IGE"], ["fecha_inicio_lma", "Inicio LMA"], ["fecha_fin_lma", "Fin LMA"], ["fecha_inicio_vac_lr", "Inicio VAC/LR"],
  ["fecha_fin_vac_lr", "Fin VAC/LR"], ["fecha_inicio_vct", "Inicio VCT"], ["fecha_fin_vct", "Fin VCT"], ["fecha_inicio_irl", "Inicio IRL"], ["fecha_fin_irl", "Fin IRL"],
];

const t = (v: string | null | undefined) => (v ?? "").trim();
const numero = (v: string | null | undefined) => Number(t(v)) || 0;
const nombreLinea = (v: Valores) => [v.primernombre, v.segundonombre, v.primerapellido, v.segundoapellido].map(t).filter(Boolean).join(" ");
const totalLinea = (v: Valores) => ["vlr_apor_pensiones", "apor_solidaridad", "apor_subsistencia", "vlr_apor_salud", "vlr_apor_arl", "vlr_ccf", "vlr_sena", "vlr_icbf"].reduce((s, k) => s + numero(v[k]), 0);
const novedadesLinea = (v: Valores) => NOVEDADES.filter(([k]) => t(v[k]) === "X").map(([, e]) => e);
const etiquetaPeriodo = (p: Periodo) => `${MESES[p.mes - 1]} ${p.anio}`;
const fechaHora = (iso: string) => (iso ? iso.replace("T", " ").slice(0, 16) : "—");

/** Formulario de ajuste de una línea, con los mismos campos editables del PHP. */
function FormularioLinea({ valores, alCambiar }: { valores: Valores; alCambiar: (k: string, v: string) => void }) {
  const entrada = (k: string, etiqueta: string, tipo = "text") => (
    <Campo key={k} etiqueta={etiqueta} htmlFor={`f-${k}`}>
      <Entrada id={`f-${k}`} type={tipo} inputMode={tipo === "text" ? "numeric" : undefined} value={tipo === "date" ? t(valores[k]).slice(0, 10) : t(valores[k])} onChange={(e) => alCambiar(k, e.target.value)} />
    </Campo>
  );
  return (
    <div className='flex flex-col gap-5'>
      <div className='grid grid-cols-2 gap-3'>
        <Campo etiqueta='Tipo de cotizante' htmlFor='f-tipocotizante'>
          <Entrada id='f-tipocotizante' maxLength={2} value={t(valores.tipocotizante)} onChange={(e) => alCambiar("tipocotizante", e.target.value)} />
        </Campo>
        <Campo etiqueta='Salario integral'>
          <Selector value={t(valores.salario_integral).toUpperCase() === "X" ? "X" : ""} onChange={(e) => alCambiar("salario_integral", e.target.value)} opciones={[{ valor: "", texto: "No" }, { valor: "X", texto: "Sí" }]} />
        </Campo>
      </div>
      <div>
        <p className='mb-2 text-xs font-medium'>Novedades</p>
        <div className='grid grid-cols-4 gap-2'>
          {NOVEDADES.map(([k, e]) => (
            <Casilla key={k} etiqueta={e} checked={t(valores[k]) === "X"} onChange={(ev) => alCambiar(k, ev.target.checked ? "X" : " ")} />
          ))}
        </div>
      </div>
      <div className='grid grid-cols-3 gap-3'>{DIAS.map(([k, e]) => entrada(k, e))}</div>
      <div className='grid grid-cols-2 gap-3'>{MONTOS.map(([k, e]) => entrada(k, e))}</div>
      <div className='grid grid-cols-2 gap-3'>{FECHAS.map(([k, e]) => entrada(k, e, "date"))}</div>
    </div>
  );
}

type Edicion = { modo: "linea"; linea: ILineaPila; valores: Valores } | { modo: "nueva"; valores: Valores };

/**
 * Ajustes manuales de la planilla PILA y su visto bueno (AjusteSeguridadSocial y VistoBuenoSeguridadSocial del PHP):
 * se elige empleado y línea del periodo, se guarda un borrador con los cambios y luego se aprueba o se devuelve.
 */
export function BorradoresManager({ demo = true, revision: revisionInicial, periodos }: { demo?: boolean; revision: IRevisionBorradores; periodos: Periodo[] }) {
  const [revision, setRevision] = React.useState(revisionInicial);
  const [periodo, setPeriodo] = React.useState(periodos[0] ? `${periodos[0].anio}-${periodos[0].mes}` : "");
  const [empleados, setEmpleados] = React.useState<IEmpleadoPila[] | null>(null);
  const [empleadoId, setEmpleadoId] = React.useState("");
  const [lineas, setLineas] = React.useState<ILineaPila[]>([]);
  const [borradoresEmpleado, setBorradoresEmpleado] = React.useState<IBorradorAporte[]>([]);
  const [edicion, setEdicion] = React.useState<Edicion | null>(null);
  const [eliminar, setEliminar] = React.useState<IBorradorAporte | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const [anio = 0, mes = 0] = periodo ? periodo.split("-").map(Number) : [];

  const cargarEmpleados = React.useCallback(async (p: string) => {
    setEmpleadoId("");
    setLineas([]);
    setBorradoresEmpleado([]);
    if (!p) return setEmpleados([]);
    const [a = 0, m = 0] = p.split("-").map(Number);
    setEmpleados(null);
    setEmpleados((await ejecutarAccion(() => empleadosPilaServerAction(a, m))) ?? []);
  }, []);

  React.useEffect(() => {
    void cargarEmpleados(periodo);
    // Solo al montar; los cambios de periodo los dispara el selector.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aplicarDetalle = (d: { lineas: ILineaPila[]; borradores: IBorradorAporte[] } | null) => {
    if (!d) return;
    setLineas(d.lineas);
    setBorradoresEmpleado(d.borradores);
  };

  const elegirEmpleado = async (id: string) => {
    setEmpleadoId(id);
    setLineas([]);
    setBorradoresEmpleado([]);
    if (id) aplicarDetalle(await ejecutarAccion(() => detalleEmpleadoPilaServerAction(anio, mes, Number(id))));
  };

  const refrescarRevision = (r: IRevisionBorradores | null) => r && setRevision(r);

  const guardar = async () => {
    if (!edicion) return;
    const campos: Record<string, string> = {};
    for (const [k, v] of Object.entries(edicion.valores)) if (v != null) campos[k] = v;
    const emp = Number(empleadoId);
    setOcupado(true);
    const r =
      edicion.modo === "linea"
        ? await ejecutarAccion(() => guardarBorradorLineaServerAction(anio, mes, emp, edicion.linea.id!, campos), "Borrador guardado; queda pendiente de visto bueno.")
        : await ejecutarAccion(() => crearLineaBorradorServerAction(anio, mes, emp, campos), "Línea nueva creada en borrador.");
    setOcupado(false);
    if (r) {
      aplicarDetalle(r);
      setEdicion(null);
    }
  };

  const copiar = async (l: ILineaPila) => {
    aplicarDetalle(await ejecutarAccion(() => copiarLineaBorradorServerAction(anio, mes, Number(empleadoId), l.id!), "Línea copiada al borrador."));
  };

  const confirmarEliminar = async () => {
    const b = eliminar;
    setEliminar(null);
    if (!b) return;
    const r = await ejecutarAccion(() => eliminarBorradorServerAction(b.id), "Borrador eliminado.");
    if (r) {
      setRevision(r);
      setBorradoresEmpleado((xs) => xs.filter((x) => x.id !== b.id));
    }
  };

  const columnasLineas: Columna<ILineaPila>[] = [
    { id: "sec", titulo: "Secuencia", valor: (l) => t(l.valores.secuencia) },
    { id: "cla", titulo: "Clasificación", valor: (l) => l.clasificacion },
    { id: "tc", titulo: "Tipo cot.", valor: (l) => t(l.valores.tipocotizante) },
    { id: "nov", titulo: "Novedades", celda: (l) => novedadesLinea(l.valores).join(", ") || "—" },
    { id: "dias", titulo: "Días salud", valor: (l) => numero(l.valores.nro_dias_coti_salud), alinear: "der" },
    { id: "ibc", titulo: "IBC salud", valor: (l) => numero(l.valores.ibc_salud), celda: (l) => cop(numero(l.valores.ibc_salud)), alinear: "der" },
    { id: "tot", titulo: "Aportes", valor: (l) => totalLinea(l.valores), celda: (l) => cop(totalLinea(l.valores)), alinear: "der" },
    {
      id: "acc",
      titulo: "",
      alinear: "der",
      celda: (l) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Ajustar línea' disabled={l.id == null} onClick={() => setEdicion({ modo: "linea", linea: l, valores: { ...l.valores } })} />
          <BotonIcono icono={HiOutlineDocumentDuplicate} etiqueta='Copiar como línea nueva' disabled={l.id == null} onClick={() => void copiar(l)} />
        </div>
      ),
    },
  ];

  const columnasBorrador = (conAprobacion: boolean): Columna<IBorradorAporte>[] => [
    { id: "per", titulo: "Periodo", valor: (b) => etiquetaPeriodo(b) },
    { id: "ced", titulo: "Identificación", valor: (b) => t(b.linea?.valores.nroidentificacion) },
    { id: "emp", titulo: "Empleado", valor: (b) => (b.linea ? nombreLinea(b.linea.valores) : "—") },
    { id: "tc", titulo: "Tipo cot.", valor: (b) => t(b.linea?.valores.tipocotizante) },
    { id: "nov", titulo: "Novedades", celda: (b) => (b.linea ? novedadesLinea(b.linea.valores).join(", ") || "—" : "—") },
    { id: "tot", titulo: "Aportes", valor: (b) => (b.linea ? totalLinea(b.linea.valores) : 0), celda: (b) => cop(b.linea ? totalLinea(b.linea.valores) : 0), alinear: "der" },
    { id: "gen", titulo: "Generado por", celda: (b) => <span title={fechaHora(b.generadoEn)}>{b.generadoPor || "—"}</span>, valor: (b) => b.generadoPor },
    ...(conAprobacion ? [{ id: "apr", titulo: "Aprobó", valor: (b: IBorradorAporte) => b.aprobadoPor || "—" }] : []),
    {
      id: "acc",
      titulo: "",
      alinear: "der",
      celda: (b) =>
        b.aprobado ? (
          <Boton tamano='sm' icono={HiOutlineArrowUturnLeft} onClick={async () => refrescarRevision(await ejecutarAccion(() => desaprobarBorradorServerAction(b.id), "Visto bueno retirado."))}>
            Quitar VoBo
          </Boton>
        ) : (
          <div className='flex justify-end gap-1'>
            <BotonIcono icono={HiOutlineTrash} etiqueta='Eliminar borrador' tono='peligro' onClick={() => setEliminar(b)} />
            <Boton tamano='sm' variante='primario' icono={HiOutlineCheckCircle} onClick={async () => refrescarRevision(await ejecutarAccion(() => aprobarBorradorServerAction(b.id), "Borrador aprobado."))}>
              Dar VoBo
            </Boton>
          </div>
        ),
    },
  ];

  const empleadoSel = empleados?.find((e) => String(e.id) === empleadoId);

  return (
    <Pagina
      eyebrow='Seguridad social'
      titulo='Ajustes y visto bueno PILA'
      descripcion='Ajustes manuales a las líneas de la planilla. Cada ajuste queda en borrador hasta recibir visto bueno y entra al archivo plano al regenerar.'
      demo={demo}>
      <Pestanas
        items={[
          { valor: "ajustes", texto: "Ajustes por empleado" },
          { valor: "vobo", texto: "Pendientes de visto bueno", conteo: revision.pendientes.length },
          { valor: "aprobados", texto: "Aprobados", conteo: revision.aprobados.length },
        ]}>
        <PestanaContenido valor='ajustes' className='flex flex-col gap-4'>
          <Tarjeta>
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Periodo abierto'>
                <Selector
                  className='w-48'
                  value={periodo}
                  onChange={(e) => (setPeriodo(e.target.value), void cargarEmpleados(e.target.value))}
                  opciones={periodos.length ? periodos.map((p) => ({ valor: `${p.anio}-${p.mes}`, texto: etiquetaPeriodo(p) })) : [{ valor: "", texto: "Sin periodos abiertos" }]}
                />
              </Campo>
              <Campo etiqueta='Empleado con planilla'>
                <Selector
                  className='w-96'
                  value={empleadoId}
                  disabled={!empleados}
                  onChange={(e) => void elegirEmpleado(e.target.value)}
                  opciones={[{ valor: "", texto: empleados ? `Seleccione (${empleados.length})` : "Cargando…" }, ...(empleados ?? []).map((e) => ({ valor: String(e.id), texto: `${e.cedula} · ${e.nombre}` }))]}
                />
              </Campo>
              <Boton icono={HiOutlinePlus} disabled={!empleadoId} onClick={() => setEdicion({ modo: "nueva", valores: { ...(lineas[0]?.valores ?? {}) } })}>
                Nueva línea
              </Boton>
            </div>
          </Tarjeta>
          {!empleadoId ? (
            <Aviso tono='info' titulo='Seleccione un empleado'>
              Se muestran las líneas que tiene en la planilla del periodo y los borradores que ya se le hicieron.
            </Aviso>
          ) : (
            <>
              <Tarjeta titulo={`Líneas en planilla · ${empleadoSel?.nombre ?? ""}`}>
                <Tabla columnas={columnasLineas} filas={lineas} clave={(l) => l.id ?? t(l.valores.secuencia)} densa vacio='El empleado no tiene líneas en la planilla del periodo.' />
              </Tarjeta>
              <Tarjeta titulo='Borradores del empleado en el periodo'>
                <Tabla columnas={columnasBorrador(true)} filas={borradoresEmpleado} clave={(b) => b.id} densa vacio='Sin borradores.' />
              </Tarjeta>
            </>
          )}
        </PestanaContenido>
        <PestanaContenido valor='vobo'>
          <Tarjeta>
            <Tabla columnas={columnasBorrador(false)} filas={revision.pendientes} clave={(b) => b.id} buscar exportar='pila-borradores-pendientes' densa vacio='No hay borradores pendientes de visto bueno.' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='aprobados'>
          <Tarjeta>
            <Tabla columnas={columnasBorrador(true)} filas={revision.aprobados} clave={(b) => b.id} buscar exportar='pila-borradores-aprobados' densa vacio='No hay borradores aprobados abiertos.' />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>

      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        ancho='lg'
        titulo={edicion?.modo === "nueva" ? "Nueva línea en borrador" : `Ajustar línea ${t(edicion?.modo === "linea" ? edicion.linea.valores.secuencia : "")}`}
        descripcion={empleadoSel ? `${empleadoSel.cedula} · ${empleadoSel.nombre} · ${etiquetaPeriodo({ anio, mes })}` : undefined}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={ocupado} onClick={guardar}>
              Guardar borrador
            </Boton>
          </>
        }>
        {edicion && (
          <FormularioLinea valores={edicion.valores} alCambiar={(k, v) => setEdicion((e) => (e ? { ...e, valores: { ...e.valores, [k]: v } } : e))} />
        )}
      </PanelLateral>

      <Confirmar
        abierto={!!eliminar}
        alCambiar={(v) => !v && setEliminar(null)}
        titulo='Eliminar borrador'
        mensaje='Se descartará el ajuste; la línea original de la planilla no cambia.'
        textoAccion='Eliminar'
        variante='peligro'
        alConfirmar={confirmarEliminar}
      />
    </Pagina>
  );
}
