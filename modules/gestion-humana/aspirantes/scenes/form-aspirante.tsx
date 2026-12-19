"use client";

import * as React from "react";
import { HiOutlineCheckBadge, HiOutlineEye, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash, HiOutlineUserPlus, HiOutlineArrowPath, HiOutlineSparkles, HiOutlineUserGroup } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Link, useRouter } from "@/shared/i18n/routing";
import {
  AreaTexto,
  Boton,
  BotonIcono,
  Campo,
  Casilla,
  Confirmar,
  Entrada,
  Formulario,
  GrillaKpi,
  Kpi,
  Pagina,
  Persona,
  Pill,
  Selector,
  Tabla,
  Tarjeta,
  clasesBoton,
  fecha,
  notificar,
  type Columna,
  type Tono,
} from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos";
import { cambiarEstadoAspiranteServerAction, guardarAspiranteServerAction } from "@/app/[locale]/(protected)/gestion-humana/aspirantes/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAspirante } from "../models/aspirante.interface";

const SECCIONES = [
  "Información de la vacante",
  "Datos personales",
  "Información adicional",
  "Formación y habilidades",
  "Experiencia laboral",
  "Seguridad social",
  "Estilo de vida y salud",
  "Autorizaciones",
];

type Experiencia = { id: number; empresa: string; cargo: string; ingreso: string; retiro: string; motivo: string; jefe: string; telefono: string; funciones: string };

