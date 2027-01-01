"use client";

import * as React from "react";
import { HiOutlineArrowLeft, HiOutlineArrowRight, HiOutlineCheck, HiOutlineInformationCircle, HiOutlineSparkles } from "react-icons/hi2";
import { useRouter } from "@/shared/i18n/routing";
import { cn } from "@repo/ui/utils";
import { Aviso, Boton, Campo, Entrada, Formulario, Interruptor, Pagina, Pill, Selector, Tarjeta, notificar, cop } from "@/components/perseo";
import { buscarAspiranteAprobadoServerAction, guardarEmpleadoServerAction, guardarFotoEmpleadoServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import { AvisoSinGuardar } from "@/modules/shared/components/aviso-sin-guardar";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorUbicacion } from "@/modules/servicios/viaticos/components/ubicacion";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import type { IUbicacion } from "@/server/domains/servicios/viaticos/types";
import type { ILugarAspirante } from "@/server/domains/gestion-humana/aspirantes/types";
import { CampoFoto } from "../components/campo-foto";
import { SelectorLugar } from "../components/selector-lugar";
import { ESTADOS_CIVILES, TIPOS_DOCUMENTO, codigoEstadoCivil, conGuardada, correoValido, esExtranjero, exigePareja } from "@/server/domains/gestion-humana/empleados/identidad";
import type { IEmpleado, IFotoEmpleado, IListasIdentidad, IPais } from "../models/empleado.interface";

const PASOS = ["Identificación", "Datos personales", "Residencia y contacto", "Vinculación laboral", "Seguridad social", "Pago y nómina", "Confirmación"];

type Datos = Record<string, string | boolean>;

const RIESGOS = [
  { valor: "1", texto: "Riesgo I · 0,522%" },
  { valor: "2", texto: "Riesgo II · 1,044%" },
  { valor: "3", texto: "Riesgo III · 2,436%" },
  { valor: "4", texto: "Riesgo IV · 4,350%" },
  { valor: "5", texto: "Riesgo V · 6,960%" },
];
const SUBTIPOS = [
  { valor: "00", texto: "(00) Ninguno" },
  { valor: "01", texto: "(01) Pensionado" },
  { valor: "04", texto: "(04) Requisitos cumplidos" },
  { valor: "05", texto: "(05) Devolución de aportes" },
];

/** Campos que el PHP exige a empleados no externos (validarCamposObligatoriosNoExternos), por paso. */
const OBLIGATORIOS: Record<number, string[]> = {
  0: ["tipoEmpleado", "tipoDocumento", "cedula"],
  1: ["nombres", "apellidos", "sexo", "fechaNacimiento", "estadoCivil", "cabezaFamilia"],
  2: ["direccion", "ciudad", "celular", "vivienda", "carro", "moto", "contacto1", "telefonoContacto1", "parentescoContacto1"],
  3: ["empresa", "unidad", "area", "cargo", "jornada", "centro", "subcentro", "puc"],
  4: ["eps", "afp", "cesantias", "caja", "arl", "centroTrabajo"],
  5: ["banco", "tipoCuenta", "cuenta"],
};
/** Para externos (TipoEmpleado = 2) sólo aplican identificación, datos básicos y el contrato externo. */
const OBLIGATORIOS_EXTERNO: Record<number, string[]> = {
  0: ["tipoEmpleado", "tipoDocumento", "cedula"],
  1: ["nombres", "apellidos", "sexo", "fechaNacimiento"],
  3: ["cargo", "extInicio", "extFin", "extSalario"],
};

/** Lugar del aspirante aprobado como campos del formulario. */
const delAspirante = (l: ILugarAspirante | null | undefined, pais: string, depto: string, ciudad: string): Record<string, string> =>
  l && l.ciudad !== null
    ? { [pais]: l.pais, [depto]: l.departamento === null ? "" : String(l.departamento), [ciudad]: String(l.ciudad) }
    : { [pais]: "", [depto]: "", [ciudad]: "" };

/** Contactos de emergencia, como en el PHP (NombreContacto, 2 y 3). El primero es obligatorio, salvo para externos. */
const CONTACTOS = [1, 2, 3];
const SIN_PARENTESCOS = "No se puede continuar: el parentesco del primer contacto es obligatorio y la lista de parentescos está vacía o no responde. Regístrelos en el servicio de parámetros y recargue la página.";

