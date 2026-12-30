import "server-only";

import { ACTUALIZACIONES, ESTUDIOS_PENDIENTES, propuestaDemo } from "@/server/demo/gestion-humana";
import { modoDemo } from "@/server/lib/fuente-datos";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { nombreEstadoCivil } from "../empleados/identidad-catalogos";
import { empleadoRepository } from "../empleados/repository";
import type { IEmpleado } from "../empleados/types";
import { actualizacionPerseo as api } from "./perseo";
import type { IActualizacion, ICambioDato, IDetalleActualizacion, IEstudioPendiente } from "./types";

let pendientes: IActualizacion[] = [...ACTUALIZACIONES];
let estudios: IEstudioPendiente[] = [...ESTUDIOS_PENDIENTES];

const SI_NO: Record<string, string> = { S: "Sí", N: "No", "1": "Sí", "0": "No" };
const sn = (v: unknown) => SI_NO[txt(v).trim().toUpperCase()] ?? txt(v);
const f10 = (v: unknown) => txt(v).slice(0, 10);

/**
 * Campos de la propuesta (DataUpdate de perseo_java) y su valor en la hoja de vida actual, cuando
 * la hoja de vida lo tiene. Lo que no está en la hoja de vida se muestra solo como propuesto.
 */
function comparar(p: Dto, e: IEmpleado | null): ICambioDato[] {
  const fm = e?.formulario ?? {};
  const filas: [string, string, string | undefined][] = [
    ["Nombres", [p.first_name, p.second_name].map(txt).filter(Boolean).join(" "), e?.nombres],
    ["Apellidos", [p.first_last_name, p.second_last_name].map(txt).filter(Boolean).join(" "), e?.apellidos],
    ["Fecha de nacimiento", f10(p.birth_date), e?.fechaNacimiento],
    ["Ciudad de nacimiento (código)", txt(p.birth_city_code), undefined],
    ["Sexo", txt(p.sex), e?.sexo],
    ["Estado civil", txt(p.marital_status), e?.estadoCivil],
    ["RH", txt(p.blood_type), fm.rh],
    ["Libreta militar", [p.military_card, p.military_card_class, p.military_district].map(txt).filter(Boolean).join(" · "), undefined],
    ["Dirección", txt(p.address), fm.direccion],
    ["Barrio", txt(p.neighborhood), fm.barrio],
    ["Sector", txt(p.sector), undefined],
    ["Ciudad de residencia (código)", txt(p.residence_city_code), undefined],
    ["Estrato", txt(p.stratum), fm.estrato],
    ["Correo", txt(p.email), e?.correo],
    ["Teléfono fijo", txt(p.home_phone), undefined],
    ["Celular", txt(p.mobile_phone), e?.celular],
    ["Vivienda propia", sn(p.owns_house), fm.vivienda],
    ["Carro", sn(p.owns_car), fm.carro],
    ["Moto", sn(p.owns_motorcycle), fm.moto],
    ["Contacto de emergencia", [p.contact_name, p.contact_phone, p.contact_kinship_code].map(txt).filter(Boolean).join(" · "), undefined],
    ["Peso (kg)", txt(p.weight), undefined],
    ["Estatura", txt(p.height), undefined],
    ["IMC", txt(p.bmi), undefined],
    ["Tiene personas a cargo", sn(p.has_dependents), undefined],
    ["Registró estudios", sn(p.has_studies), undefined],
    ["Registró hábitos", sn(p.has_habits), undefined],
  ];
  return filas.filter(([, nuevo]) => nuevo !== "").map(([campo, nuevo, actual]) => ({ campo, nuevo, actual: actual ?? "—" }));
}

/**
 * Actualización de datos que propone el empleado. Talento humano la aplica en la hoja de vida
 * (editor existente) y la marca como aplicada; los estudios se aprueban aparte.
 */
export const actualizacionRepository = {
  async list(): Promise<IActualizacion[]> {
    return modoDemo() ? pendientes : api.pendientes();
  },
  async estudios(): Promise<IEstudioPendiente[]> {
    return modoDemo() ? estudios : api.estudios();
  },
  async detalle(id: number, cedula: string): Promise<IDetalleActualizacion> {
    const propuesta = modoDemo() ? propuestaDemo(cedula) : await api.propuesta(cedula);
    if (!propuesta) throw new ServerApiError({ message: "Datos ya actualizados", status: 400 });
    const empleadoId = propuesta.employee_id === null || propuesta.employee_id === undefined ? null : Number(propuesta.employee_id);
    const actual = empleadoId ? await empleadoRepository.getById(empleadoId).catch(() => null) : null;
    return {
      id: Number(propuesta.id ?? id),
      empleadoId,
      cedula,
      nombre: actual?.nombre ?? [propuesta.first_name, propuesta.first_last_name].map(txt).join(" "),
      fecha: txt(propuesta.modified_at),
      cambios: comparar({ ...propuesta, marital_status: await nombreEstadoCivil(propuesta.marital_status) }, actual),
    };
  },
  async marcarAplicada(id: number): Promise<void> {
    if (!modoDemo()) return api.marcarAplicada(id);
    if (!pendientes.some((x) => x.id === id)) throw new ServerApiError({ message: "La solicitud no existe.", status: 404 });
    pendientes = pendientes.filter((x) => x.id !== id);
  },
  async aprobarEstudio(empleadoId: number, estudioId: number): Promise<void> {
    if (!modoDemo()) return api.aprobarEstudio(empleadoId, estudioId);
    estudios = estudios.filter((x) => x.estudioId !== estudioId);
  },
};
