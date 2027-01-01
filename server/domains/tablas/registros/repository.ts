import "server-only";

import { REGISTROS } from "@/server/demo/registros";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { registroPerseo, tieneEndpoint } from "./perseo";
import type { Registro, TipoRegistro } from "./types";

/**
 * Catálogos administrables. Los que tienen endpoint en perseo_java (/api/catalogs/*, ver ./perseo.ts)
 * se leen y escriben allí; el resto (o todos con PERSEO_DEMO=true) usa los datos de ejemplo en memoria.
 */
const remoto = (tipo: TipoRegistro) => !modoDemo() && tieneEndpoint(tipo);
/** El catálogo `tipo` usa datos de ejemplo (para la etiqueta "Datos de ejemplo" de la pantalla). */
export const registroEsDemo = (tipo: TipoRegistro) => !remoto(tipo);

/** Sin endpoint y fuera del modo demo no se guarda nada: responder "guardado" haría creer que el dato quedó registrado. */
function exigirDemo() {
  if (!modoDemo()) throw new ServerApiError({ message: "Este catálogo aún no está conectado al servicio: el cambio no se guardó.", status: 409 });
}

const datos: Record<string, Registro[]> = Object.fromEntries(Object.entries(REGISTROS).map(([k, v]) => [k, [...v]]));

export const registroRepository = {
  async list(tipo: TipoRegistro): Promise<Registro[]> {
    if (remoto(tipo)) return registroPerseo.list(tipo);
    return datos[tipo] ?? [];
  },
  async guardar(tipo: TipoRegistro, registro: Registro, nuevo: boolean, idCampo = "id"): Promise<Registro> {
    if (remoto(tipo)) return registroPerseo.guardar(tipo, registro, nuevo);
    exigirDemo();
    const fs = datos[tipo] ?? (datos[tipo] = []);
    const nombre = String(registro.nombre ?? registro.descripcion ?? "").trim().toLowerCase();
    if (nombre && fs.some((f) => String(f.nombre ?? "").trim().toLowerCase() === nombre && f[idCampo] !== registro[idCampo]))
      throw new ServerApiError({ message: "Ya existe un registro con ese nombre.", status: 409 });
    if (nuevo) {
      const id = registro[idCampo] ?? fs.reduce((m, f) => Math.max(m, Number(f[idCampo]) || 0), 0) + 1;
      if (fs.some((f) => f[idCampo] === id)) throw new ServerApiError({ message: `El código ${id} ya existe.`, status: 409 });
      const nuevoReg = { estado: "A", ...registro, [idCampo]: id };
      datos[tipo] = [nuevoReg, ...fs];
      return nuevoReg;
    }
    if (!fs.some((f) => f[idCampo] === registro[idCampo])) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    datos[tipo] = fs.map((f) => (f[idCampo] === registro[idCampo] ? { ...f, ...registro } : f));
    return registro;
  },
  async cambiarEstado(tipo: TipoRegistro, id: Registro[string], estado: "A" | "I", idCampo = "id"): Promise<void> {
    if (remoto(tipo)) return registroPerseo.cambiarEstado(tipo, id, estado);
    exigirDemo();
    const fs = datos[tipo] ?? [];
    if (!fs.some((f) => f[idCampo] === id)) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    datos[tipo] = fs.map((f) => (f[idCampo] === id ? { ...f, estado } : f));
  },
};
