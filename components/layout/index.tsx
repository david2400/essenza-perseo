/** @format */

import type { ReactNode } from "react";
import { Nav } from "@components/navbar/scenes";
import { Sidebar } from "@/modules/navegacion";
import { Toaster } from "@repo/ui/toasts/scenes/toaster";
import { Footer } from "../footer";
import { Notificador } from "../perseo/interactivos";
import { contextoActual, listarContextos, usuarioActual } from "@/server/domains/auth/contexto";

/**
 * Estructura común del área con sesión: barra lateral fija (escritorio),
 * barra superior con migas de pan y cuenta, contenido y pie.
 *
 * Es un Server Component: compone y resuelve la cuenta. `Nav`, `Sidebar` y `Toaster`
 * declaran por su cuenta el límite de cliente.
 *
 * Usuario y contexto salen de la sesión (sin red), así que se esperan aquí y el menú de la
 * cuenta pinta el nombre correcto desde el primer render. Los contextos sí consultan
 * access_control: se pasan como promesa, sin esperarla, para no retrasar la respuesta; el
 * menú la lee con `use()` cuando se abre. El `catch` evita que un fallo de access_control
 * llegue a un límite de error: sin contextos, el menú simplemente no muestra el selector.
 */
export const Layout = async ({ children }: { children: ReactNode }) => {
  const [usuario, contextoId] = await Promise.all([
    usuarioActual().catch(() => null),
    contextoActual().catch(() => null),
  ]);
  const contextos = listarContextos().catch(() => []);
  return (
    <div className='min-h-screen'>
      <Sidebar />
      <div className='flex min-h-screen flex-col lg:pl-[var(--sidebar-width)]'>
        <Nav usuario={usuario} contextos={contextos} contextoId={contextoId} />
        <Toaster />
        <Notificador />
        <main id='main-content' className='main-content flex-1'>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
};
