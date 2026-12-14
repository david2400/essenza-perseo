import "server-only";

import { TALLAS_EMPLEADOS } from "@/server/demo/dotacion";
import { ServerApiError } from "@/server/lib/types";
import { PRENDAS, type IFilaCargueTallas, type ITallasEmpleado, type ITallasEmpleadoForm, type Tallas } from "./types";

const tallas = [...TALLAS_EMPLEADOS];

/** Tallas de dotación por empleado y cargue masivo desde archivo plano. */
export const tallasRepository = {
  async list(): Promise<ITallasEmpleado[]> {
    return tallas;
  },
  async guardar(f: ITallasEmpleadoForm): Promise<ITallasEmpleado> {
    const t = tallas.find((x) => x.empleadoId === f.empleadoId);
    if (!t) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    Object.assign(t, f);
    return t;
  },
  /** Valida el archivo: cédula;camisa;pantalón;calzado;bata;chaqueta (con encabezado). */
  async validar(contenido: string, separador: "," | ";"): Promise<IFilaCargueTallas[]> {
    const lineas = contenido.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lineas.length < 2) throw new ServerApiError({ message: "El archivo no tiene registros.", status: 400 });
    return lineas.slice(1).map((l, i) => {
      const c = l.split(separador).map((x) => x.trim());
      const cedula = c[0] ?? "";
      const emp = tallas.find((t) => t.cedula === cedula);
      const t = Object.fromEntries(PRENDAS.map((p, j) => [p.clave, c[j + 1] ?? ""])) as Tallas;
      const error = c.length !== PRENDAS.length + 1 ? `Se esperaban ${PRENDAS.length + 1} columnas y hay ${c.length}` : !emp ? "Cédula no encontrada" : null;
      return { fila: i + 2, cedula, nombre: emp?.nombre ?? null, tallas: t, error };
    });
  },
  async cargar(filas: IFilaCargueTallas[]): Promise<number> {
    const validas = filas.filter((f) => !f.error);
    if (!validas.length) throw new ServerApiError({ message: "No hay filas válidas para cargar.", status: 400 });
    for (const f of validas) {
      const t = tallas.find((x) => x.cedula === f.cedula);
      if (t) t.tallas = f.tallas;
    }
    return validas.length;
  },
};
