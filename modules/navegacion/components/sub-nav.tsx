/** @format */

'use client';

import { Tabs, TabsList, TabsTrigger } from '@repo/ui/tabs/scenes/tabs';
import { Link, usePathname } from '@/shared/i18n/routing';

export interface SubNavItem {
  label: string;
  href: string;
}

/** Gana el `href` más largo que coincida: así "Resumen" no queda activo en las subrutas. */
export function hrefActivo(items: readonly SubNavItem[], pathname: string) {
  return items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

/**
 * Pestañas de sección donde cada pestaña es una ruta. Usa los Tabs de
 * @repo/ui (teclado con flechas incluido) con estilo de píldoras (activa en el color primario);
 * cada trigger es un Link, así que navegar sigue siendo cambiar de URL.
 * Una sola implementación para los submenús de cada módulo.
 */
export function SubNav({ items, ariaLabel }: { items: readonly SubNavItem[]; ariaLabel: string }) {
  const pathname = usePathname();
  const activo = hrefActivo(items, pathname) ?? '';

  return (
    <Tabs value={activo} className='gap-0'>
      <TabsList
        aria-label={ariaLabel}
        className='scrollbar-none h-auto w-full max-w-full justify-start gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1 shadow-[var(--shadow-xs)] backdrop-blur-none sm:w-fit'>
        {items.map((item) => (
          <TabsTrigger
            key={item.href}
            value={item.href}
            asChild
            className='h-8 min-w-0 flex-none rounded-md border-0 px-3.5 text-muted-foreground shadow-none hover:bg-muted hover:text-foreground data-[state=active]:translate-y-0 data-[state=active]:border-0 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[var(--shadow-xs)] data-[state=active]:hover:bg-primary'>
            <Link href={item.href} aria-current={item.href === activo ? 'page' : undefined}>
              {item.label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
