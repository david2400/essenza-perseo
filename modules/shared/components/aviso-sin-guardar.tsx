"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Confirmar } from "@/components/perseo/interactivos";

const EVENTO = "perseo:salir";

/** Para navegación por código (buscador del menú): `false` si un formulario pidió confirmar antes de salir. */
export const puedeSalir = (ir: () => void) => window.dispatchEvent(new CustomEvent(EVENTO, { cancelable: true, detail: ir }));

/**
 * Con `activo`, pregunta antes de salir de la página con cambios sin guardar: enlaces, buscador del menú, recarga y
 * cierre de la pestaña. El botón Atrás del navegador no se puede interceptar con el enrutador de Next.
 */
export function AvisoSinGuardar({ activo }: { activo: boolean }) {
  const router = useRouter();
  const [salir, setSalir] = React.useState<(() => void) | null>(null);
  React.useEffect(() => {
    if (!activo) return;
    const alEnlace = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.origin !== location.origin) return;
      if (a.pathname === location.pathname && a.search === location.search) return;
      e.preventDefault();
      e.stopPropagation();
      const destino = a.pathname + a.search + a.hash;
      setSalir(() => () => router.push(destino));
    };
    const alSalir = (e: Event) => {
      e.preventDefault();
      setSalir(() => (e as CustomEvent<() => void>).detail);
    };
    const alCerrar = (e: BeforeUnloadEvent) => e.preventDefault();
    document.addEventListener("click", alEnlace, true);
    window.addEventListener(EVENTO, alSalir);
    window.addEventListener("beforeunload", alCerrar);
    return () => {
      document.removeEventListener("click", alEnlace, true);
      window.removeEventListener(EVENTO, alSalir);
      window.removeEventListener("beforeunload", alCerrar);
    };
  }, [activo, router]);
  return (
    <Confirmar
      abierto={salir !== null}
      alCambiar={(v) => !v && setSalir(null)}
      titulo='Hay cambios sin guardar'
      mensaje='Si sale de esta página, se perderá lo que escribió.'
      textoAccion='Salir sin guardar'
      textoCancelar='Seguir editando'
      variante='peligro'
      alConfirmar={() => salir?.()}
    />
  );
}