export function FormAspirante({ demo = true, aspirante, catalogos }: { demo?: boolean; aspirante?: IAspirante; catalogos: ICatalogos }) {
  const router = useRouter();
  const [activa, setActiva] = React.useState(0);
  const [exps, setExps] = React.useState<Experiencia[]>([
    { id: 1, empresa: "Clínica Central del Quindío", cargo: "Auxiliar de enfermería", ingreso: "2021-02-01", retiro: "2025-06-30", motivo: "Terminación de contrato", jefe: "Luz Dary Henao", telefono: "606 741 2233", funciones: "Atención de pacientes hospitalizados." },
  ]);
  const [autoriza, setAutoriza] = React.useState(false);
  const refs = React.useRef<(HTMLElement | null)[]>([]);
  const [n1 = "", n2 = "", a1 = "", a2 = ""] = (aspirante?.nombre ?? "").split(" ");
  const nombre1 = aspirante?.nombre1 ?? n1;
  const nombre2 = aspirante?.nombre2 ?? n2;
  const ap1 = aspirante?.apellido1 ?? a1;
  const ap2 = aspirante?.apellido2 ?? a2;

  const formRef = React.useRef<HTMLDivElement>(null);
  const valor = (n: string) => (formRef.current?.querySelector<HTMLInputElement>(`[name="${n}"]`)?.value ?? "").trim();

  const guardar = async () => {
    const nombre = [valor("nombre1"), valor("nombre2"), valor("apellido1"), valor("apellido2")].filter(Boolean).join(" ");
    const r = await ejecutarAccion(
      () =>
        guardarAspiranteServerAction({
          id: aspirante?.id,
          nombre,
          cedula: valor("cedula"),
          celular: valor("celular"),
          correo: valor("correo"),
          vacante: valor("vacante"),
          fechaNacimiento: valor("fechaNacimiento"),
          psicologo: valor("psicologo"),
          fechaRegistro: valor("fechaRegistro"),
          nombre1: valor("nombre1"),
          nombre2: valor("nombre2"),
          apellido1: valor("apellido1"),
          apellido2: valor("apellido2"),
          tipoDocumento: valor("tipoDocumento"),
          sexo: valor("sexo"),
          direccion: valor("direccion"),
          estadoCivil: valor("estadoCivil"),
        }),
      "Hoja de vida del aspirante guardada.",
    );
    if (r) router.push("/gestion-humana/aspirantes");
  };

  const aprobar = async () => {
    if (!aspirante) return;
    const r = await ejecutarAccion(() => cambiarEstadoAspiranteServerAction(aspirante.id, "Aprobado"), "Aspirante aprobado.");
    if (r) router.refresh();
  };

  const ir = (i: number) => {
    setActiva(i);
    refs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const seccion = (i: number, contenido: React.ReactNode) => (
    <section ref={(el) => void (refs.current[i] = el)} id={`sec-${i}`} className='scroll-mt-20'>
      <Tarjeta titulo={`${i + 1}. ${SECCIONES[i]}`}>{contenido}</Tarjeta>
    </section>
  );

  return (
    <Pagina
      eyebrow='Gestión humana · Aspirantes'
      titulo={aspirante ? aspirante.nombre : "Registrar aspirante"}
      demo={demo}
      acciones={
        <>
          <Boton onClick={guardar}>Guardar</Boton>
          <Boton variante='primario' icono={HiOutlineUserPlus} disabled={!autoriza || !aspirante || aspirante.estado === "Contratado"} onClick={aprobar}>
            Aprobar aspirante
          </Boton>
        </>
      }>
      <div className='grid gap-5 lg:grid-cols-[14rem_1fr]'>
        <nav aria-label='Secciones' className='rounded-xl border border-border bg-card p-2 shadow-[var(--shadow-xs)] lg:sticky lg:top-20 lg:self-start'>
          <ol className='flex flex-col gap-0.5'>
            {SECCIONES.map((s, i) => (
              <li key={s}>
                <button
                  type='button'
                  onClick={() => ir(i)}
                  className={cn("focus-ring w-full rounded-md px-2.5 py-2 text-left text-sm", activa === i ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                  {i + 1}. {s}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div ref={formRef} className='flex min-w-0 flex-col gap-4'>
          {seccion(
            0,
            <Formulario>
              <Campo etiqueta='Vacante' requerido>
                <Selector name='vacante' opciones={catalogos.cargos} defaultValue={aspirante?.vacante} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Fecha de registro'>
                <Entrada name='fechaRegistro' type='date' defaultValue={aspirante?.fechaRegistro ?? "2026-12-13"} />
              </Campo>
              <Campo etiqueta='Psicólogo asignado'>
                <Selector name='psicologo' opciones={["Ángela Toro", "Mauricio Henao"]} defaultValue={aspirante?.psicologo} vacio='Sin asignar' />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            1,
            <Formulario columnas={4}>
              <Campo etiqueta='Primer nombre' requerido>
                <Entrada name='nombre1' defaultValue={nombre1} />
              </Campo>
              <Campo etiqueta='Segundo nombre'>
                <Entrada name='nombre2' defaultValue={nombre2} />
              </Campo>
              <Campo etiqueta='Primer apellido' requerido>
                <Entrada name='apellido1' defaultValue={ap1} />
              </Campo>
              <Campo etiqueta='Segundo apellido'>
                <Entrada name='apellido2' defaultValue={ap2} />
              </Campo>
              <Campo etiqueta='Tipo de documento' requerido>
                <Selector name='tipoDocumento' opciones={["CC", "CE", "PPT", "PASAPORTE"]} defaultValue={aspirante?.tipoDocumento ?? "CC"} />
              </Campo>
              <Campo etiqueta='Sexo' requerido>
                <Selector name='sexo' opciones={[{ valor: "F", texto: "Femenino" }, { valor: "M", texto: "Masculino" }]} defaultValue={aspirante?.sexo} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Número de documento' requerido>
                <Entrada name='cedula' defaultValue={aspirante?.cedula} />
              </Campo>
              <Campo etiqueta='Fecha de nacimiento' requerido>
                <Entrada name='fechaNacimiento' type='date' defaultValue={aspirante?.fechaNacimiento} />
              </Campo>
              <Campo etiqueta='Celular' requerido>
                <Entrada name='celular' defaultValue={aspirante?.celular} />
              </Campo>
              <Campo etiqueta='Correo electrónico' className='lg:col-span-2'>
                <Entrada name='correo' type='email' defaultValue={aspirante?.correo} />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            2,
            <Formulario>
              <Campo etiqueta='Ciudad de residencia'>
                <Selector opciones={catalogos.ciudades} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Dirección'>
                <Entrada name='direccion' defaultValue={aspirante?.direccion} />
              </Campo>
              <Campo etiqueta='Estado civil'>
                <Selector name='estadoCivil' opciones={["Soltero(a)", "Casado(a)", "Unión libre", "Divorciado(a)", "Viudo(a)"]} defaultValue={aspirante?.estadoCivil} vacio='Seleccione…' />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            3,
            <Formulario>
              <Campo etiqueta='Nivel académico'>
                <Selector opciones={["Bachiller", "Técnico", "Tecnólogo", "Profesional", "Especialización", "Maestría"]} defaultValue='Técnico' />
              </Campo>
              <Campo etiqueta='Última titulación'>
                <Entrada defaultValue='Técnico en auxiliar de enfermería' />
              </Campo>
              <Campo etiqueta='Nro. tarjeta profesional'>
                <Entrada />
              </Campo>
              <Campo etiqueta='Estudios actuales' className='lg:col-span-2'>
                <Entrada placeholder='Ninguno' />
              </Campo>
              <Campo etiqueta='Herramientas ofimáticas'>
                <Selector opciones={["Básico", "Intermedio", "Avanzado"]} defaultValue='Intermedio' />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            4,
            <div className='flex flex-col gap-3'>
              {exps.map((x, i) => (
                <div key={x.id} className='rounded-lg border border-border p-4'>
                  <div className='mb-3 flex items-center justify-between'>
                    <p className='text-sm font-medium text-foreground'>Experiencia {i + 1}</p>
                    <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar experiencia' tono='peligro' onClick={() => setExps((e) => e.filter((y) => y.id !== x.id))} />
                  </div>
                  <Formulario columnas={4}>
                    <Campo etiqueta='Empresa' className='lg:col-span-2'>
                      <Entrada defaultValue={x.empresa} />
                    </Campo>
                    <Campo etiqueta='Cargo desempeñado' className='lg:col-span-2'>
                      <Entrada defaultValue={x.cargo} />
                    </Campo>
                    <Campo etiqueta='Fecha de ingreso'>
                      <Entrada type='date' defaultValue={x.ingreso} />
                    </Campo>
                    <Campo etiqueta='Fecha de retiro'>
                      <Entrada type='date' defaultValue={x.retiro} />
                    </Campo>
                    <Campo etiqueta='Jefe inmediato'>
                      <Entrada defaultValue={x.jefe} />
                    </Campo>
                    <Campo etiqueta='Teléfono'>
                      <Entrada defaultValue={x.telefono} />
                    </Campo>
                    <Campo etiqueta='Motivo de retiro' className='lg:col-span-2'>
                      <Entrada defaultValue={x.motivo} />
                    </Campo>
                    <Campo etiqueta='Funciones' className='lg:col-span-2'>
                      <AreaTexto rows={2} defaultValue={x.funciones} />
                    </Campo>
                  </Formulario>
                </div>
              ))}
              <Boton
                icono={HiOutlinePlus}
                className='self-start'
                onClick={() => setExps((e) => [...e, { id: Date.now(), empresa: "", cargo: "", ingreso: "", retiro: "", motivo: "", jefe: "", telefono: "", funciones: "" }])}>
                Agregar experiencia
              </Boton>
            </div>,
          )}
          {seccion(
            5,
            <Formulario>
              <Campo etiqueta='EPS actual'>
                <Selector opciones={catalogos.eps} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Fondo de pensiones'>
                <Selector opciones={catalogos.afp} vacio='Seleccione…' />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            6,
            <Formulario columnas={2}>
              <Campo etiqueta='¿Practica actividad física?'>
                <Selector opciones={["Sí", "No"]} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='¿Consume tabaco?'>
                <Selector opciones={["Sí", "No"]} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Enfermedades o condiciones a tener en cuenta' className='sm:col-span-2'>
                <AreaTexto rows={2} />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            7,
            <div className='flex flex-col gap-3'>
              <Casilla etiqueta='El aspirante autoriza el tratamiento de sus datos personales (Ley 1581 de 2012).' checked={autoriza} onChange={(e) => setAutoriza(e.target.checked)} />
              <div className='flex items-center gap-2 text-sm'>
                <span className='text-muted-foreground'>Consulta de inhabilidades:</span>
                <Pill tono='exito'>Sin registros</Pill>
              </div>
            </div>,
          )}
        </div>
      </div>
    </Pagina>
  );
}
