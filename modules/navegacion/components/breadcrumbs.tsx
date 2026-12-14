"use client";

import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@repo/ui/breadcrumbs/scenes/breadcrumb";
import { Link, usePathname } from "@/shared/i18n/routing";
import { migasDe } from "../utils/nav-utils";

/** Migas de pan de la barra superior, derivadas del menú (shared/navegacion.ts). */
export function Breadcrumbs() {
  const pathname = usePathname();
  const migas = migasDe(pathname);

  return (
    <Breadcrumb aria-label='Ruta de navegación' className='min-w-0'>
      <BreadcrumbList className='flex-nowrap text-sm'>
        {migas.map((miga, i) => (
          <Fragment key={`${miga.label}-${i}`}>
            {i > 0 ? <BreadcrumbSeparator className='text-muted-foreground/60' /> : null}
            <BreadcrumbItem className='min-w-0'>
              {miga.href ? (
                <BreadcrumbLink asChild className='focus-ring truncate rounded text-muted-foreground'>
                  <Link href={miga.href}>{miga.label}</Link>
                </BreadcrumbLink>
              ) : i === migas.length - 1 ? (
                <BreadcrumbPage className='truncate font-medium'>{miga.label}</BreadcrumbPage>
              ) : (
                <span className='truncate text-muted-foreground'>{miga.label}</span>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
