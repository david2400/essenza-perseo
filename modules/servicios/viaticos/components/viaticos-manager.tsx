"use client";

import * as React from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import { Boton, Campo, Entrada, Estado, Pagina, PanelLateral, Selector, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import { guardarViaticoServerAction, listarViaticosServerAction, obtenerViaticoServerAction } from "@/app/[locale]/(protected)/servicios/viaticos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { FormViatico, formularioVacio, type EmpleadoViatico } from "../scenes/form-viatico";
import { NombreUbicacion } from "./ubicacion";
import { VoBos } from "./vobos";
import type { IResumenViatico, ISolicitudViaticoForm, IUbicacion } from "../models/viaticos.interface";

type Estado = "P" | "A" | "T";
const ESTADOS = [
  { valor: "P", texto: "Pendientes" },
  { valor: "A", texto: "Aprobadas" },
  { valor: "T", texto: "Todas" },
];
const textoEstado = (s: string) => (s === "A" ? "Aprobada" : s === "P" ? "Pendiente" : s);

/** Solicitudes de viáticos (SolicitudViaticos del PHP): listado con totales por tipo de gasto y formulario. */
export function ViaticosManager({ demo = true, inicial, empleados, departamentos }: { demo?: boolean; inicial: IResumenViatico[]; empleados: EmpleadoViatico[]; departamentos: IUbicacion[] }) {
  const [filas, setFilas] = React.useState(inicial);
  const [estado, setEstado] = React.useState<Estado>("T");
  const [desde, setDesde] = React.useState("");
  const [edicion, setEdicion] = React.useState<{ id: number | null; form: ISolicitudViaticoForm; bloqueada: boolean } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const consultar = async (e: Estado = estado, d = desde) => {
    const r = await ejecutarAccion(() => listarViaticosServerAction(e, d || null));
    if (r) setFilas(r);
  };

  const abrir = async (f: IResumenViatico) => {
    const s = await ejecutarAccion(() => obtenerViaticoServerAction(f.id));
    if (!s) return;
    const { empleadoId, motivo, observaciones, fechaSalida, horaSalida, fechaRegreso, horaRegreso, destinoDepartamento, destinoCiudad, necesidades, desayunos, almuerzos, cenas, transporte1, transporte2, detalles } = s;
    setEdicion({
      id: s.id,
      form: { empleadoId, motivo, observaciones, fechaSalida, horaSalida, fechaRegreso, horaRegreso, destinoDepartamento, destinoCiudad, necesidades, desayunos, almuerzos, cenas, transporte1, transporte2, detalles },
      bloqueada: !!(s.vobos.jefeArea || s.vobos.jefeUnidad || s.vobos.nomina),
    });
  };

  const guardar = async () => {
    if (!edicion) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarViaticoServerAction(edicion.id, edicion.form), edicion.id ? "Solicitud actualizada." : "Solicitud registrada.");
    setOcupado(false);
    if (r) {
      setEdicion(null);
      void consultar();
    }
  };

  const f = edicion?.form;
  const valido = !!f && f.empleadoId > 0 && !!f.motivo.trim() && !!f.fechaSalida && !!f.fechaRegreso && f.destinoDepartamento != null && f.destinoCiudad != null;

  const columnas: Columna<IResumenViatico>[] = [
    { id: "id", titulo: "N.º", valor: (s) => s.id },
    { id: "emp", titulo: "Funcionario", valor: (s) => s.nombre || s.cedula, celda: (s) => <div><div>{s.nombre || "—"}</div><div className='text-xs text-muted-foreground'>{s.cedula}</div></div> },
    { id: "des", titulo: "Destino", celda: (s) => <NombreUbicacion departamentos={departamentos} departamento={s.destinoDepartamento} ciudad={s.destinoCiudad} /> },
    { id: "fec", titulo: "Viaje", valor: (s) => s.fechaSalida, celda: (s) => `${fecha(s.fechaSalida)} – ${fecha(s.fechaRegreso)}` },
    { id: "tra", titulo: "Transporte", valor: (s) => s.aereo + s.intermunicipal + s.municipal + s.recorrido + s.transporteLocal, celda: (s) => cop(s.aereo + s.intermunicipal + s.municipal + s.recorrido + s.transporteLocal), alinear: "der" },
    { id: "alo", titulo: "Alojamiento", valor: (s) => s.alojamiento, celda: (s) => cop(s.alojamiento), alinear: "der" },
    { id: "ali", titulo: "Alimentación", valor: (s) => s.alimentacion, celda: (s) => cop(s.alimentacion), alinear: "der" },
    { id: "imp", titulo: "Representación", valor: (s) => s.imprevistos, celda: (s) => cop(s.imprevistos), alinear: "der" },
    { id: "tot", titulo: "Total", valor: (s) => s.total, celda: (s) => <strong>{cop(s.total)}</strong>, alinear: "der" },
    { id: "vob", titulo: "VoBo", celda: (s) => <VoBos vobos={s.vobos} /> },
    { id: "est", titulo: "Estado", valor: (s) => textoEstado(s.estado), celda: (s) => <Estado valor={textoEstado(s.estado)} /> },
  ];

  return (
    <Pagina
      eyebrow='Servicios'
      titulo='Solicitud de viáticos'
      descripcion='Solicitudes por funcionario con las tarifas de su jerarquía. Requieren VoBo del jefe de área, del jefe de unidad y de nómina.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlinePlus} onClick={() => setEdicion({ id: null, form: formularioVacio(), bloqueada: false })}>
          Nueva solicitud
        </Boton>
      }>
      <Tarjeta>
        <div className='flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Estado'>
            <Selector className='w-40' value={estado} onChange={(e) => (setEstado(e.target.value as Estado), void consultar(e.target.value as Estado))} opciones={ESTADOS} />
          </Campo>
          <Campo etiqueta='Salida desde' htmlFor='via-desde'>
            <Entrada id='via-desde' type='date' value={desde} onChange={(e) => (setDesde(e.target.value), void consultar(estado, e.target.value))} />
          </Campo>
        </div>
      </Tarjeta>
      <Tarjeta>
        <Tabla columnas={columnas} filas={filas} clave={(s) => s.id} buscar exportar='solicitudes-viaticos' alSeleccionar={(s) => void abrir(s)} vacio='No hay solicitudes con esos filtros.' />
      </Tarjeta>
      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        ancho='xl'
        titulo={edicion?.id ? `Solicitud N.º ${edicion.id}` : "Nueva solicitud de viáticos"}
        descripcion={edicion?.bloqueada ? "La solicitud ya tiene VoBo y no se puede modificar." : undefined}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>{edicion?.bloqueada ? "Cerrar" : "Cancelar"}</Boton>
            {!edicion?.bloqueada && (
              <Boton variante='primario' disabled={!valido || ocupado} onClick={guardar}>
                Guardar solicitud
              </Boton>
            )}
          </>
        }>
        {edicion && <FormViatico valor={edicion.form} alCambiar={(form) => setEdicion((e) => (e ? { ...e, form } : e))} empleados={empleados} departamentos={departamentos} soloLectura={edicion.bloqueada} />}
      </PanelLateral>
    </Pagina>
  );
}
