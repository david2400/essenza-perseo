"use client";

import * as React from "react";
import type { IconType } from "react-icons";
import { BiChevronRight, BiSearch, BiX } from "react-icons/bi";
import { HiOutlineCalculator, HiOutlineDocumentCheck, HiOutlinePencilSquare, HiOutlineSun, HiOutlineUserPlus } from "react-icons/hi2";
import { Link } from "@/shared/i18n/routing";
import { NAV_ITEMS } from "@/shared/navegacion";

/** Quita tildes y mayusculas para buscar "examenes" y encontrar "Exámenes". */
const normalizar = (t: string) =>
  t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const MODULOS = NAV_ITEMS.filter((m) => m.options?.length);

/** Tareas más frecuentes: van arriba como accesos directos (mismas rutas del menú). */
const ACCESOS: { href: string; titulo: string; texto: string; icon: IconType }[] = [
  { href: "/empleados/nuevo", titulo: "Nuevo empleado", texto: "Crear la hoja de vida y el contrato.", icon: HiOutlineUserPlus },
  { href: "/nomina/novedades", titulo: "Ingresar novedad", texto: "Horas extras, incapacidades, embargos…", icon: HiOutlinePencilSquare },
  { href: "/nomina/prenomina", titulo: "Prenómina", texto: "Precálculo del periodo por empleado.", icon: HiOutlineCalculator },
  { href: "/nomina/liquidacion", titulo: "Liquidación", texto: "Liquidación definitiva de retirados.", icon: HiOutlineDocumentCheck },
  { href: "/prestaciones/vacaciones", titulo: "Vacaciones", texto: "Programación y estado de vacaciones.", icon: HiOutlineSun },
];

/** `dashboard`: resumen con datos (componente de servidor en Suspense) que va bajo el saludo. */
export function MenuInicio({ nombre, dashboard }: { nombre: string | null; dashboard?: React.ReactNode }) {
  const [busqueda, setBusqueda] = React.useState("");
  const q = normalizar(busqueda.trim());

  // Si el texto coincide con el modulo se muestran todas sus opciones; si no, solo las que coinciden.
  const visibles = MODULOS.map((m) => {
    if (!q || normalizar(m.label).includes(q)) return m;
    return { ...m, options: m.options!.filter((o) => normalizar(o.label).includes(q)) };
  }).filter((m) => m.options && m.options.length > 0);

  const total = MODULOS.reduce((n, m) => n + (m.options?.length ?? 0), 0);

  return (
    <section className='mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
      <header className='space-y-1.5'>
        <p className='text-xs font-medium text-primary'>Inicio</p>
        <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
          {nombre ? `Hola, ${nombre.split(" ")[0]}` : "Bienvenido"}
        </h1>
        <p className='max-w-xl text-sm text-muted-foreground'>
          Nómina y hoja de vida del empleado. Tienes {MODULOS.length} módulos y {total} opciones disponibles.
        </p>
      </header>

      {dashboard}

      {ACCESOS.length > 0 && (
      <>
      <h2 className='-mb-4 text-base font-semibold text-foreground'>Accesos rápidos</h2>
      <ul className='grid gap-3 sm:grid-cols-2 lg:grid-cols-5'>
        {ACCESOS.map(({ href, titulo, texto, icon: Icono }) => (
          <li key={href}>
            <Link
              href={href}
              className='focus-ring group flex h-full items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-[var(--shadow-sm)]'>
              <span className='grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground'>
                <Icono className='h-5 w-5' aria-hidden='true' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className='flex items-center justify-between gap-2 text-sm font-semibold text-foreground'>
                  {titulo}
                  <BiChevronRight
                    className='h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary'
                    aria-hidden='true'
                  />
                </span>
                <span className='mt-0.5 block text-sm text-muted-foreground'>{texto}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      </>
      )}

      <div className='flex flex-col gap-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h2 className='text-base font-semibold text-foreground'>Todos los módulos</h2>
          <div className='relative w-full sm:w-80'>
            <BiSearch
              className='pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground'
              aria-hidden='true'
            />
            <input
              type='search'
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder='Buscar una opción… (ej. empleados)'
              aria-label='Buscar en el menú'
              className='h-9 w-full rounded-md border border-input bg-card pl-8 pr-9 text-sm text-foreground shadow-[var(--shadow-xs)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:shadow-[0_0_0_3px_hsl(var(--ring)/0.16)] [&::-webkit-search-cancel-button]:hidden'
            />
            {busqueda && (
              <button
                type='button'
                onClick={() => setBusqueda("")}
                aria-label='Limpiar búsqueda'
                className='focus-ring absolute right-1.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground'>
                <BiX className='h-4 w-4' aria-hidden='true' />
              </button>
            )}
          </div>
        </div>

        {MODULOS.length === 0 ? (
          <div className='rounded-xl border border-dashed border-border bg-card/60 px-6 py-16 text-center'>
            <p className='text-sm font-medium text-foreground'>Aún no hay módulos migrados.</p>
            <p className='mt-1 text-sm text-muted-foreground'>Las pantallas de PERSEO aparecerán aquí a medida que se agreguen al menú.</p>
          </div>
        ) : visibles.length === 0 ? (
          <div className='rounded-xl border border-dashed border-border bg-card/60 px-6 py-16 text-center'>
            <p className='text-sm font-medium text-foreground'>No hay opciones que coincidan con “{busqueda}”.</p>
            <p className='mt-1 text-sm text-muted-foreground'>Prueba con otra palabra.</p>
          </div>
        ) : (
          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
            {visibles.map(({ label, icon: Icono, descripcion, options }) => (
              <article
                key={label}
                className='flex flex-col rounded-xl border border-border bg-card shadow-[var(--shadow-xs)]'>
                <div className='flex items-start gap-3 border-b border-border p-4'>
                  <span className='grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-primary/15 bg-accent text-primary'>
                    <Icono className='h-[18px] w-[18px]' aria-hidden='true' />
                  </span>
                  <div className='min-w-0'>
                    <h3 className='text-sm font-semibold text-foreground'>{label}</h3>
                    {descripcion && <p className='mt-0.5 text-sm text-muted-foreground'>{descripcion}</p>}
                  </div>
                </div>
                <ul className='grid gap-0.5 p-2'>
                  {options!.map((o) => (
                    <li key={o.href}>
                      <Link
                        href={o.href}
                        className='focus-ring group flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-muted'>
                        <span>{o.label}</span>
                        <BiChevronRight
                          className='h-4 w-4 text-muted-foreground/60 transition group-hover:translate-x-0.5 group-hover:text-foreground'
                          aria-hidden='true'
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
