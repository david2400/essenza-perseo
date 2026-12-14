/** @format */

import type { ReactNode } from "react";
import { Nav } from "@components/navbar/scenes";
import { Sidebar } from "@/modules/navegacion";
import { Toaster } from "@repo/ui/toasts/scenes/toaster";
import { Footer } from "../footer";
import { Notificador } from "../perseo/interactivos";

/**
 * Estructura común del área con sesión: barra lateral fija (escritorio),
 * barra superior con migas de pan y cuenta, contenido y pie.
 *
 * Es un Server Component: sólo compone. `Nav`, `Sidebar` y `Toaster` declaran
 * por su cuenta el límite de cliente.
 */
export const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className='min-h-screen'>
      <Sidebar />
      <div className='flex min-h-screen flex-col lg:pl-[var(--sidebar-width)]'>
        <Nav />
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
