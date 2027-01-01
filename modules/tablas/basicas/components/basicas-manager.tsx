"use client";

import * as React from "react";
import { cn } from "@repo/ui/utils";
import { Pagina, Tarjeta, col, type AccionCatalogo, type CampoCatalogo, type Columna, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";
import type { TipoRegistro } from "@/server/domains/tablas/registros/types";

const CODIGO_NOMBRE: { columnas: Columna<Registro>[]; campos: CampoCatalogo[] } = {
  columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Nombre")],
  campos: [
    { id: "codigo", etiqueta: "Código", requerido: true },
    { id: "nombre", etiqueta: "Nombre", requerido: true },
  ],
};

type Tipo = "estado-civil" | "pertenencia-etnica" | "parentescos" | "tipos-estudio" | "habitos" | "antecedentes" | "calificador" | "opciones-calificador" | "profesiones" | "bancos" | "documentos";
const TABLAS: { tipo: Tipo; texto: string; singular: string; columnas?: Columna<Registro>[]; campos?: CampoCatalogo[]; sin?: AccionCatalogo[]; nota?: string }[] = [
  { tipo: "estado-civil", texto: "Estado civil", singular: "el estado civil", columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Nombre")], campos: [{ id: "codigo", etiqueta: "Código", requerido: true }, { id: "nombre", etiqueta: "Nombre", requerido: true }] },
  { tipo: "pertenencia-etnica", texto: "Pertenencia étnica", singular: "la pertenencia étnica", nota: "El código debe ser numérico y es el que guardan los empleados y los aspirantes: use los mismos del sistema anterior.", columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Nombre")], campos: [{ id: "codigo", etiqueta: "Código", requerido: true }, { id: "nombre", etiqueta: "Nombre", requerido: true }] },
  { tipo: "parentescos", texto: "Parentescos", singular: "el parentesco", columnas: [col.codigo("codigo", "Código"), col.texto("nombre", "Nombre")] },
  { tipo: "tipos-estudio", texto: "Tipos de estudio", singular: "el tipo de estudio", ...CODIGO_NOMBRE },
  { tipo: "habitos", texto: "Hábitos", singular: "el hábito", columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Hábito"), col.texto("calificador", "Calificador")], campos: [...CODIGO_NOMBRE.campos, { id: "calificador", etiqueta: "Calificador", requerido: true }] },
  { tipo: "antecedentes", texto: "Antecedentes", singular: "el antecedente", columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Antecedente"), col.texto("tipo", "Tipo")], campos: [...CODIGO_NOMBRE.campos, { id: "tipo", etiqueta: "Tipo", tipo: "select", opciones: ["Familiar", "Personal"], requerido: true }] },
  { tipo: "calificador", texto: "Calificador de hábitos", singular: "el calificador", ...CODIGO_NOMBRE },
  { tipo: "opciones-calificador", texto: "Opciones de calificador", singular: "la opción", columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Opción"), col.texto("calificador", "Calificador")], campos: [...CODIGO_NOMBRE.campos, { id: "calificador", etiqueta: "Calificador", requerido: true }] },
  { tipo: "profesiones", texto: "Profesiones", singular: "la profesión", columnas: [col.codigo("codigo", "Código CUOC"), col.texto("nombre", "Nombre")], sin: ["crear", "editar", "inactivar", "activar"], nota: "Las profesiones son el catálogo CUOC de parametros. Aquí solo se consultan." },
  { tipo: "bancos", texto: "Bancos", singular: "el banco", columnas: [col.id(), col.texto("nombre", "Nombre"), col.codigo("codigo", "Código ACH")], campos: [{ id: "nombre", etiqueta: "Nombre", requerido: true }, { id: "codigo", etiqueta: "Código ACH", requerido: true }] },
  { tipo: "documentos", texto: "Documentos de identificación", singular: "el documento", sin: ["inactivar", "activar"], nota: "Los tipos de documento no manejan estado en parametros: aquí se crean y se editan, pero no se inactivan. El formulario de empleado solo ofrece los códigos CC, CE, PPT, PEP, PASAPORTE, TI, RC y NIT.", columnas: [col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Nombre")], campos: [{ id: "codigo", etiqueta: "Código", requerido: true }, { id: "nombre", etiqueta: "Nombre", requerido: true }] },
];

/** Tablas básicas de la hoja de vida. */
export function BasicasManager({ datos, demo = [] }: { datos: Record<Tipo, Registro[]>; /** Tablas que aún usan datos de ejemplo. */ demo?: Tipo[] }) {
  const [activa, setActiva] = React.useState<Tipo>("documentos");
  const t = TABLAS.find((x) => x.tipo === activa)!;
  return (
    <Pagina eyebrow='Tablas' titulo='Tablas básicas' descripcion='Catálogos que usan la hoja de vida, los hábitos y los datos familiares.' demo={demo.includes(activa)}>
      <div className='grid gap-4 lg:grid-cols-[16rem_1fr]'>
        <nav aria-label='Tablas' className='rounded-xl border border-border bg-card p-2 shadow-[var(--shadow-xs)] lg:self-start'>
          <ul className='flex flex-col gap-0.5'>
            {TABLAS.map((x) => (
              <li key={x.tipo}>
                <button
                  type='button'
                  aria-current={x.tipo === activa ? "page" : undefined}
                  onClick={() => setActiva(x.tipo)}
                  className={cn("focus-ring flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm", x.tipo === activa ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted")}>
                  {x.texto}
                  <span className='text-xs tabular-nums'>{datos[x.tipo].length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <Tarjeta titulo={t.texto}>
          <CatalogoRemoto
            key={t.tipo}
            tipo={t.tipo as TipoRegistro}
            singular={t.singular}
            filas={datos[t.tipo]}
            sin={t.sin}
            nota={t.nota}
            columnas={t.columnas ?? [col.id(), col.texto("nombre", "Nombre")]}
            campos={(t.campos ?? [{ id: "nombre", etiqueta: "Nombre", requerido: true }]).map((c) =>
              c.id === "calificador" ? { ...c, tipo: "select" as const, opciones: datos.calificador.filter((x) => x.estado === "A").map((x) => String(x.nombre)) } : c,
            )}
          />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
