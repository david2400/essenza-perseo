"use client";

import * as React from "react";
import { HiOutlineEye } from "react-icons/hi2";
import { AreaTexto, Boton, BotonIcono, Campo, Datos, Entrada, Formulario, Pagina, PanelLateral, PestanaContenido, Pestanas, Persona, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna } from "@/components/perseo";
import { crearVinculacionServerAction, listarVinculacionesServerAction } from "@/app/[locale]/(protected)/gestion-humana/vinculacion/actions";
import { BuscadorEmpleado } from "@/modules/shared/components/buscador-empleado";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { INuevaVinculacion, IVinculacion, TipoVacante } from "../models/vinculacion.interface";

type Op = { valor: string; texto: string };
type Empleado = { id: number; cedula: string; nombre: string };
const VACANTES: { valor: TipoVacante; texto: string }[] = [
  { valor: "CN", texto: "Cargo nuevo" },
  { valor: "RE", texto: "Reemplazo" },
];
const vacio: INuevaVinculacion = {
  motivo: "",
  unidadId: null,
  areaId: null,
  cargoId: null,
  tipoVacante: "CN",
  reemplazadoId: null,
  nombre1: "",
  nombre2: "",
  apellido1: "",
  apellido2: "",
  cedula: "",
  celular: "",
  tipoContratoId: null,
  actividad: "",
  salario: 0,
  fechaInicio: "",
  duracion: "",
  observacion: "",
  programadorId: null,
  vobo: "",
};
const aId = (v: string) => (v ? Number(v) : null);
const opId = (v: number | null) => (v === null ? "" : String(v));

/**
 * Solicitud de vinculación de personal (VinculacionPersonal del PHP). La diligencia el jefe; el
 * solicitante, su unidad y su área los pone perseo_java con el empleado del usuario. No crea el empleado.
 */
