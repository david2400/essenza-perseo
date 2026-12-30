"use client";

import Image from "next/image";
import {
  HiOutlineCheckCircle,
  HiOutlinePencilSquare,
  HiOutlineXCircle,
} from "react-icons/hi2";
import { Link } from "@/shared/i18n/routing";
import { EstudiosEmpleado } from "./estudios-empleado";
import { FamiliaEmpleado } from "./familia-empleado";
import { ProfesionesEmpleado } from "./profesiones-empleado";
import { SIN_DATO, dato, datoFecha, edad, numero, sexoTexto } from "../utils/textos";
import {
  Avatar,
  Datos,
  Estado,
  LineaTiempo,
  Pagina,
  Pestanas,
  PestanaContenido,
  Pill,
  Progreso,
  Tabla,
  Tarjeta,
  clasesBoton,
  cop,
  fecha,
} from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import { ContratosEmpleado } from "../../contratos/components/contratos-empleado";
import type { IContrato } from "../../contratos/models/contrato.interface";
import type { IUbicacion } from "@/server/domains/servicios/viaticos/types";
import { codigoEstadoCivil, esExtranjero, exigePareja } from "@/server/domains/gestion-humana/empleados/identidad";
import type { IDetalleHojaVida, IEmpleado, IHojaVida, IOpcionesHojaVida } from "../models/empleado.interface";

const DOCUMENTOS: Record<string, string> = {
  CC: "Cédula de ciudadanía",
  CE: "Cédula de extranjería",
  PPT: "Permiso por protección temporal",
  PEP: "Permiso especial de permanencia",
  PASAPORTE: "Pasaporte",
  TI: "Tarjeta de identidad",
  RC: "Registro civil",
  NIT: "NIT",
};
const SUBTIPOS: Record<string, string> = {
  "00": "(00) Ninguno",
  "01": "(01) Pensionado",
  "04": "(04) Requisitos cumplidos",
  "05": "(05) Devolución de aportes",
};

const PESTANAS = [
  { valor: "datos", texto: "Datos personales" },
  { valor: "contratos", texto: "Contratos" },
  { valor: "afiliaciones", texto: "Afiliaciones" },
  { valor: "familia", texto: "Familia" },
  { valor: "estudios", texto: "Estudios y profesiones" },
  { valor: "habitos", texto: "Hábitos y antecedentes" },
  { valor: "tallas", texto: "Tallas y dotación" },
  { valor: "historial", texto: "Historial" },
];

/** Campos obligatorios del PHP (validarCamposObligatoriosNoExternos; a los externos solo les exige los básicos). */
function validacion(e: IEmpleado, d: IDetalleHojaVida) {
  const items =
    e.tipoEmpleado === "Externo"
      ? [
          { texto: "Fecha de nacimiento", ok: Boolean(e.fechaNacimiento) },
          { texto: "Identificación", ok: Boolean(e.cedula) },
        ]
      : [
          { texto: "Fecha de nacimiento y estado civil", ok: Boolean(e.fechaNacimiento && e.estadoCivil) },
          { texto: "Dirección, ciudad y teléfono móvil", ok: Boolean(d.direccion && d.ciudad && e.celular) },
          { texto: "Datos de vivienda y vehículos", ok: Boolean(d.vivienda && d.carro && d.moto) },
          { texto: "Banco y cuenta", ok: Boolean(e.banco && d.tipoCuenta && e.cuenta) },
          { texto: "Centro de costo", ok: Boolean(e.centro) },
          { texto: "EPS, AFP y cesantías", ok: Boolean(e.eps && e.afp && e.cesantias) },
          { texto: "Caja de compensación", ok: Boolean(e.caja) },
          { texto: "ARL y centro de trabajo", ok: Boolean(e.arl && e.centroTrabajo) },
          ...(exigePareja(e.formulario?.estadoCivil ?? codigoEstadoCivil(e.estadoCivil))
            ? [{ texto: "Ocupación de la pareja (casado / unión libre)", ok: Boolean(d.ocupacionPareja) }]
            : []),
        ];
  return { items, pct: Math.round((items.filter((i) => i.ok).length / items.length) * 100) };
}

