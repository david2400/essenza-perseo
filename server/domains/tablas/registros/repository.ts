import "server-only";

import { REGISTROS } from "@/server/demo/registros";
import { ServerApiError } from "@/server/lib/types";
import type { Registro, TipoRegistro } from "./types";

/**
 * Catálogos administrables. Hoy en memoria; en perseo_java existen /catalogs/* para áreas, bancos,
 * unidades de negocio, cargos, centros de costo, jornadas, frecuencias, motivos de retiro, etc.
 */
const datos: Record<string, Registro[]> = Object.fromEntries(Object.entries(REGISTROS).map(([k, v]) => [k, [...v]]));

export const registroRepository = {
  async list(tipo: TipoRegistro): Promise<Registro[]> {
    return datos[tipo] ?? [];
  },
  async guardar(tipo: TipoRegistro, registro: Registro, nuevo: boolean, idCampo = "id"): Promise<Registro> {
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
    const fs = datos[tipo] ?? [];
    if (!fs.some((f) => f[idCampo] === id)) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    datos[tipo] = fs.map((f) => (f[idCampo] === id ? { ...f, estado } : f));
  },
};
