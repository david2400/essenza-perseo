/** @format */

import { Link } from "@/shared/i18n/routing";

/**
 * Pie de página discreto: la navegación completa ya vive en la barra lateral,
 * así que aquí sólo quedan accesos rápidos y el crédito.
 */
const SECTIONS: { label: string; href: string }[] = [];

export const Footer = () => (
  <footer className='border-t border-border'>
    <div className='mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8'>
      <p>© {new Date().getFullYear()} Essenza Perseo · Nómina y hoja de vida del empleado</p>
      <nav aria-label='Accesos rápidos' className='flex flex-wrap gap-x-5 gap-y-2'>
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className='focus-ring rounded transition-colors hover:text-foreground'>
            {section.label}
          </Link>
        ))}
      </nav>
    </div>
  </footer>
);
