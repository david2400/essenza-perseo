/** @format */

/**
 * Esqueleto que se muestra mientras el servidor arma una pantalla del área con sesión.
 * Lo usan los `loading.tsx` de cada sección: la barra lateral y la superior quedan
 * visibles y la navegación responde al instante. Con este límite, además, el prefetch
 * de `<Link>` puede adelantar el layout y el esqueleto de las rutas dinámicas.
 */
export default function CargandoSeccion() {
  const bloque = "animate-pulse rounded-md bg-muted";
  return (
    <section
      aria-busy='true'
      aria-live='polite'
      className='mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
      <span className='sr-only'>Cargando…</span>
      <header className='space-y-2' aria-hidden='true'>
        <div className={`${bloque} h-3 w-28`} />
        <div className={`${bloque} h-7 w-72 max-w-full`} />
        <div className={`${bloque} h-4 w-[28rem] max-w-full`} />
      </header>
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4' aria-hidden='true'>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`${bloque} h-20`} />
        ))}
      </div>
      <div className='space-y-2 rounded-xl border border-border bg-card p-4 sm:p-6' aria-hidden='true'>
        <div className={`${bloque} h-9 w-64 max-w-full`} />
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={`${bloque} h-8`} />
        ))}
      </div>
    </section>
  );
}
