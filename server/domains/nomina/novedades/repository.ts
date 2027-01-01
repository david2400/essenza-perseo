import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { novedadDemo } from "./demo";
import { novedadPerseo } from "./perseo";

/** Novedades de nómina. PERSEO_DEMO=true: datos de ejemplo; si no, perseo_java. */
export const novedadRepository = () => (modoDemo() ? novedadDemo : novedadPerseo);
