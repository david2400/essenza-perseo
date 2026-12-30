"use client";

import * as React from "react";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { useRouter } from "@/shared/i18n/routing";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Datos, Entrada, Estado, Formulario, PanelLateral, Selector, Tabla, Tarjeta, cop, fecha, usePanel } from "@/components/perseo";
import { guardarConyugeServerAction, guardarPersonaACargoServerAction, inactivarFamiliarServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IConyuge, IConyugeForm, IDatosPersona, IOpcion, IPersonaACargo, IPersonaACargoForm } from "../models/empleado.interface";
import { TIPOS_DOCUMENTO, conGuardada } from "@/server/domains/gestion-humana/empleados/identidad";
import { opcionesPara, useFormularioPanel, type PropiedadesCampo } from "../utils/formulario";
import { erroresConyuge, erroresPersonaACargo, type Errores } from "../utils/reglas-familia";
import { SIN_DATO, dato, datoFecha, edad, numero, sexoTexto } from "../utils/textos";

const PERSONA: IDatosPersona = { tipoDocumento: "", documento: "", nombre1: "", nombre2: "", apellido1: "", apellido2: "", sexo: "", fechaNacimiento: "", ocupacion: "" };

/** Cónyuge (Conyugues_controller) y personas a cargo (PersonasACargo_controller): crear, editar e inactivar. */
export function FamiliaEmpleado({ empleadoId, personas, conyuge, parentescos, tiposDocumento }: { empleadoId: number; personas: IPersonaACargo[]; conyuge: IConyuge | null; parentescos: IOpcion[]; tiposDocumento: IOpcion[] }) {
  const router = useRouter();
  const panelConyuge = usePanel<IConyuge>();
  const panelPersona = usePanel<IPersonaACargo>();
  const [retirar, setRetirar] = React.useState<{ recurso: "dependents" | "spouses"; id: number; nombre: string } | null>(null);
  return (
    <div className='grid gap-4 2xl:grid-cols-[22rem_1fr] 2xl:items-start'>
      <Tarjeta
        titulo='Cónyuge o compañero(a)'
        acciones={
          conyuge ? (
            <span className='inline-flex'>
              <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar cónyuge' onClick={() => panelConyuge.abrir(conyuge)} />
              <BotonIcono icono={HiOutlineTrash} etiqueta='Inactivar cónyuge' tono='peligro' onClick={() => setRetirar({ recurso: "spouses", id: conyuge.id, nombre: conyuge.nombre })} />
            </span>
          ) : (
            <Boton tamano='sm' icono={HiOutlinePlus} onClick={() => panelConyuge.abrir()}>
              Agregar cónyuge
            </Boton>
          )
        }>
        {conyuge ? (
          <Datos
            columnas={2}
            items={[
              { etiqueta: "Identificación", valor: dato(numero(conyuge.identificacion)) },
              { etiqueta: "Nombre", valor: dato(conyuge.nombre) },
              { etiqueta: "Fecha de nacimiento", valor: datoFecha(conyuge.fechaNacimiento) },
              { etiqueta: "Sexo", valor: dato(sexoTexto(conyuge.sexo)) },
              { etiqueta: "Teléfono móvil", valor: dato(conyuge.formulario?.celular) },
              { etiqueta: "Ocupación", valor: dato(conyuge.ocupacion) },
              { etiqueta: "Empresa", valor: dato(conyuge.empresa) },
              { etiqueta: "Teléfono de la empresa", valor: dato(conyuge.formulario?.telefonoEmpresa) },
              { etiqueta: "Cargo", valor: dato(conyuge.cargo) },
              { etiqueta: "Salario", valor: conyuge.salario === null ? SIN_DATO : cop(conyuge.salario) },
            ]}
          />
        ) : (
          <p className='text-sm text-muted-foreground'>Sin cónyuge registrado.</p>
        )}
      </Tarjeta>
      <Tarjeta
        titulo='Personas a cargo'
        acciones={
          <Boton tamano='sm' icono={HiOutlinePlus} onClick={() => panelPersona.abrir()}>
            Agregar persona
          </Boton>
        }>
        <Tabla
          densa
          clave={(p) => `${p.parentesco}-${p.id}`}
          filas={personas}
          vacio='Sin personas a cargo registradas.'
          columnas={[
            { id: "n", titulo: "Nombre", valor: (p) => p.nombre, celda: (p) => <span className='font-medium'>{p.nombre}</span>, fija: true },
            { id: "id", titulo: "Identificación", valor: (p) => p.identificacion },
            { id: "s", titulo: "Sexo", valor: (p) => p.sexo },
            { id: "f", titulo: "Nacimiento", valor: (p) => p.fechaNacimiento, celda: (p) => fecha(p.fechaNacimiento) },
            { id: "e", titulo: "Edad", valor: (p) => edad(p.fechaNacimiento) ?? "", alinear: "der" },
            { id: "o", titulo: "Ocupación", valor: (p) => p.ocupacion },
            { id: "p", titulo: "Parentesco", valor: (p) => p.parentesco },
            { id: "est", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <Estado valor={p.estado} /> },
            {
              id: "acc",
              titulo: <span className='sr-only'>Acciones</span>,
              alinear: "der",
              ordenable: false,
              // El cónyuge también sale en la lista, pero se edita en su tarjeta.
              celda: (p) =>
                p.formulario ? (
                  <span className='inline-flex'>
                    <BotonIcono icono={HiOutlinePencilSquare} etiqueta={`Editar ${p.nombre}`} onClick={() => panelPersona.abrir(p)} />
                    <BotonIcono icono={HiOutlineTrash} etiqueta={`Inactivar ${p.nombre}`} tono='peligro' onClick={() => setRetirar({ recurso: "dependents", id: p.id, nombre: p.nombre })} />
                  </span>
                ) : null,
            },
          ]}
        />
      </Tarjeta>
      <PanelConyuge key={`c-${panelConyuge.abierto}-${panelConyuge.registro?.id ?? "nuevo"}`} empleadoId={empleadoId} conyuge={panelConyuge.registro} abierto={panelConyuge.abierto} alCambiar={panelConyuge.alCambiar} tiposDocumento={tiposDocumento} />
      <PanelPersona
        key={`p-${panelPersona.abierto}-${panelPersona.registro?.id ?? "nuevo"}`}
        empleadoId={empleadoId}
        persona={panelPersona.registro}
        abierto={panelPersona.abierto}
        alCambiar={panelPersona.alCambiar}
        parentescos={parentescos}
        tiposDocumento={tiposDocumento}
      />
      <Confirmar
        abierto={retirar !== null}
        alCambiar={(v) => !v && setRetirar(null)}
        titulo={retirar?.recurso === "spouses" ? "Inactivar cónyuge" : "Inactivar persona a cargo"}
        mensaje={`${retirar?.nombre || "La persona"} quedará inactiva en la hoja de vida de este empleado. Sus datos personales no se borran.`}
        textoAccion='Inactivar'
        variante='peligro'
        alConfirmar={async () => {
          if (retirar && (await ejecutarAccion(() => inactivarFamiliarServerAction(empleadoId, retirar.recurso, retirar.id), "Se inactivó el registro."))) router.refresh();
        }}
      />
    </div>
  );
}

