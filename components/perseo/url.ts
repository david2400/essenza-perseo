/**
 * Cambia parámetros de la dirección sin navegar ni volver a consultar el servidor (`null` quita el parámetro).
 * No guardar aquí datos personales: la dirección queda en el historial y en los registros del servidor.
 */
export function cambiarParametros(cambios: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(cambios)) {
    if (v === null) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}
