"use client";

import * as React from "react";
import { HiOutlineDocumentArrowDown, HiOutlineEye } from "react-icons/hi2";
import {
  AreaTexto,
  Boton,
  BotonIcono,
  Campo,
  Datos,
  Entrada,
  Formulario,
  Pagina,
  PanelLateral,
  Pasos,
  PestanaContenido,
  Pestanas,
  Persona,
  Pill,
  Selector,
  Tabla,
  Tarjeta,
  cop,
  fecha,
  notificar,
  type Columna,
  type Tono,
} from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos";
import { crearVinculacionServerAction } from "@/app/[locale]/(protected)/gestion-humana/vinculacion/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ETAPAS_VINCULACION, type EstadoVinculacion, type IVinculacion } from "../models/vinculacion.interface";

const TONO: Record<EstadoVinculacion, Tono> = { Solicitada: "info", "VoBo jefe": "advertencia", "Gestión humana": "primario", Contratado: "exito", Rechazada: "peligro" };
const MOTIVOS = ["Cargo nuevo", "Reemplazo por retiro", "Reemplazo por vacaciones", "Reemplazo por licencia", "Incremento de demanda"];

/** Formato de vinculación de personal: solicitud del jefe y seguimiento hasta la contratación. */
export function VinculacionManager({ initialData, catalogos }: { initialData: IVinculacion[]; catalogos: ICatalogos }) {
  const [filas, setFilas] = React.useState(initialData);
  const [pestana, setPestana] = React.useState("nueva");
  const [ver, setVer] = React.useState<IVinculacion | null>(null);
  const [guardando, setGuardando] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const guardar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const candidato = [v("nombre1"), v("nombre2"), v("apellido1"), v("apellido2")].filter(Boolean).join(" ");
    if (!v("unidad") || !v("cargo") || !v("tipoContrato") || !v("cedula") || !candidato || !v("fechaInicio")) {
      notificar("Complete los campos obligatorios de la solicitud y del candidato.", "error");
      return;
    }
    setGuardando(true);
    const r = await ejecutarAccion(
      () =>
        crearVinculacionServerAction({
          fecha: v("fecha"),
          solicitante: v("solicitante"),
          unidad: v("unidad"),
          area: v("area"),
          cargo: v("cargo"),
          tipoContrato: v("tipoContrato"),
          motivo: v("motivo"),
          candidato,
          cedula: v("cedula"),
          fechaInicio: v("fechaInicio"),
          salario: Number(v("salario")) || 0,
        }),
      "Solicitud de vinculación registrada.",
    );
    setGuardando(false);
    if (r) {
      setFilas((fs) => [r, ...fs]);
      formRef.current?.reset();
      setPestana("historico");
    }
  };

  const columnas: Columna<IVinculacion>[] = [
    { id: "f", titulo: "Fecha", valor: (v) => v.fecha, celda: (v) => fecha(v.fecha) },
    { id: "c", titulo: "Candidato", valor: (v) => `${v.candidato} ${v.cedula}`, celda: (v) => <Persona nombre={v.candidato} detalle={`CC ${v.cedula}`} />, fija: true },
    { id: "cg", titulo: "Cargo", valor: (v) => v.cargo },
    { id: "u", titulo: "Unidad", valor: (v) => v.unidad },
    { id: "t", titulo: "Tipo de contrato", valor: (v) => v.tipoContrato },
    { id: "s", titulo: "Solicitante", valor: (v) => v.solicitante },
    { id: "e", titulo: "Estado", valor: (v) => v.estado, celda: (v) => <Pill tono={TONO[v.estado]}>{v.estado}</Pill> },
    { id: "a", titulo: <span className='sr-only'>Acciones</span>, alinear: "der", celda: (v) => <BotonIcono icono={HiOutlineEye} etiqueta='Ver solicitud' onClick={() => setVer(v)} /> },
  ];

  return (
    <Pagina eyebrow='Gestión humana' titulo='Formato de vinculación de personal' descripcion='Solicitud de vinculación que diligencia el jefe y aprueba Gestión humana antes de crear el empleado.' demo>
      <Pestanas
        valor={pestana}
        alCambiar={setPestana}
        items={[
          { valor: "nueva", texto: "Nueva solicitud" },
          { valor: "historico", texto: "Histórico de solicitudes", conteo: filas.length },
        ]}>
        <PestanaContenido valor='nueva'>
          <form ref={formRef} onSubmit={guardar} className='grid gap-4 lg:grid-cols-[1fr_17rem]'>
            <div className='flex min-w-0 flex-col gap-4'>
              <Tarjeta titulo='Solicitud'>
                <Formulario>
                  <Campo etiqueta='Fecha' requerido>
                    <Entrada name='fecha' type='date' defaultValue='2026-12-14' />
                  </Campo>
                  <Campo etiqueta='Funcionario solicitante' requerido>
                    <Entrada name='solicitante' />
                  </Campo>
                  <Campo etiqueta='Unidad' requerido>
                    <Selector name='unidad' opciones={catalogos.unidades} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Área'>
                    <Selector name='area' opciones={catalogos.areas} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Cargo' requerido>
                    <Selector name='cargo' opciones={catalogos.cargos} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Tipo de contrato' requerido>
                    <Selector name='tipoContrato' opciones={catalogos.tiposContrato} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Motivo de vinculación'>
                    <Selector name='motivo' opciones={MOTIVOS} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Reemplazo de'>
                    <Entrada name='reemplazo' placeholder='Nombre del funcionario' />
                  </Campo>
                  <Campo etiqueta='Programador de turno'>
                    <Entrada name='programador' />
                  </Campo>
                </Formulario>
              </Tarjeta>
              <Tarjeta titulo='Candidato'>
                <Formulario columnas={3}>
                  <Campo etiqueta='Cédula' requerido>
                    <Entrada name='cedula' inputMode='numeric' />
                  </Campo>
                  <Campo etiqueta='Primer nombre' requerido>
                    <Entrada name='nombre1' />
                  </Campo>
                  <Campo etiqueta='Segundo nombre'>
                    <Entrada name='nombre2' />
                  </Campo>
                  <Campo etiqueta='Primer apellido' requerido>
                    <Entrada name='apellido1' />
                  </Campo>
                  <Campo etiqueta='Segundo apellido'>
                    <Entrada name='apellido2' />
                  </Campo>
                  <Campo etiqueta='Teléfono'>
                    <Entrada name='telefono' inputMode='tel' />
                  </Campo>
                </Formulario>
              </Tarjeta>
              <Tarjeta titulo='Condiciones'>
                <Formulario>
                  <Campo etiqueta='Fecha de inicio' requerido>
                    <Entrada name='fechaInicio' type='date' />
                  </Campo>
                  <Campo etiqueta='Duración del contrato'>
                    <Entrada name='duracion' placeholder='Ej. 6 meses' />
                  </Campo>
                  <Campo etiqueta='Salario'>
                    <Entrada name='salario' type='number' min={0} step={1000} />
                  </Campo>
                  <Campo etiqueta='Actividades a realizar' className='lg:col-span-3'>
                    <AreaTexto name='actividades' rows={3} />
                  </Campo>
                  <Campo etiqueta='Observaciones' className='lg:col-span-3'>
                    <AreaTexto name='observaciones' rows={2} />
                  </Campo>
                </Formulario>
              </Tarjeta>
            </div>
            <div className='flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start'>
              <Tarjeta titulo='Estado de la solicitud'>
                <Pasos pasos={ETAPAS_VINCULACION} actual={0} />
              </Tarjeta>
              <Boton type='submit' variante='primario' disabled={guardando}>
                Guardar solicitud
              </Boton>
            </div>
          </form>
        </PestanaContenido>
        <PestanaContenido valor='historico'>
          <Tarjeta>
            <Tabla columnas={columnas} filas={filas} clave={(v) => v.id} buscar='Buscar candidato o cargo' exportar='vinculaciones' />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <PanelLateral
        abierto={ver !== null}
        alCambiar={(v) => !v && setVer(null)}
        titulo={ver?.candidato ?? ""}
        descripcion={ver ? `Solicitud del ${fecha(ver.fecha)}` : undefined}
        ancho='lg'
        pie={
          <Boton icono={HiOutlineDocumentArrowDown} onClick={() => notificar("El formato PDF se generará cuando perseo_java exponga el reporte.")}>
            Abrir formato PDF
          </Boton>
        }>
        {ver ? (
          <div className='flex flex-col gap-5'>
            <Pasos pasos={ETAPAS_VINCULACION} actual={Math.max(0, ETAPAS_VINCULACION.indexOf(ver.estado))} />
            <Datos
              columnas={2}
              items={[
                { etiqueta: "Cédula", valor: ver.cedula },
                { etiqueta: "Estado", valor: <Pill tono={TONO[ver.estado]}>{ver.estado}</Pill> },
                { etiqueta: "Unidad", valor: ver.unidad },
                { etiqueta: "Área", valor: ver.area },
                { etiqueta: "Cargo", valor: ver.cargo },
                { etiqueta: "Tipo de contrato", valor: ver.tipoContrato },
                { etiqueta: "Motivo", valor: ver.motivo },
                { etiqueta: "Solicitante", valor: ver.solicitante },
                { etiqueta: "Fecha de inicio", valor: fecha(ver.fechaInicio) },
                { etiqueta: "Salario", valor: cop(ver.salario) },
              ]}
            />
          </div>
        ) : null}
      </PanelLateral>
    </Pagina>
  );
}
