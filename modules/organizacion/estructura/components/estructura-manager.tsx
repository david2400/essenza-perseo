"use client";

import * as React from "react";
import { HiOutlineBuildingOffice2, HiOutlineChevronRight } from "react-icons/hi2";
import { Pagina, PestanaContenido, Pestanas, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

type Datos = Record<"unidades" | "areas" | "cargos", Registro[]>;
const nombres = (rs: Registro[]) => rs.filter((r) => r.estado === "A").map((r) => String(r.nombre));

/** Unidades/departamentos, áreas y cargos con su árbol jerárquico. */
export function EstructuraManager({ datos, demo = true }: { datos: Datos; demo?: boolean }) {
  const { unidades, areas, cargos } = datos;
  const [abiertas, setAbiertas] = React.useState<string[]>([String(unidades[0]?.nombre ?? "")]);
  const alternar = (u: string) => setAbiertas((xs) => (xs.includes(u) ? xs.filter((x) => x !== u) : [...xs, u]));

  return (
    <Pagina eyebrow='Organización' titulo='Estructura organizacional' descripcion='Unidades o departamentos, sus áreas y los cargos. Los registros se inactivan, no se eliminan.' demo={demo}>
      <div className='grid gap-4 lg:grid-cols-[18rem_1fr]'>
        <Tarjeta titulo='Árbol de la organización' className='lg:self-start'>
          <ul className='flex flex-col gap-0.5 text-sm'>
            {unidades.map((u) => {
              const nombre = String(u.nombre);
              const hijas = areas.filter((a) => a.unidad === nombre);
              const abierta = abiertas.includes(nombre);
              return (
                <li key={nombre}>
                  <button type='button' onClick={() => alternar(nombre)} aria-expanded={abierta} className='focus-ring flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted'>
                    <HiOutlineChevronRight className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${abierta ? "rotate-90" : ""}`} aria-hidden='true' />
                    <HiOutlineBuildingOffice2 className='h-4 w-4 shrink-0 text-primary' aria-hidden='true' />
                    <span className='flex-1 truncate font-medium text-foreground'>{nombre}</span>
                    <span className='text-xs text-muted-foreground'>{hijas.length}</span>
                  </button>
                  {abierta && hijas.length > 0 ? (
                    <ul className='ml-7 border-l border-border pl-3'>
                      {hijas.map((a) => (
                        <li key={String(a.id)} className='py-1 text-muted-foreground'>
                          {String(a.nombre)}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Tarjeta>
        <Pestanas
          items={[
            { valor: "unidades", texto: "Unidades / departamentos", conteo: unidades.length },
            { valor: "areas", texto: "Áreas", conteo: areas.length },
            { valor: "cargos", texto: "Cargos", conteo: cargos.length },
          ]}>
          <PestanaContenido valor='unidades'>
            <Tarjeta>
              <CatalogoRemoto
                tipo='unidades'
                singular='la unidad'
                filas={unidades}
                columnas={[col.id(), col.texto("nombre", "Nombre"), col.texto("tipo", "Tipo"), col.texto("jefe", "Jefe (id empleado)")]}
                campos={[
                  { id: "nombre", etiqueta: "Nombre", requerido: true },
                  { id: "tipo", etiqueta: "Tipo", tipo: "select", opciones: ["Departamento", "Unidad"], requerido: true },
                  { id: "jefe", etiqueta: "Jefe (id empleado)", tipo: "numero" },
                ]}
              />
            </Tarjeta>
          </PestanaContenido>
          <PestanaContenido valor='areas'>
            <Tarjeta>
              <CatalogoRemoto
                tipo='areas'
                singular='el área'
                filas={areas}
                columnas={[col.id(), col.texto("nombre", "Nombre"), col.texto("unidad", "Unidad"), col.texto("unidadPago", "Unidad de pago"), col.texto("jefe", "Jefe (id)"), col.texto("coordinador", "Coordinador (id)")]}
                campos={[
                  { id: "nombre", etiqueta: "Nombre", requerido: true },
                  { id: "unidad", etiqueta: "Unidad", tipo: "select", opciones: nombres(unidades), requerido: true },
                  { id: "unidadPago", etiqueta: "Unidad de pago", tipo: "select", opciones: nombres(unidades), requerido: true },
                  { id: "jefe", etiqueta: "Jefe (id empleado)", tipo: "numero" },
                  { id: "coordinador", etiqueta: "Coordinador (id empleado)", tipo: "numero" },
                ]}
              />
            </Tarjeta>
          </PestanaContenido>
          <PestanaContenido valor='cargos'>
            <Tarjeta>
              <CatalogoRemoto
                tipo='cargos'
                singular='el cargo'
                filas={cargos}
                columnas={[col.id(), col.texto("nombre", "Cargo"), col.si("director", "Directivo"), col.si("dobleProgramacion", "Doble programación"), col.numero("vacaciones", "Vacaciones simultáneas")]}
                campos={[
                  { id: "nombre", etiqueta: "Cargo", requerido: true },
                  { id: "director", etiqueta: "Cargo directivo", tipo: "switch" },
                  { id: "dobleProgramacion", etiqueta: "Doble programación de turnos", tipo: "switch" },
                  { id: "vacaciones", etiqueta: "Personas en vacaciones al tiempo", tipo: "numero" },
                ]}
              />
            </Tarjeta>
          </PestanaContenido>
        </Pestanas>
      </div>
    </Pagina>
  );
}
