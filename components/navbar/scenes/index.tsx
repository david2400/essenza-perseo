"use client";

import * as React from "react";
import { BiMenu, BiLogOut } from "react-icons/bi";
import { MenuModal } from "@repo/ui/modals/scenes/menu/menuModal";
import { Buttons } from "@repo/ui/buttons/scenes/index";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/menu/scenes/dropdown-menu";
import { Avatar, AvatarFallback } from "@repo/ui/avatar/scenes/avatar";
import { Link } from "@/shared/i18n/routing";
import { ContextoMenu } from "./contexto-menu";
import { cerrarSesion, type IContexto, type IUsuarioActual } from "@/server/domains/auth/contexto";
import { Breadcrumbs, Buscador, Logo, SidebarContent } from "@/modules/navegacion";

// El menu (rutas, iconos y textos) vive en shared/navegacion.ts: lo usan la barra lateral,
// las migas de pan y la pagina de inicio.

/** Iniciales para el avatar: "Ana Prueba" -> "AP", "demo" -> "DE". */
function iniciales(nombre: string) {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length >= 2) return ((partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "")).toUpperCase();
  return (partes[0] ?? "?").slice(0, 2).toUpperCase();
}

/** Datos de la cuenta que resuelve el layout del servidor (ver components/layout). */
export interface CuentaProps {
  usuario: IUsuarioActual | null;
  contextos: Promise<IContexto[]>;
  contextoId: number | null;
}

function ProfileMenu({ usuario, contextos, contextoId }: CuentaProps) {
  const [saliendo, startSalir] = React.useTransition();

  const nombre = usuario?.nombre ?? "Usuario";
  const contexto = [usuario?.empresa, usuario?.aplicacion].filter(Boolean).join(" · ");

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Buttons
          variant='ghost'
          size='icon'
          aria-label={`Abrir menú de la cuenta de ${nombre}`}
          className='h-9 w-9 rounded-full p-0'>
          <Avatar className='h-8 w-8 border border-border'>
            <AvatarFallback className='bg-primary/10 text-sm font-semibold text-primary'>
              {iniciales(nombre)}
            </AvatarFallback>
          </Avatar>
        </Buttons>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-64 p-2' align='end'>
        <div className='flex items-center gap-3 px-3 py-2'>
          <Avatar className='h-10 w-10 border border-border/70'>
            <AvatarFallback className='bg-primary/10 text-sm font-semibold text-primary'>
              {iniciales(nombre)}
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0'>
            <p className='truncate text-sm font-semibold text-foreground'>{nombre}</p>
            {usuario?.usuario && usuario.usuario !== nombre && (
              <p className='truncate text-xs text-muted-foreground'>@{usuario.usuario}</p>
            )}
            {contexto && <p className='truncate text-xs text-muted-foreground'>{contexto}</p>}
          </div>
        </div>
        {usuario?.roles?.length ? (
          <div className='flex flex-wrap gap-1 px-3 pb-2'>
            {usuario.roles.map((rol) => (
              <span
                key={rol}
                className='rounded-full border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground'>
                {rol}
              </span>
            ))}
          </div>
        ) : null}
        <DropdownMenuSeparator className='my-2' />
        <React.Suspense fallback={null}>
          <ContextoMenu contextos={contextos} actual={contextoId} />
        </React.Suspense>
        <DropdownMenuItem
          className='rounded-lg px-3 py-2 text-sm text-destructive focus:text-destructive'
          disabled={saliendo}
          onSelect={(e) => {
            // Se deja el menu abierto mientras se cierra la sesion (muestra "Cerrando sesión…").
            e.preventDefault();
            startSalir(() => cerrarSesion());
          }}>
          <BiLogOut className='mr-2 h-4 w-4' aria-hidden='true' />
          {saliendo ? "Cerrando sesión…" : "Cerrar sesión"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Barra superior: botón de menú (móvil), migas de pan y cuenta. La navegación
 * principal vive en la barra lateral (`Sidebar`); en pantallas pequeñas se abre
 * como cajón con el mismo contenido.
 */
export function Nav(cuenta: CuentaProps) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  return (
    <header className='sticky top-0 z-30 w-full border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70'>
      <a
        href='#main-content'
        className='sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground'>
        Saltar al contenido
      </a>

      <div className='flex h-14 w-full items-center gap-3 px-4 sm:px-6 lg:px-8'>
        <Buttons
          variant='ghost'
          size='icon-sm'
          className='-ml-1.5 lg:hidden'
          aria-label='Abrir menú principal'
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen(true)}>
          <BiMenu className='h-5 w-5' aria-hidden='true' />
        </Buttons>
        <Link href='/' className='focus-ring rounded-md lg:hidden' aria-label='Essenza Perseo, ir al inicio'>
          <Logo className='[&>span:last-child]:hidden sm:[&>span:last-child]:inline' />
        </Link>
        <span aria-hidden='true' className='hidden h-5 w-px bg-border sm:block lg:hidden' />

        <div className='hidden min-w-0 flex-1 sm:block'>
          <Breadcrumbs />
        </div>
        <div className='flex-1 sm:hidden' />
        <Buscador className='hidden md:block md:w-72 lg:w-80' />

        <ProfileMenu {...cuenta} />
      </div>

      <MenuModal
        placement='left'
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        className='w-72'
        title='Menú principal'>
        <div className='py-2'>
          <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
        </div>
      </MenuModal>
    </header>
  );
}
