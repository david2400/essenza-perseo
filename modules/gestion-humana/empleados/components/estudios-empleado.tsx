"use client";

import * as React from "react";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { useRouter } from "@/shared/i18n/routing";
import { Boton, BotonIcono, Campo, Confirmar, Entrada, Formulario, PanelLateral, Pill, Selector, Tabla, Tarjeta, usePanel } from "@/components/perseo";
import { guardarEstudioServerAction, inactivarFamiliarServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import { SelectorUbicacion } from "@/modules/servicios/viaticos/components/ubicacion";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IUbicacion } from "@/server/domains/servicios/viaticos/types";
import type { IEstudio, IEstudioForm, IOpcionesHojaVida } from "../models/empleado.interface";
import { opcionesPara, useFormularioPanel } from "../utils/formulario";
import { erroresEstudio } from "../utils/reglas-familia";

const VACIO: IEstudioForm = { tipo: "", titulo: "", institucion: "", tipoPeriodo: "", periodos: "", finalizado: "", anio: "", departamento: "", ciudad: "", soporte: "" };

/** Estudios del empleado (Estudios_controller del PHP): crear, editar e inactivar. */
export function EstudiosEmpleado({ empleadoId, estudios, opciones, departamentos }: { empleadoId: number; estudios: IEstudio[]; opciones: IOpcionesHojaVida; departamentos: IUbicacion[] }) {
  const router = useRouter();
  const panel = usePanel<IEstudio>();
  const [retirar, setRetirar] = React.useState<IEstudio | null>(null);
  return (
    <Tarjeta
      titulo='Estudios'
      acciones={
        <Boton tamano='sm' icono={HiOutlinePlus} onClick={() => panel.abrir()}>
          Agregar estudio
        </Boton>
      }>
      <Tabla
        densa
        clave={(s) => s.id}
        filas={estudios}
        vacio='Sin estudios registrados.'
        columnas={[
          { id: "tipo", titulo: "Tipo", valor: (s) => s.tipo },
          {
            id: "titulo",
            titulo: "Título",
            valor: (s) => s.titulo,
            celda: (s) => (
              <span className='flex flex-wrap items-center gap-2 font-medium'>
                {s.titulo}
                {s.pendiente ? <Pill tono='advertencia'>Por aprobar</Pill> : null}
              </span>
            ),
          },
          { id: "inst", titulo: "Institución", valor: (s) => s.institucion },
          { id: "per", titulo: "Nro. periodos", valor: (s) => [s.periodos, s.tipoPeriodo].filter(Boolean).join(" · ") },
          { id: "fin", titulo: "Finalizado", valor: (s) => (s.finalizado ? "Sí" : "No"), celda: (s) => <Pill tono={s.finalizado ? "exito" : "advertencia"}>{s.finalizado ? "Sí" : "En curso"}</Pill> },
          { id: "anio", titulo: "Año", valor: (s) => s.anio ?? "", celda: (s) => s.anio ?? "—" },
          { id: "ciudad", titulo: "Ciudad", valor: (s) => s.ciudad },
          { id: "soporte", titulo: "Soporte", valor: (s) => s.soporte ?? "" },
          {
            id: "acc",
            titulo: <span className='sr-only'>Acciones</span>,
            alinear: "der",
            ordenable: false,
            // Los pendientes se revisan en Actualización de datos.
            celda: (s) =>
              s.pendiente ? null : (
                <span className='inline-flex'>
                  <BotonIcono icono={HiOutlinePencilSquare} etiqueta={`Editar ${s.titulo}`} onClick={() => panel.abrir(s)} />
                  <BotonIcono icono={HiOutlineTrash} etiqueta={`Inactivar ${s.titulo}`} tono='peligro' onClick={() => setRetirar(s)} />
                </span>
              ),
          },
        ]}
      />
      <PanelEstudio
        key={`${panel.abierto}-${panel.registro?.id ?? "nuevo"}`}
        empleadoId={empleadoId}
        estudio={panel.registro}
        abierto={panel.abierto}
        alCambiar={panel.alCambiar}
        opciones={opciones}
        departamentos={departamentos}
      />
      <Confirmar
        abierto={retirar !== null}
        alCambiar={(v) => !v && setRetirar(null)}
        titulo='Inactivar estudio'
        mensaje={`«${retirar?.titulo ?? ""}» dejará de aparecer en la hoja de vida.`}
        textoAccion='Inactivar'
        variante='peligro'
        alConfirmar={async () => {
          if (retirar && (await ejecutarAccion(() => inactivarFamiliarServerAction(empleadoId, "education", retirar.id), "Se inactivó el estudio."))) router.refresh();
        }}
      />
    </Tarjeta>
  );
}