type CampoPersona = (k: keyof IDatosPersona) => PropiedadesCampo;

/** Campos comunes de cónyuge y persona a cargo. */
function CamposPersona({ campo, errores, documentoActual, requeridos, tiposDocumento }: { campo: CampoPersona; errores: Errores; documentoActual: string; requeridos: (keyof IDatosPersona)[]; tiposDocumento: IOpcion[] }) {
  const r = (k: keyof IDatosPersona) => requeridos.includes(k);
  return (
    <>
      <Campo etiqueta='Número de documento' requerido={r("documento")} error={errores.documento} ayuda={r("documento") ? undefined : "Opcional. Con documento, la persona queda registrada."}>
        <Entrada {...campo("documento")} maxLength={15} autoComplete='off' />
      </Campo>
      <Campo etiqueta='Tipo de documento' requerido={r("tipoDocumento")} error={errores.tipoDocumento}>
        <Selector {...campo("tipoDocumento")} disabled={!documentoActual.trim()} opciones={tiposDocumento} vacio={documentoActual.trim() ? "Seleccione…" : "Escriba primero el documento"} />
      </Campo>
      <Campo etiqueta='Primer nombre' requerido={r("nombre1")} error={errores.nombre1}>
        <Entrada {...campo("nombre1")} maxLength={50} />
      </Campo>
      <Campo etiqueta='Segundo nombre' requerido={r("nombre2")} error={errores.nombre2}>
        <Entrada {...campo("nombre2")} maxLength={50} />
      </Campo>
      <Campo etiqueta='Primer apellido' requerido={r("apellido1")} error={errores.apellido1}>
        <Entrada {...campo("apellido1")} maxLength={50} />
      </Campo>
      <Campo etiqueta='Segundo apellido' requerido={r("apellido2")} error={errores.apellido2}>
        <Entrada {...campo("apellido2")} maxLength={50} />
      </Campo>
      <Campo etiqueta='Sexo' requerido={r("sexo")} error={errores.sexo}>
        <Selector {...campo("sexo")} opciones={[{ valor: "F", texto: "Femenino" }, { valor: "M", texto: "Masculino" }]} vacio='Seleccione…' />
      </Campo>
      <Campo etiqueta='Fecha de nacimiento' requerido={r("fechaNacimiento")} error={errores.fechaNacimiento}>
        <Entrada {...campo("fechaNacimiento")} type='date' />
      </Campo>
      <Campo etiqueta='Ocupación'>
        <Entrada {...campo("ocupacion")} maxLength={50} />
      </Campo>
    </>
  );
}

