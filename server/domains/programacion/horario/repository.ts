import "server-only";

import { AREAS_PROGRAMACION, PROGRAMACION } from "@/server/demo/programacion";
import { ServerApiError } from "@/server/lib/types";
import { TURNOS, type CodigoTurno, type IProgramacion, type IProgramacionEmpleado } from "./types";

/** Programación de turnos por área y mes (Programacion_controller). */
let filas: IProgramacionEmpleado[] = PROGRAMACION.map((p) => ({ ...p, dias: [...p.dias] }));

export const horarioRepository = {
  async areas(): Promise<string[]> {
    return AREAS_PROGRAMACION;
  },
  async obtener(area: string): Promise<IProgramacion> {
    return { anio: 2026, mes: 12, area, bloqueada: false, empleados: filas.filter((f) => f.area === area) };
  },
  async asignar(empleadoId: number, dia: number, codigo: CodigoTurno): Promise<IProgramacionEmpleado> {
    if (!(codigo in TURNOS)) throw new ServerApiError({ message: "Código de turno no válido.", status: 400 });
    const f = filas.find((x) => x.empleadoId === empleadoId);
    if (!f) throw new ServerApiError({ message: "El empleado no está en la programación.", status: 404 });
    if (dia < 1 || dia > f.dias.length) throw new ServerApiError({ message: "Día fuera del periodo.", status: 400 });
    const nueva = { ...f, dias: f.dias.map((d, i) => (i === dia - 1 ? codigo : d)) };
    filas = filas.map((x) => (x.empleadoId === empleadoId ? nueva : x));
    return nueva;
  },
};