function PanelEstudio({
  empleadoId,
  estudio,
  abierto,
  alCambiar,
  opciones,
  departamentos,
}: {
  empleadoId: number;
  estudio: IEstudio | null;
  abierto: boolean;
  alCambiar: (v: boolean) => void;
  opciones: IOpcionesHojaVida;
  departamentos: IUbicacion[];
}) {
  const router = useRouter();
  const formId = React.useId();
  const inicial = estudio?.formulario ?? VACIO;
  /** Hay una ciudad guardada que el catálogo no reconoce: no se obliga a elegirla otra vez. */
  const conservada = Boolean(estudio?.ciudad) && !inicial.ciudad;
  const f = useFormularioPanel<IEstudioForm>(
    inicial,
    (d) => erroresEstudio(d, conservada),
    (d) => guardarEstudioServerAction(empleadoId, d, estudio?.id),
    () => {
      alCambiar(false);
      router.refresh();
    },
  );
  const { d, errores } = f;
  return (
    <PanelLateral
      abierto={abierto}
      alCambiar={alCambiar}
      ancho='lg'
      titulo={estudio ? "Editar estudio" : "Agregar estudio"}
      pie={
        <>
          <Boton onClick={() => alCambiar(false)}>Cancelar</Boton>
          <Boton variante='primario' type='submit' form={formId} disabled={f.ocupado}>
            Guardar
          </Boton>
        </>
      }>
      <form id={formId} onSubmit={f.enviar} noValidate>
        <Formulario columnas={2}>
          <Campo etiqueta='Tipo de estudio' requerido error={errores.tipo}>
            <Selector {...f.campo("tipo")} opciones={opcionesPara(opciones.tiposEstudio, inicial.tipo)} vacio='Seleccione…' />
          </Campo>
          <Campo etiqueta='Título obtenido' requerido error={errores.titulo}>
            <Entrada {...f.campo("titulo")} maxLength={200} />
          </Campo>
          <Campo etiqueta='Institución educativa' requerido error={errores.institucion} className='sm:col-span-2'>
            <Entrada {...f.campo("institucion")} maxLength={150} />
          </Campo>
          <Campo etiqueta='Tipo de periodo' requerido error={errores.tipoPeriodo}>
            <Selector {...f.campo("tipoPeriodo")} opciones={opcionesPara(opciones.tiposPeriodo, inicial.tipoPeriodo)} vacio='Seleccione…' />
          </Campo>
          <Campo etiqueta='Número de periodos' requerido error={errores.periodos}>
            <Entrada {...f.campo("periodos")} inputMode='numeric' maxLength={4} />
          </Campo>
          <Campo etiqueta='¿Finalizado?' requerido error={errores.finalizado}>
            <Selector
              {...f.campo("finalizado")}
              onChange={(e) => f.cambiar({ finalizado: e.target.value, ...(e.target.value === "S" ? {} : { anio: "" }) })}
              opciones={[{ valor: "S", texto: "Sí" }, { valor: "N", texto: "No" }]}
              vacio='Seleccione…'
            />
          </Campo>
          <Campo etiqueta='Año de finalización' requerido={d.finalizado === "S"} error={errores.anio}>
            <Entrada {...f.campo("anio")} inputMode='numeric' maxLength={4} disabled={d.finalizado !== "S"} />
          </Campo>
          <Campo etiqueta='Ciudad' requerido={!conservada} error={errores.ciudad} ayuda={conservada ? `Guardada: ${estudio?.ciudad}. Se conserva si no elige otra.` : undefined} className='sm:col-span-2'>
            <SelectorUbicacion
              etiqueta='Ciudad del estudio'
              departamentos={departamentos}
              departamento={d.departamento ? Number(d.departamento) : null}
              ciudad={d.ciudad ? Number(d.ciudad) : null}
              alCambiar={(a, b) => f.cambiar({ departamento: a === null ? "" : String(a), ciudad: b === null ? "" : String(b) })}
            />
          </Campo>
          <Campo etiqueta='Soporte' className='sm:col-span-2' ayuda='Número o descripción del diploma, acta o certificado.'>
            <Entrada {...f.campo("soporte")} maxLength={200} />
          </Campo>
        </Formulario>
      </form>
    </PanelLateral>
  );
}
