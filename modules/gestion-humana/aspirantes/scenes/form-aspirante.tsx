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
  Selector,
  Tabla,
  Tarjeta,
  clasesBoton,
  notificar,
  type Columna,
  type Tono,
} from "@/components/perseo";
import { hoyColombia } from "@/components/perseo/formato";
import { SelectorUbicacion } from "@/modules/servicios/viaticos/components/ubicacion";
import type { ICatalogos } from "@/server/domains/catalogos";
import type { IUbicacion } from "@/server/domains/servicios/viaticos/types";
import { TIPOS_DOCUMENTO, conGuardada } from "@/server/domains/gestion-humana/empleados/identidad";
import type { IOpcion } from "@/server/domains/gestion-humana/empleados/types";
import { cambiarEstadoAspiranteServerAction, guardarAspiranteServerAction } from "@/app/[locale]/(protected)/gestion-humana/aspirantes/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAspirante, IExperienciaAspirante } from "../models/aspirante.interface";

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

/** El sistema guarda hasta tres experiencias por aspirante. */
const MAX_EXPERIENCIAS = 3;

export function FormAspirante({ demo = true, aspirante, catalogos, departamentos, tiposDocumento }: { demo?: boolean; aspirante?: IAspirante; catalogos: ICatalogos; departamentos: IUbicacion[]; tiposDocumento: IOpcion[] }) {
  const router = useRouter();
  const [activa, setActiva] = React.useState(0);
  const [exps, setExps] = React.useState<IExperienciaAspirante[]>(aspirante?.experiencias ?? []);
  const [autoriza, setAutoriza] = React.useState(aspirante?.autoriza ?? false);
  const [lugar, setLugar] = React.useState({ departamento: aspirante?.departamentoId ?? null, ciudad: aspirante?.ciudadId ?? null });
  const [ocupado, setOcupado] = React.useState(false);
  /** Al crear se piden; al editar solo si el usuario tiene permiso para verlos. */
  const conSalud = !aspirante || aspirante.saludVisible !== false;
  const editarExp = (posicion: number, campo: keyof IExperienciaAspirante) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const texto = e.target.value;
    setExps((xs) => xs.map((x) => (x.posicion === posicion ? { ...x, [campo]: texto } : x)));
  };
  const agregarExp = () =>
    setExps((xs) => {
      const posicion = [1, 2, 3].find((n) => !xs.some((x) => x.posicion === n));
      if (!posicion) return xs;
      return [...xs, { posicion, empresa: "", cargo: "", ingreso: "", retiro: "", motivo: "", jefe: "", telefono: "", funciones: "" }].sort((a, b) => a.posicion - b.posicion);
    });
  const refs = React.useRef<(HTMLElement | null)[]>([]);
  const [n1 = "", n2 = "", a1 = "", a2 = ""] = (aspirante?.nombre ?? "").split(" ");
  const nombre1 = aspirante?.nombre1 ?? n1;
  const nombre2 = aspirante?.nombre2 ?? n2;
  const ap1 = aspirante?.apellido1 ?? a1;
  const ap2 = aspirante?.apellido2 ?? a2;

  const formRef = React.useRef<HTMLDivElement>(null);
  const valor = (n: string) => (formRef.current?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${n}"]`)?.value ?? "").trim();

  const enviar = async (): Promise<IAspirante | null> => {
    if (lugar.departamento !== null && lugar.ciudad === null) {
      notificar("Elija el municipio de residencia.", "error");
      return null;
    }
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
          departamentoId: lugar.departamento,
          ciudadId: lugar.ciudad,
          nivelAcademico: valor("nivelAcademico"),
          titulacion: valor("titulacion"),
          tarjetaProfesional: valor("tarjetaProfesional"),
          estudiosActuales: valor("estudiosActuales"),
          ofimatica: valor("ofimatica"),
          eps: valor("eps"),
          afp: valor("afp"),
          deporte: valor("deporte"),
          autoriza,
          inhabilidades: valor("inhabilidades"),
          experiencias: exps,
          ...(conSalud ? { fuma: valor("fuma"), enfermedad: valor("enfermedad") } : {}),
        }),
      "Hoja de vida del aspirante guardada.",
    );
    // Sin permiso sobre datos sensibles, Perseo guarda lo demás y deja la salud como estaba: hay que decirlo.
    const fuma = valor("fuma");
    if (r && !demo && conSalud && ((fuma === "Sí" && r.fuma !== "Sí") || (valor("enfermedad") !== "" && r.enfermedad !== valor("enfermedad")))) {
      notificar("Los datos de salud no se guardaron: su usuario no tiene permiso para modificarlos o verlos.", "error");
    }
    return r;
  };

  const guardar = async () => {
    setOcupado(true);
    const r = await enviar();
    setOcupado(false);
    if (r) router.push("/gestion-humana/aspirantes");
  };

  const aprobar = async () => {
    if (!aspirante) return;
    setOcupado(true);
    // Primero se guarda lo que está en pantalla, incluida la autorización de datos.
    const guardado = await enviar();
    if (!guardado) return setOcupado(false);
    const r = await ejecutarAccion(() => cambiarEstadoAspiranteServerAction(aspirante.id, "Aprobado"), "Aspirante aprobado.");
    setOcupado(false);
    if (r) router.push("/gestion-humana/aspirantes");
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
          <Boton disabled={ocupado} onClick={guardar}>
            Guardar
          </Boton>
          <Boton variante='primario' icono={HiOutlineUserPlus} disabled={ocupado || !autoriza || !aspirante || aspirante.estado === "Contratado" || aspirante.estado === "Aprobado"} onClick={aprobar}>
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
                <Entrada name='fechaRegistro' type='date' readOnly defaultValue={aspirante?.fechaRegistro ?? hoyColombia()} />
              </Campo>
              <Campo etiqueta='Psicólogo asignado'>
                <Entrada name='psicologo' maxLength={500} defaultValue={aspirante?.psicologo} placeholder='Sin asignar' />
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
                <Selector name='tipoDocumento' opciones={conGuardada(tiposDocumento, TIPOS_DOCUMENTO, aspirante?.tipoDocumento ?? "")} defaultValue={aspirante?.tipoDocumento ?? (tiposDocumento.some((o) => o.valor === "CC" && o.activo) ? "CC" : "")} vacio='Seleccione…' />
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
                <SelectorUbicacion etiqueta='Ciudad de residencia' departamentos={departamentos} departamento={lugar.departamento} ciudad={lugar.ciudad} alCambiar={(departamento, ciudad) => setLugar({ departamento, ciudad })} />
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
                <Selector name='nivelAcademico' opciones={["Bachiller", "Técnico", "Tecnólogo", "Profesional", "Especialización", "Maestría"]} defaultValue={aspirante?.nivelAcademico ?? ""} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Última titulación'>
                <Entrada name='titulacion' maxLength={500} defaultValue={aspirante?.titulacion} />
              </Campo>
              <Campo etiqueta='Nro. tarjeta profesional'>
                <Entrada name='tarjetaProfesional' maxLength={20} defaultValue={aspirante?.tarjetaProfesional} />
              </Campo>
              <Campo etiqueta='Estudios actuales' className='lg:col-span-2'>
                <Entrada name='estudiosActuales' maxLength={500} defaultValue={aspirante?.estudiosActuales} placeholder='Ninguno' />
              </Campo>
              <Campo etiqueta='Herramientas ofimáticas'>
                <Selector name='ofimatica' opciones={["Básico", "Intermedio", "Avanzado"]} defaultValue={aspirante?.ofimatica ?? ""} vacio='Seleccione…' />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            4,
            <div className='flex flex-col gap-3'>
              {exps.length === 0 ? <p className='text-sm text-muted-foreground'>Sin experiencia laboral registrada.</p> : null}
              {exps.map((x) => (
                <div key={x.posicion} className='rounded-lg border border-border p-4'>
                  <div className='mb-3 flex items-center justify-between'>
                    <p className='text-sm font-medium text-foreground'>Experiencia {x.posicion}</p>
                    <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar experiencia' tono='peligro' onClick={() => setExps((e) => e.filter((y) => y.posicion !== x.posicion))} />
                  </div>
                  <Formulario columnas={4}>
                    <Campo etiqueta='Empresa' className='lg:col-span-2'>
                      <Entrada maxLength={200} value={x.empresa} onChange={editarExp(x.posicion, "empresa")} />
                    </Campo>
                    <Campo etiqueta='Cargo desempeñado' className='lg:col-span-2'>
                      <Entrada maxLength={150} value={x.cargo} onChange={editarExp(x.posicion, "cargo")} />
                    </Campo>
                    <Campo etiqueta='Fecha de ingreso'>
                      <Entrada type='date' value={x.ingreso} onChange={editarExp(x.posicion, "ingreso")} />
                    </Campo>
                    <Campo etiqueta='Fecha de retiro'>
                      <Entrada type='date' value={x.retiro} onChange={editarExp(x.posicion, "retiro")} />
                    </Campo>
                    <Campo etiqueta='Jefe inmediato'>
                      <Entrada maxLength={150} value={x.jefe} onChange={editarExp(x.posicion, "jefe")} />
                    </Campo>
                    <Campo etiqueta='Teléfono'>
                      <Entrada maxLength={20} value={x.telefono} onChange={editarExp(x.posicion, "telefono")} />
                    </Campo>
                    <Campo etiqueta='Motivo de retiro' className='lg:col-span-2'>
                      <Entrada maxLength={500} value={x.motivo} onChange={editarExp(x.posicion, "motivo")} />
                    </Campo>
                    <Campo etiqueta='Funciones' className='lg:col-span-2'>
                      <AreaTexto rows={2} value={x.funciones} onChange={editarExp(x.posicion, "funciones")} />
                    </Campo>
                  </Formulario>
                </div>
              ))}
              {exps.length < MAX_EXPERIENCIAS ? (
                <Boton icono={HiOutlinePlus} className='self-start' onClick={agregarExp}>
                  Agregar experiencia
                </Boton>
              ) : (
                <p className='text-xs text-muted-foreground'>Se pueden registrar máximo {MAX_EXPERIENCIAS} experiencias.</p>
              )}
            </div>,
          )}
          {seccion(
            5,
            <Formulario>
              <Campo etiqueta='EPS actual'>
                <Selector name='eps' opciones={catalogos.eps} defaultValue={aspirante?.eps ?? ""} vacio='Seleccione…' />
              </Campo>
              <Campo etiqueta='Fondo de pensiones'>
                <Selector name='afp' opciones={catalogos.afp} defaultValue={aspirante?.afp ?? ""} vacio='Seleccione…' />
              </Campo>
            </Formulario>,
          )}
          {seccion(
            6,
            <Formulario columnas={2}>
              <Campo etiqueta='¿Practica actividad física?'>
                <Selector name='deporte' opciones={["Sí", "No"]} defaultValue={aspirante?.deporte ?? ""} vacio='Seleccione…' />
              </Campo>
              {conSalud ? (
                <>
                  <Campo etiqueta='¿Consume tabaco?'>
                    <Selector name='fuma' opciones={["Sí", "No"]} defaultValue={aspirante?.fuma ?? ""} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Enfermedades o condiciones a tener en cuenta' className='sm:col-span-2'>
                    <AreaTexto name='enfermedad' rows={2} defaultValue={aspirante?.enfermedad} />
                  </Campo>
                </>
              ) : (
                <p className='self-center text-sm text-muted-foreground'>Su usuario no tiene permiso para ver los datos de salud. Se conservan como están.</p>
              )}
            </Formulario>,
          )}
          {seccion(
            7,
            <div className='flex flex-col gap-3'>
              <Casilla etiqueta='El aspirante autoriza el tratamiento de sus datos personales (Ley 1581 de 2012).' checked={autoriza} onChange={(e) => setAutoriza(e.target.checked)} />
              <Campo etiqueta='Consulta de inhabilidades' ayuda='Escriba el resultado de la consulta.'>
                <Entrada name='inhabilidades' maxLength={500} defaultValue={aspirante?.inhabilidades} placeholder='Sin consultar' />
              </Campo>
            </div>,
          )}
        </div>
      </div>
    </Pagina>
  );
}
