import "server-only";

import { notFound } from "next/navigation";
import { ServerApiError } from "./types";

/** Para `.catch(...)` del registro principal de una página: si el servidor dice que no existe, muestra la página 404. */
export function noEncontrado(error: unknown): never {
  if (error instanceof ServerApiError && error.status === 404) notFound();
  throw error;
}
