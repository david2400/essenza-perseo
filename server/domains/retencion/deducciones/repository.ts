import "server-only";

import { DEDUCCIONES_RETENCION } from "@/server/demo/obligaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IDeduccionForm, IDeduccionFuncionario } from "./types";

/** Deducciones y rentas exentas reportadas por el funcionario, con visto bueno. */
let deducciones: IDeduccionFuncionario[] = [...DEDUCCIONES_RETENCION];

export const deduccionRepository = {
  async list(): Promise<IDeduccionFuncionario[]> {
    return deducciones;
  },
  async guardar(f: IDeduccionForm): Promise<IDeduccionFuncionario> {
    const d = deducciones.find((x) => x.empleadoId === f.empleadoId);
    if (!d) throw new ServerApiError({ message: "El funcionario no está sujeto a retención por procedimiento 2.", status: 404 });
    const nuevo: IDeduccionFuncionario = { ...d, ...f, vobo: "Pendiente" };
    deducciones = deducciones.map((x) => (x.empleadoId === f.empleadoId ? nuevo : x));
    return nuevo;
  },
  async resolver(empleadoId: number, aprobar: boolean): Promise<IDeduccionFuncionario> {
    const d = deducciones.find((x) => x.empleadoId === empleadoId);
    if (!d) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    const nuevo: IDeduccionFuncionario = { ...d, vobo: aprobar ? "Aprobado" : "Rechazado" };
    deducciones = deducciones.map((x) => (x.empleadoId === empleadoId ? nuevo : x));
    return nuevo;
  },
};