function Pie({ formId, ocupado, cerrar }: { formId: string; ocupado: boolean; cerrar: () => void }) {
  return (
    <>
      <Boton onClick={cerrar}>Cancelar</Boton>
      <Boton variante='primario' type='submit' form={formId} disabled={ocupado}>
        Guardar
      </Boton>
    </>
  );
}

function PanelPersona({ empleadoId, persona, abierto, alCambiar, parentescos, tiposDocumento }: { empleadoId: number; persona: IPersonaACargo | null; abierto: boolean; alCambiar: (v: boolean) => void; parentescos: IOpcion[]; tiposDocumento: IOpcion[] }) {
  const router = useRouter();
  const formId = React.useId();
  const inicial: IPersonaACargoForm = persona?.formulario ?? { ...PERSONA, parentesco: "" };
  const f = useFormularioPanel<IPersonaACargoForm>(
    inicial,
    erroresPersonaACargo,
    (d) => guardarPersonaACargoServerAction(empleadoId, d, persona?.id),
    () => {
      alCambiar(false);
      router.refresh();
    },
  );
  const conDocumento = Boolean(f.d.documento.trim());
  return (
    <PanelLateral abierto={abierto} alCambiar={alCambiar} ancho='lg' titulo={persona ? "Editar persona a cargo" : "Agregar persona a cargo"} pie={<Pie formId={formId} ocupado={f.ocupado} cerrar={() => alCambiar(false)} />}>
      <form id={formId} onSubmit={f.enviar} noValidate className='flex flex-col gap-4'>
        {parentescos.length ? null : <Aviso tono='advertencia'>No se pudo consultar la lista de parentescos. Intente de nuevo en unos minutos.</Aviso>}
        <Formulario columnas={2}>
          <CamposPersona campo={f.campo} errores={f.errores} documentoActual={f.d.documento} requeridos={["nombre1", "sexo", "fechaNacimiento", ...(conDocumento ? (["tipoDocumento", "apellido1"] as const) : [])]} tiposDocumento={conGuardada(tiposDocumento, TIPOS_DOCUMENTO, inicial.tipoDocumento)} />
          <Campo etiqueta='Parentesco' requerido error={f.errores.parentesco}>
            <Selector {...f.campo("parentesco")} opciones={opcionesPara(parentescos, inicial.parentesco)} vacio='Seleccione…' />
          </Campo>
        </Formulario>
      </form>
    </PanelLateral>
  );
}

function PanelConyuge({ empleadoId, conyuge, abierto, alCambiar, tiposDocumento }: { empleadoId: number; conyuge: IConyuge | null; abierto: boolean; alCambiar: (v: boolean) => void; tiposDocumento: IOpcion[] }) {
  const router = useRouter();
  const formId = React.useId();
  const f = useFormularioPanel<IConyugeForm>(
    conyuge?.formulario ?? { ...PERSONA, salario: "", empresa: "", cargo: "", celular: "", telefonoEmpresa: "" },
    erroresConyuge,
    (d) => guardarConyugeServerAction(empleadoId, d, conyuge?.id),
    () => {
      alCambiar(false);
      router.refresh();
    },
  );
  return (
    <PanelLateral abierto={abierto} alCambiar={alCambiar} ancho='lg' titulo={conyuge ? "Editar cónyuge" : "Agregar cónyuge"} pie={<Pie formId={formId} ocupado={f.ocupado} cerrar={() => alCambiar(false)} />}>
      <form id={formId} onSubmit={f.enviar} noValidate>
        <Formulario columnas={2}>
          <CamposPersona campo={f.campo} errores={f.errores} documentoActual={f.d.documento} requeridos={["documento", "tipoDocumento", "nombre1", "nombre2", "apellido1", "apellido2", "sexo"]} tiposDocumento={conGuardada(tiposDocumento, TIPOS_DOCUMENTO, conyuge?.formulario?.tipoDocumento ?? "")} />
          <Campo etiqueta='Teléfono móvil'>
            <Entrada {...f.campo("celular")} inputMode='tel' maxLength={15} />
          </Campo>
          <Campo etiqueta='Empresa donde labora'>
            <Entrada {...f.campo("empresa")} maxLength={80} />
          </Campo>
          <Campo etiqueta='Cargo'>
            <Entrada {...f.campo("cargo")} maxLength={50} />
          </Campo>
          <Campo etiqueta='Salario' error={f.errores.salario}>
            <Entrada {...f.campo("salario")} inputMode='numeric' />
          </Campo>
          <Campo etiqueta='Teléfono de la empresa'>
            <Entrada {...f.campo("telefonoEmpresa")} inputMode='tel' maxLength={15} />
          </Campo>
        </Formulario>
      </form>
    </PanelLateral>
  );
}
