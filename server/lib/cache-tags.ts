/**
 * Centralized cache tag definitions for on-demand revalidation.
 *
 * Convention:  `domain:entity`  or  `domain:entity:id`
 * Usage:       revalidateTag(perseoTags.empleados())
 */

// ─── Auth ───────────────────────────────────────────────────────────────────
export const authTags = {
  session: () => 'auth:session' as const,
  user: (id: number | string) => `auth:user:${id}` as const,
} as const;

// ─── PERSEO (perseo_java) ───────────────────────────────────────────────────
// Se agregan aqui a medida que se migren las pantallas, p. ej.:
//   empleados: () => 'perseo:empleados' as const,
//   empleado: (id: number | string) => `perseo:empleado:${id}` as const,
export const perseoTags = {} as const;
