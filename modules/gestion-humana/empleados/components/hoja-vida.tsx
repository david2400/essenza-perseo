"use client";

import * as React from "react";
import {
  HiOutlineCheckCircle,
  HiOutlineDocumentArrowDown,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineXCircle,
  HiOutlinePaperClip,
} from "react-icons/hi2";
import { Link } from "@/shared/i18n/routing";
import {
  Avatar,
  Boton,
  Datos,
  Estado,
  Interruptor,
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
  notificar,
} from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import { ContratosEmpleado } from "../../contratos/components/contratos-empleado";
import type { IContrato } from "../../contratos/models/contrato.interface";
import type { IEmpleado, IHojaVida, IPersonaACargo } from "../models/empleado.interface";

const edad = (iso: string) => 2026 - Number(iso.slice(0, 4)) - (iso.slice(5) > "12-13" ? 1 : 0);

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

/** Campos obligatorios del PHP para empleados no externos (validarCamposObligatoriosNoExternos). */
function validacion(e: IEmpleado) {
  const items = [
    { texto: "Datos de vivienda y vehículos", ok: true },
    { texto: "Banco y cuenta", ok: Boolean(e.banco && e.cuenta) },
    { texto: "Centro de operación y costo", ok: Boolean(e.centro) },
    { texto: "EPS, AFP y cesantías", ok: true },
    { texto: "Caja de compensación", ok: true },
    { texto: "ARL y centro de trabajo", ok: true },
    { texto: "Ocupación de la pareja (casado / unión libre)", ok: !/Casado|Unión/.test(e.estadoCivil) || e.id % 4 !== 0 },
    { texto: "Foto del empleado", ok: e.id % 5 !== 0 },
  ];
  return { items, pct: (items.filter((i) => i.ok).length / items.length) * 100 };
}

