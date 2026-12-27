"use client";

import { useEffect } from "react";

/**
 * Límite de error de cada sección del área con sesión. Si una pantalla falla al
 * pintarse, solo se reemplaza su contenido: la barra lateral y la superior siguen
 * disponibles y se puede reintentar sin recargar toda la aplicación.
 * (redirect() y notFound() no pasan por aquí: Next los maneja aparte.)
 */
export default function ErrorSeccion({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role='alert'
      className='mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center'>
      <p className='text-xs font-semibold uppercase tracking-[0.28em] text-destructive'>Error</p>
      <h1 className='text-2xl font-semibold tracking-tight text-foreground'>No se pudo mostrar esta pantalla</h1>
      <p className='max-w-lg text-sm text-muted-foreground'>
        Ocurrió un error inesperado. Reintenta; si el problema persiste, avisa al equipo de soporte
        {error.digest ? ` con el código ${error.digest}` : ""}.
      </p>
      <button
        type='button'
        onClick={reset}
        className='mt-2 inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90'>
        Reintentar
      </button>
    </section>
  );
}