/** Campos de departamento (o país) y ciudad de cada paso: si se elige el primero, el segundo es obligatorio. */
const UBICACIONES: Record<number, [string, string][]> = {
  0: [["deptoExpedicion", "ciudadExpedicion"], ["paisExpedicion", "ciudadExpedicion"]],
  1: [["deptoNacimiento", "ciudadNacimiento"], ["paisNacimiento", "ciudadNacimiento"]],
  2: [["deptoResidencia", "ciudad"]],
  3: [["deptoLabora", "ciudadLabora"]],
};

/** Wizard de creación/edición de la hoja de vida (Empleados_controller::crear / editar). */
export function FormEmpleado({
  demo = true,
  empleado,
  catalogos,
  departamentos,
  paises,
  listas,
  capacidad = null,
  foto,
}: {
  demo?: boolean;
  empleado?: IEmpleado;
  catalogos: ICatalogos;
  departamentos: IUbicacion[];
  /** Países para el lugar de nacimiento y de expedición; vacío = solo Colombia. */
  paises: IPais[];
  /** Estados civiles y tipos de documento de parametros. */
  listas: IListasIdentidad;
  /** Capacidad de crédito calculada por Perseo; null si no se pudo consultar. */
  capacidad?: number | null;
  /** Foto guardada; no viene al crear. */
  foto?: IFotoEmpleado;
}) {
  const { afp: AFP, arl: ARL, areas: AREAS, bancos: BANCOS, cajas: CAJAS, cargos: CARGOS, centros: CENTROS, cesantias: CESANTIAS, eps: EPS, jornadas: JORNADAS, unidades: UNIDADES } = catalogos;
  const router = useRouter();
  const [paso, setPaso] = React.useState(0);
  const [d, setD] = React.useState<Datos>((): Datos =>
    empleado
      ? {
          tipoDocumento: empleado.tipoDocumento,
          cedula: empleado.cedula,
          nombres: empleado.nombres,
          apellidos: empleado.apellidos,
          sexo: empleado.sexo,
          fechaNacimiento: empleado.fechaNacimiento,
          estadoCivil: codigoEstadoCivil(empleado.estadoCivil),
          cabezaFamilia: "No",
          direccion: "Calle 21 # 14-35",
          deptoResidencia: "63",
          ciudad: "1",
          celular: empleado.celular,
          correo: empleado.correo,
          vivienda: "Sí",
          carro: "No",
          moto: "No",
          tipoEmpleado: empleado.tipoEmpleado,
          empresa: "Comfenalco Quindío",
          unidad: empleado.unidad,
          area: empleado.area,
          cargo: empleado.cargo,
          jornada: empleado.jornada,
          centro: empleado.centro.slice(0, 3),
          subcentro: empleado.subcentro,
          puc: catalogos.planesCuenta[0]?.valor ?? "",
          eps: empleado.eps,
          afp: empleado.afp,
          cesantias: empleado.cesantias,
          caja: empleado.caja,
          arl: empleado.arl,
          riesgo: String(empleado.riesgoArl),
          centroTrabajo: empleado.centroTrabajo ?? "",
          subtipo: "00",
          banco: empleado.banco,
          tipoCuenta: "Ahorros",
          cuenta: empleado.cuenta,
          ...empleado.formulario,
          ...empleado.casillas,
        }
      : { tipoDocumento: listas.tiposDocumento.some((o) => o.valor === "CC" && o.activo) ? "CC" : "", subtipo: "00", tipoEmpleado: "Planta", empresa: "Comfenalco Quindío", caja: catalogos.cajas[0] ?? "", riesgo: "1" },
  );
  const inicial = React.useRef(d);
  const guardadoCivil = empleado ? empleado.formulario?.estadoCivil ?? codigoEstadoCivil(empleado.estadoCivil) : "";
  const [errores, setErrores] = React.useState<Record<string, boolean>>({});
  const [precarga, setPrecarga] = React.useState<string | null>(null);

  const externo = d.tipoEmpleado === "Externo";
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD((x) => ({ ...x, [k]: e.target.value }));
  const v = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");
  /** Departamento y municipio (códigos DANE) guardados como texto en dos campos del formulario. */
  const ubicacion = (depto: string, ciudad: string) => ({
    departamento: v(depto) ? Number(v(depto)) : null,
    ciudad: v(ciudad) ? Number(v(ciudad)) : null,
    alCambiar: (a: number | null, b: number | null) => setD((x) => ({ ...x, [depto]: a === null ? "" : String(a), [ciudad]: b === null ? "" : String(b) })),
  });
  const lugar = (pais: string, depto: string, ciudad: string) => ({
    ...ubicacion(depto, ciudad),
    paises,
    pais: v(pais),
    alCambiar: (p: string, a: number | null, b: number | null) => setD((x) => ({ ...x, [pais]: p, [depto]: a === null ? "" : String(a), [ciudad]: b === null ? "" : String(b) })),
  });
  const err = (k: string) => (errores[k] ? "Campo obligatorio." : undefined);

  /**
   * validarCampoLlave del PHP: si la cédula pertenece a un aspirante aprobado se precargan sus
   * datos. Si ya existe como empleado, el servidor lo rechaza al guardar.
   */
  const validarCedula = async () => {
    const ced = v("cedula").trim();
    if (!ced || empleado) return;
    const asp = await ejecutarAccion(() => buscarAspiranteAprobadoServerAction(ced));
    if (asp) {
      const [n1 = "", n2 = "", a1 = "", a2 = ""] = asp.nombre1 ? [asp.nombre1, asp.nombre2, asp.apellido1, asp.apellido2] : asp.nombre.split(" ");
      setD((x) => ({ ...x, nombres: `${n1} ${n2}`.trim(), apellidos: `${a1} ${a2}`.trim(), celular: asp.celular, correo: asp.correo, fechaNacimiento: asp.fechaNacimiento, cargo: asp.vacante,
        ...delAspirante(asp.lugarExpedicion, "paisExpedicion", "deptoExpedicion", "ciudadExpedicion"),
        ...delAspirante(asp.lugarNacimiento, "paisNacimiento", "deptoNacimiento", "ciudadNacimiento"),
        ...(asp.ciudadId != null && asp.departamentoId != null ? { deptoResidencia: String(asp.departamentoId), ciudad: String(asp.ciudadId) } : { deptoResidencia: "", ciudad: "" }),
        ...(asp.tipoDocumento ? { tipoDocumento: asp.tipoDocumento } : {}),
        fechaExpedicion: asp.fechaExpedicion ?? "",
        sexo: asp.sexo === "F" || asp.sexo === "M" ? asp.sexo : "",
        direccion: asp.direccion ?? "",
        barrio: asp.barrio ?? "",
        rh: asp.rh ?? "",
        estadoCivil: codigoEstadoCivil(asp.estadoCivil ?? ""),
        etniaCodigo: asp.etniaCodigo ?? "",
        contacto1: asp.contacto1 ?? "", telefonoContacto1: asp.telefonoContacto1 ?? "", parentescoContacto1: asp.parentesco1 ?? "",
        contacto2: asp.contacto2 ?? "", telefonoContacto2: asp.telefonoContacto2 ?? "", parentescoContacto2: asp.parentesco2 ?? "",
        // Una administradora que ya no está en la lista se deja para elegir.
        eps: EPS.includes(asp.eps ?? "") ? asp.eps! : "",
        afp: AFP.includes(asp.afp ?? "") ? asp.afp! : "" }));
      setPrecarga("aspirante");
    } else setPrecarga(null);
  };

  const requeridos = (p: number) => {
    const base = externo ? OBLIGATORIOS_EXTERNO[p] ?? [] : OBLIGATORIOS[p] ?? [];
    if (!externo && p === 1 && exigePareja(v("estadoCivil"))) return [...base, "ocupacionPareja"];
    return base;
  };

  const siguiente = () => {
    const faltan = requeridos(paso).filter((k) => !v(k).trim());
    // Un departamento sin municipio no se puede guardar.
    for (const [depto, ciudad] of UBICACIONES[paso] ?? []) if (v(depto) && !v(ciudad) && !faltan.includes(ciudad)) faltan.push(ciudad);
    // Nombre y teléfono del contacto van juntos: access_control exige los dos.
    if (paso === 2)
      for (const n of CONTACTOS)
        if (v(`contacto${n}`).trim() || v(`telefonoContacto${n}`).trim() || v(`parentescoContacto${n}`))
          for (const k of [`contacto${n}`, `telefonoContacto${n}`]) if (!v(k).trim() && !faltan.includes(k)) faltan.push(k);
    const sinParentescos = faltan.includes("parentescoContacto1") && !listas.parentescos.some((o) => o.activo);
    const correoMalo = paso === 2 && !correoValido(v("correo"));
    setErrores(Object.fromEntries([...faltan, ...(correoMalo ? ["correo"] : [])].map((k) => [k, true])));
    if (faltan.length) {
      notificar(sinParentescos ? SIN_PARENTESCOS : `Faltan ${faltan.length} campo(s) obligatorio(s) en este paso.`, "error");
      return;
    }
    if (correoMalo) {
      notificar("El correo electrónico no es válido.", "error");
      return;
    }
    if (paso < PASOS.length - 1) setPaso(paso + 1);
  };

  /** Foto elegida y aún sin guardar: se sube después del empleado, porque necesita su identificador. */
  const [fotoNueva, setFotoNueva] = React.useState<File | null>(null);
  const [guardando, setGuardando] = React.useState(false);
  const guardar = async () => {
    setGuardando(true);
    const r = await ejecutarAccion(() => guardarEmpleadoServerAction(d, empleado?.id), empleado ? "Se actualizó la hoja de vida." : "Se creó el empleado.");
    if (r && fotoNueva) {
      const datos = new FormData();
      datos.append("file", fotoNueva);
      // El empleado ya quedó guardado: si falla la foto se avisa y se va a la ficha, para no crearlo dos veces.
      if (!(await ejecutarAccion(() => guardarFotoEmpleadoServerAction(r.id, datos))))
        notificar("El empleado quedó guardado, pero la foto no. Vuelva a subirla desde Editar.", "error");
    }
    setGuardando(false);
    if (r) router.push(`/empleados/${r.id}`);
  };

  return (
    <Pagina
      eyebrow='Gestión humana · Empleados'
      titulo={empleado ? `Editar · ${empleado.nombre}` : "Nuevo empleado"}
      descripcion='Los campos con * son obligatorios. Para empleados externos se crea un contrato externo con fecha de inicio, fin y salario.'
      demo={demo}
      ancho='7xl'>
      <AvisoSinGuardar activo={d !== inicial.current || fotoNueva !== null} />
      {precarga === "aspirante" ? (
        <Aviso tono='info' icono={HiOutlineSparkles} titulo={`Cédula ${Number(v("cedula")).toLocaleString("es-CO")} encontrada en hoja de vida de aspirantes`}>
          Se precargaron los datos del aspirante. Al guardar, el aspirante queda en estado Contratado.
        </Aviso>
      ) : null}

      <div className='grid gap-5 lg:grid-cols-[15rem_1fr]'>
        <nav aria-label='Pasos del formulario' className='rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-xs)] lg:sticky lg:top-20 lg:self-start'>
          <ol className='flex flex-col gap-0.5'>
            {PASOS.map((p, i) => (
              <li key={p}>
                <button
                  type='button'
                  onClick={() => i <= paso && setPaso(i)}
                  aria-current={i === paso ? "step" : undefined}
                  className={cn(
                    "focus-ring flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors",
                    i === paso ? "bg-accent font-medium text-accent-foreground" : i < paso ? "text-foreground hover:bg-muted" : "cursor-default text-muted-foreground",
                  )}>
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ring-1 ring-inset",
                      i < paso ? "bg-primary text-primary-foreground ring-primary" : i === paso ? "bg-card text-primary ring-primary" : "ring-border",
                    )}>
                    {i < paso ? <HiOutlineCheck className='h-3.5 w-3.5' aria-hidden='true' /> : i + 1}
                  </span>
                  {p}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className='flex min-w-0 flex-col gap-4'>
          <Tarjeta titulo={`${paso + 1}. ${PASOS[paso]}`}>
            {paso === 0 ? (
              <Formulario columnas={3}>
                {/* Va primero porque decide qué se exige en los pasos siguientes (en el PHP todo está en una sola página). */}
                <Campo etiqueta='Tipo de empleado' requerido error={err("tipoEmpleado")}>
                  <Selector value={v("tipoEmpleado")} onChange={set("tipoEmpleado")} opciones={["Planta", "Externo", "Aprendiz"]} />
                </Campo>
                <Campo etiqueta='Tipo de documento' requerido error={err("tipoDocumento")}>
                  <Selector value={v("tipoDocumento")} onChange={set("tipoDocumento")} opciones={conGuardada(listas.tiposDocumento, TIPOS_DOCUMENTO, empleado?.tipoDocumento ?? "")} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Número de identificación' requerido error={err("cedula")} ayuda='Al salir del campo se busca en vinculación y aspirantes.'>
                  <Entrada inputMode='numeric' value={v("cedula")} onChange={set("cedula")} onBlur={validarCedula} disabled={Boolean(empleado)} aria-invalid={errores.cedula || undefined} />
                </Campo>
                <Campo etiqueta='Fecha de expedición'>
                  <Entrada type='date' value={v("fechaExpedicion")} onChange={set("fechaExpedicion")} />
                </Campo>
                <Campo etiqueta='Ciudad de expedición' error={err("ciudadExpedicion")}>
                  <SelectorLugar etiqueta='Ciudad de expedición' departamentos={departamentos} {...lugar("paisExpedicion", "deptoExpedicion", "ciudadExpedicion")} />
                </Campo>
                {esExtranjero(v("tipoDocumento")) ? (
                  <Campo etiqueta='Fecha de vencimiento del documento' ayuda='Se notifica a gestión humana antes del vencimiento.'>
                    <Entrada type='date' value={v("vencimiento")} onChange={set("vencimiento")} />
                  </Campo>
                ) : null}
              </Formulario>
            ) : paso === 1 ? (
              <Formulario columnas={3}>
                <Campo etiqueta='Nombres' requerido error={err("nombres")}>
                  <Entrada value={v("nombres")} onChange={set("nombres")} />
                </Campo>
                <Campo etiqueta='Apellidos' requerido error={err("apellidos")}>
                  <Entrada value={v("apellidos")} onChange={set("apellidos")} />
                </Campo>
                <Campo etiqueta='Sexo' requerido error={err("sexo")}>
                  <Selector value={v("sexo")} onChange={set("sexo")} opciones={[{ valor: "F", texto: "Femenino" }, { valor: "M", texto: "Masculino" }]} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Fecha de nacimiento' requerido error={err("fechaNacimiento")}>
                  <Entrada type='date' value={v("fechaNacimiento")} onChange={set("fechaNacimiento")} />
                </Campo>
                <Campo etiqueta='Ciudad de nacimiento' error={err("ciudadNacimiento")}>
                  <SelectorLugar etiqueta='Ciudad de nacimiento' departamentos={departamentos} {...lugar("paisNacimiento", "deptoNacimiento", "ciudadNacimiento")} />
                </Campo>
                <Campo etiqueta='Estado civil' requerido={!externo} error={err("estadoCivil")}>
                  <Selector value={v("estadoCivil")} onChange={set("estadoCivil")} opciones={conGuardada(listas.estadosCiviles, ESTADOS_CIVILES, guardadoCivil)} vacio='Seleccione…' />
                </Campo>
                {exigePareja(v("estadoCivil")) ? (
                  <Campo etiqueta='Ocupación de la pareja' requerido={!externo} error={err("ocupacionPareja")}>
                    <Entrada value={v("ocupacionPareja")} onChange={set("ocupacionPareja")} />
                  </Campo>
                ) : null}
                <Campo etiqueta='Madre / padre cabeza de familia' requerido={!externo} error={err("cabezaFamilia")}>
                  <Selector value={v("cabezaFamilia")} onChange={set("cabezaFamilia")} opciones={["Sí", "No"]} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Tipo sanguíneo'>
                  <Selector value={v("rh")} onChange={set("rh")} opciones={["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Pertenencia étnica' ayuda={listas.etnias.length ? undefined : "La lista de pertenencia étnica está vacía o no responde."}>
                  <Selector value={v("etniaCodigo")} onChange={set("etniaCodigo")} opciones={conGuardada(listas.etnias, [], v("etniaCodigo"))} vacio='Seleccione…' />
                </Campo>
                <CampoFoto actual={foto} nueva={fotoNueva} alCambiar={setFotoNueva} />
              </Formulario>
            ) : paso === 2 ? (
              <Formulario columnas={3}>
                <Campo etiqueta='Dirección de residencia' requerido={!externo} error={err("direccion")} className='lg:col-span-2'>
                  <Entrada value={v("direccion")} onChange={set("direccion")} />
                </Campo>
                <Campo etiqueta='Barrio'>
                  <Entrada value={v("barrio")} onChange={set("barrio")} />
                </Campo>
                <Campo etiqueta='Ciudad' requerido={!externo} error={err("ciudad")}>
                  <SelectorUbicacion etiqueta='Ciudad de residencia' departamentos={departamentos} {...ubicacion("deptoResidencia", "ciudad")} />
                </Campo>
                <Campo etiqueta='Estrato'>
                  <Selector value={v("estrato")} onChange={set("estrato")} opciones={["1", "2", "3", "4", "5"]} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='Teléfono móvil' requerido={!externo} error={err("celular")}>
                  <Entrada inputMode='tel' value={v("celular")} onChange={set("celular")} />
                </Campo>
                <Campo etiqueta='Correo electrónico' error={errores.correo ? "Escriba un correo válido, por ejemplo nombre@empresa.com." : undefined}>
                  <Entrada type='email' maxLength={150} value={v("correo")} onChange={set("correo")} aria-invalid={errores.correo || undefined} />
                </Campo>
                <Campo etiqueta='¿Posee vivienda?' requerido={!externo} error={err("vivienda")}>
                  <Selector value={v("vivienda")} onChange={set("vivienda")} opciones={["Sí", "No"]} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='¿Posee carro?' requerido={!externo} error={err("carro")}>
                  <Selector value={v("carro")} onChange={set("carro")} opciones={["Sí", "No"]} vacio='Seleccione…' />
                </Campo>
                <Campo etiqueta='¿Posee moto?' requerido={!externo} error={err("moto")}>
                  <Selector value={v("moto")} onChange={set("moto")} opciones={["Sí", "No"]} vacio='Seleccione…' />
                </Campo>
                {CONTACTOS.map((n) => (
                  <div key={n} className='grid gap-4 sm:col-span-2 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-3'>
                    <Campo etiqueta={`Contacto de emergencia ${n}`} requerido={n === 1 && !externo} error={err(`contacto${n}`)}>
                      <Entrada maxLength={50} value={v(`contacto${n}`)} onChange={set(`contacto${n}`)} />
                    </Campo>
                    <Campo etiqueta={`Teléfono del contacto ${n}`} requerido={n === 1 && !externo} error={err(`telefonoContacto${n}`)}>
                      <Entrada inputMode='tel' maxLength={15} value={v(`telefonoContacto${n}`)} onChange={set(`telefonoContacto${n}`)} />
                    </Campo>
                    <Campo etiqueta={`Parentesco del contacto ${n}`} requerido={n === 1 && !externo} error={err(`parentescoContacto${n}`)} ayuda={listas.parentescos.length ? undefined : "La lista de parentescos está vacía o no responde."}>
                      <Selector
                        value={v(`parentescoContacto${n}`)}
                        onChange={set(`parentescoContacto${n}`)}
                        opciones={listas.parentescos.filter((o) => o.activo || o.valor === v(`parentescoContacto${n}`))}
                        vacio='Seleccione…'
                      />
                    </Campo>
                  </div>
                ))}
              </Formulario>
            ) : paso === 3 ? (
              <div className='flex flex-col gap-4'>
                <Formulario columnas={3}>
                  <Campo etiqueta='Empresa' requerido={!externo} error={err("empresa")}>
                    <Selector value={v("empresa")} onChange={set("empresa")} opciones={["Comfenalco Quindío"]} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Ciudad donde labora' error={err("ciudadLabora")}>
                    <SelectorUbicacion etiqueta='Ciudad donde labora' departamentos={departamentos} {...ubicacion("deptoLabora", "ciudadLabora")} />
                  </Campo>
                  <Campo etiqueta='Unidad / departamento' requerido={!externo} error={err("unidad")}>
                    <Selector value={v("unidad")} onChange={set("unidad")} opciones={UNIDADES} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Área' requerido={!externo} error={err("area")}>
                    <Selector value={v("area")} onChange={set("area")} opciones={AREAS} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Cargo' requerido error={err("cargo")}>
                    <Selector value={v("cargo")} onChange={set("cargo")} opciones={CARGOS} vacio='Seleccione…' />
                  </Campo>
                  {!externo ? (
                    <>
                      <Campo etiqueta='Jornada' requerido error={err("jornada")}>
                        <Selector value={v("jornada")} onChange={set("jornada")} opciones={JORNADAS} vacio='Seleccione…' />
                      </Campo>
                      <Campo etiqueta='Centro de operación' requerido error={err("centro")}>
                        <Selector value={v("centro")} onChange={set("centro")} opciones={CENTROS.map((c) => ({ valor: c.codigo, texto: `${c.codigo} · ${c.nombre}` }))} vacio='Seleccione…' />
                      </Campo>
                      <Campo etiqueta='Centro de costo (subcentro)' requerido error={err("subcentro")}>
                        <Selector
                          value={v("subcentro")}
                          onChange={set("subcentro")}
                          opciones={(CENTROS.find((c) => c.codigo === v("centro"))?.subcentros ?? [])}
                          vacio={v("centro") ? "Seleccione…" : "Elija primero el centro"}
                          disabled={!v("centro")}
                        />
                      </Campo>
                      <Campo etiqueta='Plan de cuentas (PUC) que aplica' requerido error={err("puc")}>
                        <Selector value={v("puc")} onChange={set("puc")} opciones={catalogos.planesCuenta} vacio='Seleccione…' />
                      </Campo>
                    </>
                  ) : null}
                </Formulario>
                {externo ? (
                  <>
                    <Aviso tono='info' icono={HiOutlineInformationCircle}>
                      Para empleados externos se crea un contrato externo con fecha de inicio, fin y salario. Centro y subcentro quedan como externos.
                    </Aviso>
                    <Formulario columnas={3}>
                      <Campo etiqueta='Inicio contrato externo' requerido error={err("extInicio")}>
                        <Entrada type='date' value={v("extInicio")} onChange={set("extInicio")} />
                      </Campo>
                      <Campo etiqueta='Fin contrato externo' requerido error={err("extFin")}>
                        <Entrada type='date' value={v("extFin")} onChange={set("extFin")} />
                      </Campo>
                      <Campo etiqueta='Salario' requerido error={err("extSalario")}>
                        <Entrada type='number' min={0} value={v("extSalario")} onChange={set("extSalario")} />
                      </Campo>
                      <Campo etiqueta='Motivo de contratación' className='sm:col-span-2 lg:col-span-3'>
                        <Entrada value={v("motivo")} onChange={set("motivo")} />
                      </Campo>
                    </Formulario>
                  </>
                ) : (
                  <div className='grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-3'>
                    <Interruptor etiqueta='Pago de quinquenios' marcado={Boolean(d.quinquenio)} alCambiar={(x) => setD((y) => ({ ...y, quinquenio: x }))} />
                    <Interruptor etiqueta='Aplica hora extra' marcado={Boolean(d.horaExtra)} alCambiar={(x) => setD((y) => ({ ...y, horaExtra: x }))} />
                    <Interruptor etiqueta='Aplica recargos' marcado={Boolean(d.recargos)} alCambiar={(x) => setD((y) => ({ ...y, recargos: x }))} />
                  </div>
                )}
              </div>
            ) : paso === 4 ? (
              externo ? (
                <Aviso tono='neutro'>Los empleados externos no requieren afiliaciones en Perseo.</Aviso>
              ) : (
                <div className='flex flex-col gap-5'>
                  <Formulario columnas={3}>
                    <Campo etiqueta='EPS' requerido error={err("eps")}>
                      <Selector value={v("eps")} onChange={set("eps")} opciones={EPS} vacio='Seleccione…' />
                    </Campo>
                    <Campo etiqueta='Fondo de pensiones (AFP)' requerido error={err("afp")}>
                      <Selector value={v("afp")} onChange={set("afp")} opciones={AFP} vacio='Seleccione…' />
                    </Campo>
                    <Campo etiqueta='Fondo de cesantías' requerido error={err("cesantias")}>
                      <Selector value={v("cesantias")} onChange={set("cesantias")} opciones={CESANTIAS} vacio='Seleccione…' />
                    </Campo>
                    <Campo etiqueta='Caja de compensación' requerido error={err("caja")}>
                      <Selector value={v("caja")} onChange={set("caja")} opciones={CAJAS} vacio='Seleccione…' />
                    </Campo>
                    <Campo etiqueta='ARL' requerido error={err("arl")}>
                      <Selector value={v("arl")} onChange={set("arl")} opciones={ARL} vacio='Seleccione…' />
                    </Campo>
                    <Campo etiqueta='Centro de trabajo ARL' requerido error={err("centroTrabajo")}>
                      <Selector value={v("centroTrabajo")} onChange={set("centroTrabajo")} opciones={catalogos.centrosTrabajo} vacio='Seleccione…' />
                    </Campo>
                    <Campo etiqueta='Clase de riesgo'>
                      <Selector value={v("riesgo")} onChange={set("riesgo")} opciones={RIESGOS} />
                    </Campo>
                  </Formulario>
                  <div>
                    <p className='mb-2 text-xs font-medium text-foreground'>Subtipo de cotizante PILA</p>
                    <div role='radiogroup' aria-label='Subtipo de cotizante' className='flex flex-wrap gap-2'>
                      {SUBTIPOS.map((s) => (
                        <button
                          key={s.valor}
                          type='button'
                          role='radio'
                          aria-checked={v("subtipo") === s.valor}
                          onClick={() => setD((x) => ({ ...x, subtipo: s.valor }))}
                          className={cn(
                            "focus-ring rounded-full border px-3 py-1.5 text-sm transition-colors",
                            v("subtipo") === s.valor ? "border-primary bg-accent font-medium text-accent-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted",
                          )}>
                          {s.texto}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            ) : paso === 5 ? (
              <div className='flex flex-col gap-5'>
                <Formulario columnas={3}>
                  <Campo etiqueta='Frecuencia de pago' ayuda='Se deriva del tipo de contrato.'>
                    <Entrada readOnly value={v("tipoEmpleado") === "Aprendiz" ? "Mensual" : "Quincenal"} />
                  </Campo>
                  <Campo etiqueta='Banco' requerido={!externo} error={err("banco")}>
                    <Selector value={v("banco")} onChange={set("banco")} opciones={BANCOS} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Tipo de cuenta' requerido={!externo} error={err("tipoCuenta")}>
                    <Selector value={v("tipoCuenta")} onChange={set("tipoCuenta")} opciones={["Ahorros", "Corriente"]} vacio='Seleccione…' />
                  </Campo>
                  <Campo etiqueta='Número de cuenta' requerido={!externo} error={err("cuenta")}>
                    <Entrada inputMode='numeric' value={v("cuenta")} onChange={set("cuenta")} />
                  </Campo>
                </Formulario>
                <div className='rounded-lg border border-border p-4'>
                  <p className='text-sm font-semibold text-foreground'>Crédito en puntos de venta</p>
                  <p className='text-xs text-muted-foreground'>Cupo de crédito del empleado en los puntos de venta de la caja.</p>
                  <Formulario columnas={2} className='mt-3'>
                    <Campo etiqueta='Capacidad calculada por el sistema' ayuda={empleado && capacidad !== null ? "Disponible hoy, descontado lo consumido en el periodo." : undefined}>
                      <Entrada readOnly value={!empleado ? "Se calcula al guardar" : capacidad === null ? "No disponible" : cop(capacidad)} />
                    </Campo>
                    <Campo etiqueta='Capacidad manual' ayuda='Si se diligencia, reemplaza la calculada.'>
                      <Entrada type='number' min={0} value={v("capacidadManual")} onChange={set("capacidadManual")} />
                    </Campo>
                  </Formulario>
                </div>
              </div>
            ) : (
              <div>
                <div className='flex flex-col gap-3 text-sm'>
                  <p className='font-medium text-foreground'>Revise antes de guardar</p>
                  <dl className='grid gap-x-6 gap-y-2 sm:grid-cols-2'>
                    {[
                      ["Empleado", `${v("nombres")} ${v("apellidos")}`],
                      ["Identificación", `${v("tipoDocumento")} ${v("cedula")}`],
                      ["Tipo de empleado", v("tipoEmpleado")],
                      ["Cargo", v("cargo")],
                      ["Unidad · Área", `${v("unidad")} · ${v("area")}`],
                      ["EPS / AFP", `${v("eps")} / ${v("afp")}`],
                      ["Subtipo PILA", SUBTIPOS.find((s) => s.valor === v("subtipo"))?.texto ?? ""],
                      ["Banco", `${v("banco")} ${v("cuenta")}`],
                    ].map(([a, b]) => (
                      <div key={a} className='flex justify-between gap-3 border-b border-border py-1.5'>
                        <dt className='text-muted-foreground'>{a}</dt>
                        <dd className='truncate text-right font-medium text-foreground'>{b?.trim() || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                  {precarga === "aspirante" ? <Pill tono='info'>El aspirante quedará como Contratado</Pill> : null}
                </div>
              </div>
            )}
          </Tarjeta>

          <div className='sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center justify-end gap-2 rounded-xl border border-border bg-card/95 px-4 py-3 shadow-[var(--shadow-sm)] backdrop-blur'>
            <div className='flex gap-2'>
              <Boton icono={HiOutlineArrowLeft} disabled={paso === 0} onClick={() => setPaso(paso - 1)}>
                Anterior
              </Boton>
              {paso < PASOS.length - 1 ? (
                <Boton variante='primario' onClick={siguiente}>
                  Siguiente
                  <HiOutlineArrowRight className='h-4 w-4' aria-hidden='true' />
                </Boton>
              ) : (
                <Boton variante='primario' icono={HiOutlineCheck} disabled={guardando} onClick={guardar}>
                  {empleado ? "Guardar cambios" : "Crear empleado"}
                </Boton>
              )}
            </div>
          </div>
        </div>
      </div>
    </Pagina>
  );
}