export function HojaVida({ demo = true,
  hojaVida,
  contratos,
  catalogos,
  tab,
}: { demo?: boolean;
  hojaVida: IHojaVida;
  contratos: IContrato[];
  catalogos: ICatalogos;
  tab?: string;
}) {
  const { empleado: e, estudios, profesiones, habitos, antecedentes, tallas, personasACargo } = hojaVida;
  const val = validacion(e);
  return (
    <Pagina
      eyebrow='Gestión humana · Hoja de vida'
      titulo={e.nombre}
      demo={demo}
      acciones={
        <>
          <Boton icono={HiOutlineDocumentArrowDown} onClick={() => notificar("Se generó el certificado laboral.")}>
            Certificado laboral
          </Boton>
          <Boton icono={HiOutlineDocumentArrowDown} onClick={() => notificar("Se generó el formato de vinculación.")}>
            Formato de vinculación
          </Boton>
          <Link href={`/empleados/${e.id}/editar`} className={clasesBoton("primario")}>
            <HiOutlinePencilSquare className='h-4 w-4' aria-hidden='true' />
            Editar
          </Link>
        </>
      }>
      <div className='flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center'>
        <Avatar nombre={e.nombre} tamano='lg' />
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <p className='text-sm text-muted-foreground'>
              {e.tipoDocumento} {Number(e.cedula).toLocaleString("es-CO")} · Código {e.id}
            </p>
            <Estado valor={e.estado} />
          </div>
          <p className='mt-1 text-base font-semibold text-foreground'>{e.cargo}</p>
          <p className='text-sm text-muted-foreground'>
            {e.unidad} · {e.area} · {e.centro}
          </p>
          <div className='mt-2 flex flex-wrap gap-1.5'>
            <Pill tono='primario' punto={false}>
              {e.tipoEmpleado}
            </Pill>
            <Pill punto={false}>Ingreso {fecha(e.fechaIngreso)}</Pill>
            <Pill punto={false}>{e.tipoContrato}</Pill>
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
                    { etiqueta: "Tipo de documento", valor: e.tipoDocumento === "CC" ? "Cédula de ciudadanía" : e.tipoDocumento === "CE" ? "Cédula de extranjería" : "Permiso por protección temporal" },
                    { etiqueta: "Número", valor: Number(e.cedula).toLocaleString("es-CO") },
                    { etiqueta: "Fecha y ciudad de expedición", valor: `${fecha(`${Number(e.fechaNacimiento.slice(0, 4)) + 18}${e.fechaNacimiento.slice(4)}`)} · ${e.ciudad}` },
                    { etiqueta: "Fecha de vencimiento", valor: e.tipoDocumento === "CC" ? "No aplica" : "15/03/2027" },
                  ]}
                />
              </Tarjeta>
              <Tarjeta titulo='Datos básicos'>
                <Datos
                  items={[
                    { etiqueta: "Sexo", valor: e.sexo === "F" ? "Femenino" : "Masculino" },
                    { etiqueta: "Fecha de nacimiento", valor: `${fecha(e.fechaNacimiento)} (${edad(e.fechaNacimiento)} años)` },
                    { etiqueta: "Ciudad de nacimiento", valor: e.ciudad },
                    { etiqueta: "Estado civil", valor: e.estadoCivil },
                    { etiqueta: "Tipo sanguíneo", valor: "O+" },
                    { etiqueta: "Pertenencia étnica", valor: "Ninguna" },
                    { etiqueta: "Libreta militar", valor: e.sexo === "M" ? "Primera clase" : "No aplica" },
                    { etiqueta: "Madre / padre cabeza de familia", valor: e.id % 6 === 0 ? "Sí" : "No" },
                  ]}
                />
              </Tarjeta>
              <Tarjeta titulo='Residencia y contacto'>
                <Datos
                  items={[
                    { etiqueta: "Dirección", valor: "Calle 21 # 14-35" },
                    { etiqueta: "Barrio", valor: "La Castellana" },
                    { etiqueta: "Ciudad", valor: e.ciudad },
                    { etiqueta: "Estrato", valor: String((e.id % 5) + 1) },
                    { etiqueta: "Sector", valor: "Urbano" },
                    { etiqueta: "Teléfono móvil", valor: e.celular },
                    { etiqueta: "Correo electrónico", valor: e.correo },
                  ]}
                />
              </Tarjeta>
              <div className='grid gap-4 md:grid-cols-2'>
                <Tarjeta titulo='Contactos de emergencia'>
                  <ul className='divide-y divide-border text-sm'>
                    {["Rosa Elena", "Hernán", "Paola"].map((n, i) => (
                      <li key={n} className='flex justify-between gap-3 py-2 first:pt-0 last:pb-0'>
                        <span className='text-foreground'>
                          {n} {e.apellidos.split(" ")[0]}
                          <span className='block text-xs text-muted-foreground'>{["Madre", "Padre", "Hermana"][i]}</span>
                        </span>
                        <span className='tabular-nums text-muted-foreground'>310 44{i} 12{i}8</span>
                      </li>
                    ))}
                  </ul>
                </Tarjeta>
                <Tarjeta titulo='Patrimonio'>
                  <Datos
                    columnas={3}
                    items={[
                      { etiqueta: "Vivienda propia", valor: e.id % 2 ? "Sí" : "No" },
                      { etiqueta: "Carro", valor: e.id % 3 ? "No" : "Sí" },
                      { etiqueta: "Moto", valor: e.id % 4 ? "Sí" : "No" },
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
          <ContratosEmpleado empleado={e} contratos={contratos} catalogos={catalogos} liquidacionEnProceso={e.id % 7 === 0} />
        </PestanaContenido>

        <PestanaContenido valor='afiliaciones'>
          <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {[
              { t: "EPS", v: e.eps, d: "Salud" },
              { t: "Fondo de pensiones", v: e.afp, d: "AFP" },
              { t: "Fondo de cesantías", v: e.cesantias, d: "Cesantías" },
              { t: "Caja de compensación", v: e.caja, d: "CCF" },
              { t: "ARL", v: e.arl, d: `Clase de riesgo ${e.riesgoArl}` },
              { t: "Subtipo de cotizante PILA", v: "(00) Ninguno", d: "Planilla integrada" },
            ].map((a) => (
              <Tarjeta key={a.t}>
                <p className='text-xs text-muted-foreground'>{a.t}</p>
                <p className='mt-1 text-sm font-semibold text-foreground'>{a.v}</p>
                <p className='text-xs text-muted-foreground'>{a.d}</p>
              </Tarjeta>
            ))}
            <Tarjeta titulo='Pago' className='md:col-span-2 xl:col-span-3'>
              <Datos
                columnas={4}
                items={[
                  { etiqueta: "Banco", valor: e.banco },
                  { etiqueta: "Tipo de cuenta", valor: "Ahorros" },
                  { etiqueta: "Número de cuenta", valor: `•••• ${e.cuenta.slice(-4)}` },
                  { etiqueta: "Frecuencia de pago", valor: e.tipoContrato === "Aprendizaje SENA" ? "Mensual" : "Quincenal" },
                ]}
              />
            </Tarjeta>
          </div>
        </PestanaContenido>

        <PestanaContenido valor='familia'>
          <Familia inicial={personasACargo} />
        </PestanaContenido>

        <PestanaContenido valor='estudios'>
          <div className='flex flex-col gap-4'>
            <Tarjeta
              titulo='Estudios'
              acciones={
                <Boton tamano='sm' icono={HiOutlinePlus} onClick={() => notificar("Formulario de estudio abierto (datos de ejemplo).")}>
                  Agregar estudio
                </Boton>
              }>
              <Tabla
                densa
                clave={(s) => s.id}
                filas={estudios}
                columnas={[
                  { id: "tipo", titulo: "Tipo", valor: (s) => s.tipo },
                  { id: "titulo", titulo: "Título", valor: (s) => s.titulo, celda: (s) => <span className='font-medium'>{s.titulo}</span> },
                  { id: "inst", titulo: "Institución", valor: (s) => s.institucion },
                  { id: "per", titulo: "Nro. periodos", valor: (s) => s.periodos, alinear: "der" },
                  { id: "fin", titulo: "Finalizado", valor: (s) => (s.finalizado ? "Sí" : "No"), celda: (s) => <Pill tono={s.finalizado ? "exito" : "advertencia"}>{s.finalizado ? "Sí" : "En curso"}</Pill> },
                  { id: "anio", titulo: "Año", valor: (s) => s.anio ?? "" , celda: (s) => s.anio ?? "—" },
                  { id: "ciudad", titulo: "Ciudad", valor: (s) => s.ciudad },
                  { id: "soporte", titulo: "Soporte", celda: () => <span className='inline-flex items-center gap-1 text-xs text-primary'><HiOutlinePaperClip className='h-3.5 w-3.5' aria-hidden='true' />PDF</span> },
                ]}
              />
            </Tarjeta>
            <Tarjeta titulo='Profesiones' descripcion='Se buscan en el catálogo de profesiones.'>
              <div className='flex flex-wrap gap-2'>
                {profesiones.map((p) => (
                  <Pill key={p} tono='primario' punto={false}>
                    {p}
                  </Pill>
                ))}
              </div>
            </Tarjeta>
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
          <Tarjeta titulo='Historial de cambios' descripcion='Quién, cuándo y qué cambió en la hoja de vida.'>
            <LineaTiempo
              items={[
                { titulo: "Actualización de datos aprobada", detalle: "Dirección y teléfono móvil · aprobó mgiraldo", fecha: "10/12/2026", tono: "exito" },
                { titulo: `Otro sí al contrato · salario ${cop(e.salario)}`, detalle: "Registró dlopez", fecha: "02/01/2026" },
                { titulo: "Cambio de EPS", detalle: `Nueva afiliación a ${e.eps}`, fecha: "15/06/2025", tono: "info" },
                { titulo: "Ingreso a la caja", detalle: `${e.tipoContrato} · ${e.cargo}`, fecha: fecha(e.fechaIngreso), tono: "neutro" },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}

function Familia({ inicial }: { inicial: IPersonaACargo[] }) {
  const [personas, setPersonas] = React.useState(inicial);
  return (
    <div className='grid gap-4 xl:grid-cols-[22rem_1fr]'>
      <div className='flex flex-col gap-4'>
        <Tarjeta
          titulo='Cónyuge o compañero(a)'
          acciones={
            <Boton tamano='sm' icono={HiOutlinePencilSquare} onClick={() => notificar("Edición de cónyuge (datos de ejemplo).")}>
              Editar
            </Boton>
          }>
          <Datos
            columnas={2}
            items={[
              { etiqueta: "Identificación", valor: "1094 556 778" },
              { etiqueta: "Nombre", valor: "Ricardo Ríos Mejía" },
              { etiqueta: "Fecha de nacimiento", valor: "12/08/1986" },
              { etiqueta: "Sexo", valor: "Masculino" },
              { etiqueta: "Ocupación", valor: "Empleado" },
              { etiqueta: "Empresa", valor: "Café de Altura S.A.S." },
              { etiqueta: "Cargo", valor: "Supervisor" },
              { etiqueta: "Salario", valor: cop(3_200_000) },
            ]}
          />
        </Tarjeta>
        <Tarjeta>
          <Interruptor etiqueta='Madre o padre cabeza de familia' descripcion='Dato exigido por el PHP para la hoja de vida.' defecto />
        </Tarjeta>
      </div>
      <Tarjeta
        titulo='Personas a cargo'
        acciones={
          <Boton tamano='sm' variante='primario' icono={HiOutlinePlus} onClick={() => notificar("Formulario de persona a cargo (datos de ejemplo).")}>
            Agregar persona
          </Boton>
        }>
        <Tabla
          densa
          clave={(p) => p.id}
          filas={personas}
          columnas={[
            { id: "id", titulo: "Identificación", valor: (p) => p.identificacion },
            { id: "n", titulo: "Nombre", valor: (p) => p.nombre, celda: (p) => <span className='font-medium'>{p.nombre}</span> },
            { id: "s", titulo: "Sexo", valor: (p) => p.sexo },
            { id: "f", titulo: "Nacimiento", valor: (p) => p.fechaNacimiento, celda: (p) => fecha(p.fechaNacimiento) },
            { id: "e", titulo: "Edad", valor: (p) => edad(p.fechaNacimiento), alinear: "der" },
            { id: "o", titulo: "Ocupación", valor: (p) => p.ocupacion },
            { id: "p", titulo: "Parentesco", valor: (p) => p.parentesco },
            {
              id: "d",
              titulo: "Dependiente (retención)",
              valor: (p) => (p.dependiente ? "Sí" : "No"),
              celda: (p) => (
                <input
                  type='checkbox'
                  aria-label={`Dependiente para retención: ${p.nombre}`}
                  className='h-4 w-4 accent-[hsl(var(--primary))]'
                  checked={p.dependiente}
                  onChange={() => setPersonas((ps) => ps.map((x) => (x.id === p.id ? { ...x, dependiente: !x.dependiente } : x)))}
                />
              ),
            },
            { id: "est", titulo: "Estado", valor: (p) => p.estado, celda: (p) => <Estado valor={p.estado} /> },
          ]}
        />
      </Tarjeta>
    </div>
  );
}
