import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { ANTECEDENTES, ESTUDIOS, HABITOS, PERSONAS_A_CARGO, PROFESIONES, TALLAS } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import type { IEmpleado, IEmpleadoForm, IFiltroEmpleados, IHojaVida } from "./types";

/**
 * Empleados. Datos de ejemplo en memoria mientras se conecta /api/payroll/employees de
 * perseo_java (EmployeeLink + datos personales de access_control). Sólo este archivo cambia al
 * integrar: pantallas, queries y actions se mantienen.
 */
let empleados: IEmpleado[] = [...EMPLEADOS];

const noEncontrado = (id: number | string) => new ServerApiError({ message: `No existe el empleado ${id}.`, status: 404 });

export const empleadoRepository = {
  async list(f: IFiltroEmpleados = {}): Promise<IEmpleado[]> {
    return empleados.filter(
      (e) =>
        (!f.estado || e.estado === f.estado) &&
        (!f.unidad || e.unidad === f.unidad) &&
        (!f.area || e.area === f.area) &&
        (!f.centro || e.centro.startsWith(f.centro)) &&
        (!f.tipo || e.tipoEmpleado === f.tipo),
    );
  },

  async getById(id: number): Promise<IEmpleado> {
    const e = empleados.find((x) => x.id === id);
    if (!e) throw noEncontrado(id);
    return e;
  },

  /** Hoja de vida completa: empleado + satélites (personas a cargo, estudios, hábitos, tallas). */
  async getHojaVida(id: number): Promise<IHojaVida> {
    const empleado = await empleadoRepository.getById(id);
    return {
      empleado,
      personasACargo: PERSONAS_A_CARGO,
      estudios: ESTUDIOS,
      profesiones: PROFESIONES,
      habitos: HABITOS,
      antecedentes: ANTECEDENTES,
      tallas: TALLAS,
    };
  },

  /** validarCampoLlave del PHP: la cédula no puede existir ya como empleado. */
  async existeCedula(cedula: string): Promise<boolean> {
    return empleados.some((e) => e.cedula === cedula);
  },

  async save(datos: IEmpleadoForm, id?: number): Promise<IEmpleado> {
    const s = (k: string) => (typeof datos[k] === "string" ? (datos[k] as string) : "");
    if (id) {
      const actual = await empleadoRepository.getById(id);
      const nuevo: IEmpleado = {
        ...actual,
        nombres: s("nombres") || actual.nombres,
        apellidos: s("apellidos") || actual.apellidos,
        nombre: `${s("nombres") || actual.nombres} ${s("apellidos") || actual.apellidos}`,
        cargo: s("cargo") || actual.cargo,
        unidad: s("unidad") || actual.unidad,
        area: s("area") || actual.area,
        celular: s("celular") || actual.celular,
        correo: s("correo") || actual.correo,
      };
      empleados = empleados.map((e) => (e.id === id ? nuevo : e));
      return nuevo;
    }
    if (await empleadoRepository.existeCedula(s("cedula"))) {
      throw new ServerApiError({ message: "Ya existe un empleado con esta identificación.", status: 409 });
    }
    const base = empleados[0]!;
    const nuevo: IEmpleado = {
      ...base,
      id: Math.max(...empleados.map((e) => e.id)) + 1,
      cedula: s("cedula"),
      nombres: s("nombres"),
      apellidos: s("apellidos"),
      nombre: `${s("nombres")} ${s("apellidos")}`,
      cargo: s("cargo"),
      unidad: s("unidad") || base.unidad,
      area: s("area") || base.area,
      tipoEmpleado: (s("tipoEmpleado") as IEmpleado["tipoEmpleado"]) || "Planta",
      fechaIngreso: new Date().toISOString().slice(0, 10),
      estado: "Activo",
    };
    empleados = [nuevo, ...empleados];
    return nuevo;
  },
};
