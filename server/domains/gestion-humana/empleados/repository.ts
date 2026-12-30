import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { ANTECEDENTES, HABITOS, TALLAS } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getMunicipios } from "@/server/domains/servicios/viaticos";
import { erroresConyuge, erroresEstudio, erroresPersonaACargo, type Errores } from "@/modules/gestion-humana/empleados/utils/reglas-familia";
import { empleadoPerseo } from "./perseo";
import { getTiposDocumento } from "./identidad-catalogos";
import { familiaPerseo } from "./familia";
import { conNombre } from "./profesiones";
import { OPCIONES_DEMO, familiaDemo } from "./familia-demo";
import { CAMPOS_RESUMEN, recortarEmpleados, type IEmpleadoResumen } from "./lista";
import type {
  IConyugeForm, IDetalleHojaVida, IEmpleado, IEmpleadoForm, IEstudioForm, IFiltroEmpleados, IHojaVida, IOpcionesHojaVida, IPersonaACargoForm, IResultadoFamilia,
} from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Empleados. Con PERSEO_DEMO=true usa datos de ejemplo en memoria; si no, delega en perseo.ts
 * (perseo_java + access_control). Pantallas, queries y actions no cambian.
 */
let empleados: IEmpleado[] = [...EMPLEADOS];

const noEncontrado = (id: number | string) => new ServerApiError({ message: `No existe el empleado ${id}.`, status: 404 });

/** Detalle ficticio de la hoja de vida: solo con PERSEO_DEMO=true (la pantalla lo marca como "Datos de ejemplo"). */
const DETALLE_DEMO: IDetalleHojaVida = {
  fechaExpedicion: "2005-04-18", ciudadExpedicion: "Armenia", vencimiento: "", ciudadNacimiento: "Armenia", rh: "O+",
  libretaMilitar: "", cabezaFamilia: "No", ocupacionPareja: "", direccion: "Calle 21 # 14-35", barrio: "La Castellana", ciudad: "Armenia",
  estrato: "3", sector: "Urbano", vivienda: "Sí", carro: "No", moto: "Sí", subtipoCotizante: "00", tipoCuenta: "Ahorros",
  claseRiesgo: "1",
  contactos: [{ nombre: "Rosa Elena Ejemplo", telefono: "310 440 1208", parentesco: "Madre" }],
  conyuge: null,
};

const profesionesDemo = new Map<number, string[]>();
const fotosDemo = new Map<number, string>();

/** La pantalla ya revisa lo mismo; aquí se protege la acción del servidor. */
const exigir = (errores: Errores) => {
  const [campo, mensaje] = Object.entries(errores)[0] ?? [];
  if (campo) throw new ServerApiError({ message: `Revise el campo ${campo}: ${mensaje}`, status: 400 });
};

export const empleadoRepository = {
  /** Listas de los formularios de familia y estudios. */
  async opcionesHojaVida(): Promise<IOpcionesHojaVida> {
    const [opciones, tiposDocumento] = await Promise.all([modoDemo() ? OPCIONES_DEMO : familiaPerseo.opciones(), getTiposDocumento()]);
    return { ...opciones, tiposDocumento };
  },
  async guardarPersonaACargo(empleadoId: number, d: IPersonaACargoForm, id?: number): Promise<IResultadoFamilia> {
    exigir(erroresPersonaACargo(d));
    if (!modoDemo()) return familiaPerseo.guardarPersonaACargo(empleadoId, d, id);
    familiaDemo.guardarPersonaACargo(d, id);
    return {};
  },
  async guardarConyuge(empleadoId: number, d: IConyugeForm, id?: number): Promise<IResultadoFamilia> {
    exigir(erroresConyuge(d));
    if (!modoDemo()) return familiaPerseo.guardarConyuge(empleadoId, d, id);
    familiaDemo.guardarConyuge(d, id);
    return {};
  },
  async guardarEstudio(empleadoId: number, d: IEstudioForm, id?: number): Promise<IResultadoFamilia> {
    if (!modoDemo()) {
      const guardado = await familiaPerseo.lugarEstudio(empleadoId, id);
      exigir(erroresEstudio(d, Boolean(guardado[1])));
      return familiaPerseo.guardarEstudio(empleadoId, d, id, guardado);
    }
    exigir(erroresEstudio(d));
    familiaDemo.guardarEstudio(d, (await getMunicipios(Number(d.departamento))).find((m) => String(m.id) === d.ciudad)?.nombre ?? "", id);
    return {};
  },
  /** Como en el PHP, no se borra: queda con estado inactivo. */
  async inactivarFamiliar(empleadoId: number, recurso: "dependents" | "spouses" | "education", id: number): Promise<void> {
    if (!modoDemo()) return familiaPerseo.inactivar(empleadoId, recurso, id);
    familiaDemo.inactivar(recurso, id);
  },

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
      detalle: { ...DETALLE_DEMO, conyuge: familiaDemo.conyuge() },
      personasACargo: familiaDemo.personas(),
      estudios: familiaDemo.estudios(),
      profesiones: await conNombre(profesionesDemo.get(id) ?? ["22210"]),
      habitos: HABITOS,
      antecedentes: ANTECEDENTES,
      tallas: TALLAS,
    };
  },

  /** Foto de la persona; null si no tiene. */
  async foto(id: number): Promise<string | null> {
    if (!modoDemo()) return empleadoPerseo.foto(id);
    return fotosDemo.get(id) ?? null;
  },

  /** El formato (JPG o PNG) y el máximo de 1 MB los valida access_control por el contenido. */
  async guardarFoto(id: number, archivo: File): Promise<void> {
    if (!modoDemo()) return empleadoPerseo.guardarFoto(id, archivo);
    fotosDemo.set(id, `data:${archivo.type};base64,${Buffer.from(await archivo.arrayBuffer()).toString("base64")}`);
  },

  /** Capacidad_droguerias del PHP: cupo de crédito disponible; null si no se puede consultar. */
  async capacidadCredito(id: number): Promise<number | null> {
    if (!modoDemo()) return empleadoPerseo.capacidadCredito(id);
    return Math.round((await empleadoRepository.getById(id)).salario * 0.15);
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
      fechaIngreso: hoyColombia(),
      estado: "Activo",
    };
    empleados = [nuevo, ...empleados];
    return nuevo;
  },
};