export function VinculacionManager({
  demo = true,
  initialData,
  unidades,
  areas,
  cargos,
  tiposContrato,
  empleados,
}: {
  demo?: boolean;
  initialData: IVinculacion[];
  unidades: Op[];
  areas: Op[];
  cargos: Op[];
  tiposContrato: Op[];
  empleados: Empleado[];
}) {
  const [filas, setFilas] = React.useState(initialData);
  const [propias, setPropias] = React.useState(true);
  const [pestana, setPestana] = React.useState("nueva");
  const [ver, setVer] = React.useState<IVinculacion | null>(null);
  const [form, setForm] = React.useState<INuevaVinculacion>(vacio);
  const [clave, setClave] = React.useState(0);
  const [guardando, setGuardando] = React.useState(false);
  const cambiar = <K extends keyof INuevaVinculacion>(k: K, v: INuevaVinculacion[K]) => setForm((f) => ({ ...f, [k]: v }));
  const nombreEmpleado = (id: number | null, cedula = "") => (id ? (empleados.find((e) => e.id === id)?.nombre ?? cedula) : cedula) || "—";

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const r = await ejecutarAccion(() => crearVinculacionServerAction(form), "Solicitud de vinculación registrada.");
    setGuardando(false);
    if (r) {
      setFilas((fs) => [r, ...fs.filter((x) => x.id !== r.id)]);
      setForm(vacio);
      setClave((c) => c + 1);
      setPestana("historico");
    }
  };
  const cambiarAlcance = async (v: boolean) => {
    setPropias(v);
    const r = await ejecutarAccion(() => listarVinculacionesServerAction(v));
    if (r) setFilas(r);
  };

  const columnas: Columna<IVinculacion>[] = [
    { id: "f", titulo: "Fecha", valor: (v) => v.fecha, celda: (v) => fecha(v.fecha) },
    { id: "c", titulo: "Candidato", valor: (v) => `${v.candidato} ${v.cedula}`, celda: (v) => <Persona nombre={v.candidato} detalle={`CC ${v.cedula}`} />, fija: true },
    { id: "cg", titulo: "Cargo", valor: (v) => v.cargo },
    { id: "u", titulo: "Unidad", valor: (v) => v.unidad },
    { id: "t", titulo: "Tipo de contrato", valor: (v) => v.tipoContrato },
    { id: "s", titulo: "Solicitante", valor: (v) => nombreEmpleado(v.solicitanteId, v.solicitanteCedula) },
    { id: "e", titulo: "Estado", valor: (v) => v.estado, celda: (v) => <Pill tono={v.estado === "Creado" ? "exito" : "advertencia"}>{v.estado}</Pill> },
    { id: "a", titulo: <span className='sr-only'>Acciones</span>, alinear: "der", ordenable: false, celda: (v) => <BotonIcono icono={HiOutlineEye} etiqueta='Ver solicitud' onClick={() => setVer(v)} /> },
  ];

  return (
    <Pagina eyebrow='Gestión humana' titulo='Formato de vinculación de personal' descripcion='Solicitud de contratación que diligencia el jefe. Pasa a "Creado" cuando ya existe un empleado activo con la cédula.' demo={demo}>
      <Pestanas
        valor={pestana}
        alCambiar={setPestana}
        items={[
          { valor: "nueva", texto: "Nueva solicitud" },
          { valor: "historico", texto: "Histórico de solicitudes", conteo: filas.length },
        ]}>
        <PestanaContenido valor='nueva'>
          <form key={clave} onSubmit={guardar} className='flex min-w-0 flex-col gap-4'>
            <Tarjeta titulo='Solicitud' descripcion='El solicitante es el empleado del usuario que registra la solicitud.'>
              <Formulario>
                <Campo etiqueta='Unidad' requerido>
                  <Selector value={opId(form.unidadId)} onChange={(e) => cambiar("unidadId", aId(e.target.value))} opciones={unidades} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Área' requerido>
                  <Selector value={opId(form.areaId)} onChange={(e) => cambiar("areaId", aId(e.target.value))} opciones={areas} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Cargo' requerido>
                  <Selector value={opId(form.cargoId)} onChange={(e) => cambiar("cargoId", aId(e.target.value))} opciones={cargos} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Tipo de contrato' requerido>
                  <Selector value={opId(form.tipoContratoId)} onChange={(e) => cambiar("tipoContratoId", aId(e.target.value))} opciones={tiposContrato} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Tipo de vacante' requerido>
                  <Selector value={form.tipoVacante} onChange={(e) => setForm((f) => ({ ...f, tipoVacante: e.target.value as TipoVacante, reemplazadoId: e.target.value === "CN" ? null : f.reemplazadoId }))} opciones={VACANTES} />
                </Campo>
                {form.tipoVacante === "RE" ? (
                  <Campo etiqueta='Reemplazo de' requerido>
                    <BuscadorEmpleado id='vin-reemplazado' empleados={empleados} alElegir={(e) => cambiar("reemplazadoId", e?.id ?? null)} />
                  </Campo>
                ) : null}
                <Campo etiqueta='Programador de turno'>
                  <BuscadorEmpleado id='vin-programador' empleados={empleados} alElegir={(e) => cambiar("programadorId", e?.id ?? null)} />
                </Campo>
                <Campo etiqueta='Motivo de vinculación' requerido className='lg:col-span-3'>
                  <AreaTexto rows={2} value={form.motivo} onChange={(e) => cambiar("motivo", e.target.value)} />
                </Campo>
              </Formulario>
            </Tarjeta>
            <Tarjeta titulo='Candidato'>
              <Formulario>
                <Campo etiqueta='Cédula' requerido ayuda='3 a 15 dígitos'>
                  <Entrada inputMode='numeric' value={form.cedula} onChange={(e) => cambiar("cedula", e.target.value.replace(/\D/g, ""))} maxLength={15} />
                </Campo>
                <Campo etiqueta='Primer nombre' requerido>
                  <Entrada value={form.nombre1} onChange={(e) => cambiar("nombre1", e.target.value)} />
                </Campo>
                <Campo etiqueta='Segundo nombre'>
                  <Entrada value={form.nombre2} onChange={(e) => cambiar("nombre2", e.target.value)} />
                </Campo>
                <Campo etiqueta='Primer apellido' requerido>
                  <Entrada value={form.apellido1} onChange={(e) => cambiar("apellido1", e.target.value)} />
                </Campo>
                <Campo etiqueta='Segundo apellido'>
                  <Entrada value={form.apellido2} onChange={(e) => cambiar("apellido2", e.target.value)} />
                </Campo>
                <Campo etiqueta='Celular' requerido>
                  <Entrada type='tel' value={form.celular} onChange={(e) => cambiar("celular", e.target.value)} />
                </Campo>
              </Formulario>
            </Tarjeta>
            <Tarjeta titulo='Condiciones'>
              <Formulario>
                <Campo etiqueta='Fecha de inicio' requerido>
                  <Entrada type='date' value={form.fechaInicio} onChange={(e) => cambiar("fechaInicio", e.target.value)} />
                </Campo>
                <Campo etiqueta='Duración del contrato' requerido>
                  <Entrada value={form.duracion} maxLength={100} onChange={(e) => cambiar("duracion", e.target.value)} />
                </Campo>
                <Campo etiqueta='Salario' requerido>
                  <Entrada type='number' min={0} value={form.salario || ""} onChange={(e) => cambiar("salario", Number(e.target.value))} />
                </Campo>
                <Campo etiqueta='Actividades a realizar' className='lg:col-span-3'>
                  <AreaTexto rows={2} value={form.actividad} onChange={(e) => cambiar("actividad", e.target.value)} />
                </Campo>
                <Campo etiqueta='Observaciones' className='lg:col-span-3'>
                  <AreaTexto rows={2} value={form.observacion} onChange={(e) => cambiar("observacion", e.target.value)} />
                </Campo>
                <Campo etiqueta='Visto bueno' ayuda='Texto libre, como en el PHP (usuario y fecha)'>
                  <Entrada value={form.vobo} maxLength={50} onChange={(e) => cambiar("vobo", e.target.value)} />
                </Campo>
              </Formulario>
            </Tarjeta>
            <div className='flex justify-end gap-2'>
              <Boton type='button' onClick={() => (setForm(vacio), setClave((c) => c + 1))}>
                Limpiar
              </Boton>
              <Boton type='submit' variante='primario' disabled={guardando}>
                {guardando ? "Guardando…" : "Guardar solicitud"}
              </Boton>
            </div>
          </form>
        </PestanaContenido>
        <PestanaContenido valor='historico'>
          <Tarjeta
            sinPadding
            acciones={
              <Selector aria-label='Alcance' className='w-52' value={propias ? "1" : "0"} onChange={(e) => void cambiarAlcance(e.target.value === "1")} opciones={[{ valor: "1", texto: "Mis solicitudes" }, { valor: "0", texto: "Todas las solicitudes" }]} />
            }>
            <Tabla columnas={columnas} filas={filas} clave={(v) => v.id} buscar='Buscar candidato o cargo' exportar='vinculaciones' densa vacio='Sin solicitudes.' />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <PanelLateral abierto={ver !== null} alCambiar={(v) => !v && setVer(null)} titulo={ver?.candidato ?? ""} descripcion={ver ? `Solicitud del ${fecha(ver.fecha)}` : undefined} ancho='lg'>
        {ver ? (
          <Datos
            columnas={2}
            items={[
              { etiqueta: "Cédula", valor: ver.cedula },
              { etiqueta: "Estado", valor: <Pill tono={ver.estado === "Creado" ? "exito" : "advertencia"}>{ver.estado}</Pill> },
              { etiqueta: "Celular", valor: ver.celular || "—" },
              { etiqueta: "Contratado el", valor: ver.fechaContratacion ? fecha(ver.fechaContratacion) : "—" },
              { etiqueta: "Unidad", valor: ver.unidad || "—" },
              { etiqueta: "Área", valor: ver.area || "—" },
              { etiqueta: "Cargo", valor: ver.cargo || "—" },
              { etiqueta: "Tipo de contrato", valor: ver.tipoContrato || "—" },
              { etiqueta: "Tipo de vacante", valor: ver.tipoVacante === "CN" ? "Cargo nuevo" : `Reemplazo de ${nombreEmpleado(ver.reemplazadoId, ver.reemplazadoCedula)}` },
              { etiqueta: "Solicitante", valor: nombreEmpleado(ver.solicitanteId, ver.solicitanteCedula) },
              { etiqueta: "Fecha de inicio", valor: fecha(ver.fechaInicio) },
              { etiqueta: "Duración", valor: ver.duracion || "—" },
              { etiqueta: "Salario", valor: cop(ver.salario) },
              { etiqueta: "Programador de turno", valor: nombreEmpleado(ver.programadorId) },
              { etiqueta: "Motivo", valor: ver.motivo || "—" },
              { etiqueta: "Actividades", valor: ver.actividad || "—" },
              { etiqueta: "Observaciones", valor: ver.observacion || "—" },
              { etiqueta: "Visto bueno", valor: ver.vobo || "—" },
            ]}
          />
        ) : null}
      </PanelLateral>
    </Pagina>
  );
}
