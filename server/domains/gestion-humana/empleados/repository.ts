import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { ANTECEDENTES, ESTUDIOS, HABITOS, PERSONAS_A_CARGO, PROFESIONES, TALLAS } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { empleadoPerseo } from "./perseo";
import { CAMPOS_RESUMEN, recortarEmpleados, type IEmpleadoResumen } from "./lista";
import type { IEmpleado, IEmpleadoForm, IFiltroEmpleados, IHojaVida } from "./types";

/**
 * Empleados. Con PERSEO_DEMO=true usa datos de ejemplo en memoria; si no, delega en perseo.ts
 * (perseo_java + access_control). Pantallas, queries y actions no cambian.
 */
let empleados: IEmpleado[] = [...EMPLEADOS];

const noEncontrado = (id: number | string) => new ServerApiError({ message: `No existe el empleado ${id}.`, status: 404 });

const profesionesDemo = new Map<number, string[]>();

export const empleadoRepository = {
  async guardarProfesiones(empleadoId: number, codigos: string[]): Promise<string[]> {
    const limpios = [...new Set(codigos.map((c) => c.trim()).filter(Boolean))];
    if (limpios.length > 50) throw new ServerApiError({ message: "Se permiten maximo 50 profesiones por empleado", status: 400 });
    if (limpios.some((c) => c.length > 5)) throw new ServerApiError({ message: "El codigo de profesion admite maximo 5 caracteres", status: 400 });
    if (!modoDemo()) return empleadoPerseo.guardarProfesiones(empleadoId, limpios);
    profesionesDemo.set(empleadoId, limpios);
    return limpios;
  },
  /** Lista liviana para buscadores y selectores de funcionario (ver empleadoPerseo.resumen). */
  async resumen(): Promise<IEmpleadoResumen[]> {
    if (!modoDemo()) return empleadoPerseo.resumen();
    return recortarEmpleados(empleados, CAMPOS_RESUMEN);
  },
  async list(f: IFiltroEmpleados = {}): Promise<IEmpleado[]> {
    const fuente = modoDemo() ? empleados : await empleadoPerseo.list();
    return fuente.filter(
      (e) =>
        (!f.estado || e.estado === f.estado) &&
        (!f.unidad || e.unidad === f.unidad) &&
        (!f.area || e.area === f.area) &&
        (!f.centro || e.centro.startsWith(f.centro)) &&
        (!f.tipo || e.tipoEmpleado === f.tipo),
    );
  },

  async getById(id: number): Promise<IEmpleado> {
    if (!modoDemo()) return empleadoPerseo.getById(id);
    const e = empleados.find((x) => x.id === id);
    if (!e) throw noEncontrado(id);
    return e;
  },

  /** Hoja de vida completa: empleado + satélites (personas a cargo, estudios, hábitos, tallas). */
  async getHojaVida(id: number): Promise<IHojaVida> {
    if (!modoDemo()) return empleadoPerseo.getHojaVida(id);
    const empleado = await empleadoRepository.getById(id);
    return {
      empleado,
      personasACargo: PERSONAS_A_CARGO,
      estudios: ESTUDIOS,
      profesiones: profesionesDemo.get(id) ?? PROFESIONES,
      habitos: HABITOS,
      antecedentes: ANTECEDENTES,
      tallas: TALLAS,
    };
  },

  /** validarCampoLlave del PHP: la cédula no puede existir ya como empleado. */
  async existeCedula(cedula: string): Promise<boolean> {
    if (!modoDemo()) return empleadoPerseo.existeCedula(cedula);
    return empleados.some((e) => e.cedula === cedula);
  },

  async save(datos: IEmpleadoForm, id?: number): Promise<IEmpleado> {
    if (!modoDemo()) return empleadoPerseo.save(datos, id);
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
