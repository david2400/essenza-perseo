import "server-only";

/**
 * Origen de los datos de las pantallas.
 *
 * - `PERSEO_DEMO=true`: todas las pantallas usan los datos de ejemplo (server/demo), sin llamar a perseo_java.
 *   Sirve para revisar la interfaz sin backend.
 * - Sin la variable (o `false`): las pantallas conectadas leen y escriben en perseo_java. Las que aún no
 *   tienen endpoint siguen con datos de ejemplo y muestran la etiqueta "Datos de ejemplo".
 */
export function modoDemo(): boolean {
  return process.env.PERSEO_DEMO === "true";
}