/** Historial armado con los contratos y otros sí registrados. */
function historial(contratos: IContrato[]) {
  return contratos
    .flatMap((c) => [
      {
        orden: c.fechaInicio,
        titulo: c.otroSi ? `Otro sí ${c.otroSi} al contrato ${c.nro}` : `Inicio del contrato ${c.nro}`,
        detalle: [c.tipo, c.cargo, cop(c.salario)].filter(Boolean).join(" · "),
        fecha: fecha(c.fechaInicio),
        tono: "info" as const,
      },
      ...(c.fechaRetiro
        ? [{ orden: c.fechaRetiro, titulo: `Retiro del contrato ${c.nro}`, detalle: c.motivoRetiro ?? "", fecha: fecha(c.fechaRetiro), tono: "advertencia" as const }]
        : []),
    ])
    .sort((a, b) => b.orden.localeCompare(a.orden));
}

export function HojaVida({ demo = true,
  hojaVida,
  contratos,
  catalogos,
  foto = null,
  opciones,
  departamentos,
  tab,
}: { demo?: boolean;
  hojaVida: IHojaVida;
  contratos: IContrato[];
  catalogos: ICatalogos;
  /** Foto como `data:`; null si no tiene o no se pudo consultar. */
  foto?: string | null;
  opciones: IOpcionesHojaVida;
  departamentos: IUbicacion[];
  tab?: string;
}) {
  const { empleado: e, detalle: d, estudios, profesiones, habitos, antecedentes, tallas, personasACargo } = hojaVida;
  const val = validacion(e, d);
  const anios = edad(e.fechaNacimiento);
  const eventos = historial(contratos);
  return (
    <Pagina
      eyebrow='Gestión humana · Hoja de vida'
      titulo={e.nombre}
      demo={demo}
      acciones={
        <Link href={`/empleados/${e.id}/editar`} className={clasesBoton("primario")}>
          <HiOutlinePencilSquare className='h-4 w-4' aria-hidden='true' />
          Editar
        </Link>
      }>
      <div className='flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center'>
        {foto ? (
          <Image src={foto} alt={`Foto de ${e.nombre}`} width={112} height={112} unoptimized className='h-28 w-28 shrink-0 rounded-xl object-cover ring-1 ring-border' />
        ) : (
          <Avatar nombre={e.nombre} tamano='lg' />
        )}
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <p className='text-sm text-muted-foreground'>
              {e.tipoDocumento} {numero(e.cedula)} · Código {e.id}
            </p>
            <Estado valor={e.estado} />
          </div>
          <p className='mt-1 text-base font-semibold text-foreground'>{e.cargo}</p>
          <p className='text-sm text-muted-foreground'>
            {[e.unidad, e.area, e.centro].filter(Boolean).join(" · ")}
          </p>
          <div className='mt-2 flex flex-wrap gap-1.5'>
            <Pill tono='primario' punto={false}>
              {e.tipoEmpleado}
            </Pill>
            <Pill punto={false}>Ingreso {fecha(e.fechaIngreso)}</Pill>
            {e.tipoContrato ? <Pill punto={false}>{e.tipoContrato}</Pill> : null}
          </div>
        </div>
        <div className='w-full shrink-0 sm:w-56'>
          <p className='mb-1 text-xs text-muted-foreground'>Hoja de vida completa</p>
          <Progreso valor={val.pct} tono={val.pct === 100 ? "exito" : "advertencia"} etiqueta='Completitud de la hoja de vida' />
        </div>
      </div>

      <Pestanas items={PESTANAS} defecto={tab && PESTANAS.some((p) => p.valor === tab) ? tab : "datos"}>
        <PestanaContenido valor='datos'>
          <div className='grid gap-4 lg:grid-cols-[1fr_18rem]'>
            <div className='flex flex-col gap-4'>
              <Tarjeta titulo='Identificación'>
                <Datos
                  items={[
                    { etiqueta: "Tipo de documento", valor: DOCUMENTOS[e.tipoDocumento] ?? e.tipoDocumento },
                    { etiqueta: "Número", valor: numero(e.cedula) },
                    { etiqueta: "Fecha de expedición", valor: datoFecha(d.fechaExpedicion) },
                    { etiqueta: "Ciudad de expedición", valor: dato(d.ciudadExpedicion) },
                    ...(!esExtranjero(e.tipoDocumento) ? [] : [{ etiqueta: "Fecha de vencimiento", valor: datoFecha(d.vencimiento) }]),
                  ]}
                />
              </Tarjeta>
              <Tarjeta titulo='Datos básicos'>
                <Datos
                  items={[
                    { etiqueta: "Sexo", valor: sexoTexto(e.sexo) },
                    { etiqueta: "Fecha de nacimiento", valor: anios === null ? SIN_DATO : `${fecha(e.fechaNacimiento)} (${anios} años)` },
                    { etiqueta: "Ciudad de nacimiento", valor: dato(d.ciudadNacimiento) },
                    { etiqueta: "Estado civil", valor: dato(e.estadoCivil) },
                    { etiqueta: "Tipo sanguíneo", valor: dato(d.rh) },
                    { etiqueta: "Libreta militar", valor: dato(d.libretaMilitar) },
                    { etiqueta: "Madre / padre cabeza de familia", valor: dato(d.cabezaFamilia) },
                  ]}
                />
              </Tarjeta>
              <Tarjeta titulo='Residencia y contacto'>
                <Datos
                  items={[
                    { etiqueta: "Dirección", valor: dato(d.direccion) },
                    { etiqueta: "Barrio", valor: dato(d.barrio) },
                    { etiqueta: "Ciudad", valor: dato(d.ciudad) },
                    { etiqueta: "Estrato", valor: dato(d.estrato) },
                    { etiqueta: "Sector", valor: dato(d.sector) },
                    { etiqueta: "Teléfono móvil", valor: dato(e.celular) },
                    { etiqueta: "Correo electrónico", valor: dato(e.correo) },
                  ]}
                />
              </Tarjeta>
              <div className='grid gap-4 md:grid-cols-2'>
                <Tarjeta titulo='Contactos de emergencia'>
                  {d.contactos.length ? (
                    <ul className='divide-y divide-border text-sm'>
                      {d.contactos.map((c, i) => (
                        <li key={i} className='flex justify-between gap-3 py-2 first:pt-0 last:pb-0'>
                          <span className='text-foreground'>
                            {c.nombre}
                            <span className='block text-xs text-muted-foreground'>{c.parentesco}</span>
                          </span>
                          <span className='tabular-nums text-muted-foreground'>{c.telefono}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='text-sm text-muted-foreground'>Sin contactos registrados.</p>
                  )}
                </Tarjeta>
                <Tarjeta titulo='Patrimonio'>
                  <Datos
                    columnas={3}
                    items={[
                      { etiqueta: "Vivienda propia", valor: dato(d.vivienda) },
                      { etiqueta: "Carro", valor: dato(d.carro) },
                      { etiqueta: "Moto", valor: dato(d.moto) },
                    ]}
                  />
                </Tarjeta>
              </div>
            </div>
            <Tarjeta titulo='Resumen y validación' descripcion='Campos obligatorios según el tipo de empleado.'>
              <Progreso valor={val.pct} tono={val.pct === 100 ? "exito" : "advertencia"} etiqueta='Completitud' />
              <ul className='mt-4 flex flex-col gap-2 text-sm'>
                {val.items.map((i) => (
                  <li key={i.texto} className='flex items-start gap-2'>
                    {i.ok ? (
                      <HiOutlineCheckCircle className='mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--success))]' aria-hidden='true' />
                    ) : (
                      <HiOutlineXCircle className='mt-0.5 h-4 w-4 shrink-0 text-destructive' aria-hidden='true' />
                    )}
                    <span className={i.ok ? "text-foreground" : "text-destructive"}>{i.texto}</span>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          </div>
        </PestanaContenido>

        <PestanaContenido valor='contratos'>
          <ContratosEmpleado empleado={e} contratos={contratos} catalogos={catalogos} liquidacionEnProceso={contratos.some((c) => c.estado === "X")} />
        </PestanaContenido>

        <PestanaContenido valor='afiliaciones'>
          <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {[
              { t: "EPS", v: e.eps, d: "Salud" },
              { t: "Fondo de pensiones", v: e.afp, d: "AFP" },
              { t: "Fondo de cesantías", v: e.cesantias, d: "Cesantías" },
              { t: "Caja de compensación", v: e.caja, d: "CCF" },
              { t: "ARL", v: e.arl, d: d.claseRiesgo ? `Clase de riesgo ${d.claseRiesgo}` : "Riesgos laborales" },
              { t: "Subtipo de cotizante PILA", v: SUBTIPOS[d.subtipoCotizante] ?? d.subtipoCotizante, d: "Planilla integrada" },
            ].map((a) => (
              <Tarjeta key={a.t}>
                <p className='text-xs text-muted-foreground'>{a.t}</p>
                <p className='mt-1 text-sm font-semibold text-foreground'>{dato(a.v)}</p>
                <p className='text-xs text-muted-foreground'>{a.d}</p>
              </Tarjeta>
            ))}
            <Tarjeta titulo='Pago' className='md:col-span-2 xl:col-span-3'>
              <Datos
                columnas={3}
                items={[
                  { etiqueta: "Banco", valor: dato(e.banco) },
                  { etiqueta: "Tipo de cuenta", valor: dato(d.tipoCuenta) },
                  { etiqueta: "Número de cuenta", valor: e.cuenta ? `•••• ${e.cuenta.slice(-4)}` : SIN_DATO },
                ]}
              />
            </Tarjeta>
          </div>
        </PestanaContenido>

        <PestanaContenido valor='familia'>
          <FamiliaEmpleado empleadoId={e.id} personas={personasACargo} conyuge={d.conyuge} parentescos={opciones.parentescos} tiposDocumento={opciones.tiposDocumento} />
        </PestanaContenido>

        <PestanaContenido valor='estudios'>
          <div className='flex flex-col gap-4'>
            <EstudiosEmpleado empleadoId={e.id} estudios={estudios} opciones={opciones} departamentos={departamentos} />
            <ProfesionesEmpleado empleadoId={e.id} iniciales={profesiones} />
          </div>
        </PestanaContenido>

        <PestanaContenido valor='habitos'>
          <div className='grid gap-4 lg:grid-cols-2'>
            <Tarjeta titulo='Hábitos' descripcion='Calificados con el calificador de hábitos y sus opciones.'>
              <Tabla
                densa
                clave={(h) => h.id}
                filas={habitos}
                columnas={[
                  { id: "t", titulo: "Hábito", valor: (h) => h.tipo },
                  { id: "c", titulo: "Calificador", valor: (h) => h.calificador },
                  { id: "o", titulo: "Respuesta", valor: (h) => h.opcion, celda: (h) => <span className='font-medium'>{h.opcion}</span> },
                ]}
              />
            </Tarjeta>
            <Tarjeta titulo='Antecedentes'>
              <Tabla
                densa
                clave={(h) => h.id}
                filas={antecedentes}
                columnas={[
                  { id: "t", titulo: "Tipo", valor: (h) => h.tipo },
                  { id: "d", titulo: "Descripción", valor: (h) => h.descripcion },
                ]}
              />
            </Tarjeta>
          </div>
        </PestanaContenido>

        <PestanaContenido valor='tallas'>
          <Tarjeta titulo='Tallas para dotación' descripcion='Se usan al asignar y entregar la dotación.'>
            <div className='grid gap-3 sm:grid-cols-3 lg:grid-cols-5'>
              {tallas.map((t) => (
                <div key={t.prenda} className='rounded-lg border border-border p-3 text-center'>
                  <p className='text-xs text-muted-foreground'>{t.prenda}</p>
                  <p className='mt-1 text-2xl font-semibold text-foreground'>{t.talla}</p>
                </div>
              ))}
            </div>
          </Tarjeta>
        </PestanaContenido>

        <PestanaContenido valor='historial'>
          <Tarjeta titulo='Historial laboral' descripcion='Contratos, otros sí y retiros registrados.'>
            {eventos.length ? <LineaTiempo items={eventos} /> : <p className='text-sm text-muted-foreground'>Sin contratos registrados.</p>}
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
