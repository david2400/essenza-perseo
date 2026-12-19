import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { EstadoAspirante, IAspirante, IAspiranteForm } from "./types";

/**
 * Aspirantes contra `/api/payroll/applicants` (HojaVidaAspirante del PHP).
 * Estados del backend: APPLICANT (aspirante), APPROVED (aprobado), HIRED (contratado al crear el empleado).
 */
const ESTADO: Record<string, EstadoAspirante> = { APPLICANT: "Nuevo", APPROVED: "Aprobado", HIRED: "Contratado" };
const ESTADO_CIVIL: Record<string, string> = { S: "Soltero(a)", C: "Casado(a)", U: "Unión libre", D: "Divorciado(a)", V: "Viudo(a)" };
const unir = (...p: unknown[]) => p.map(txt).filter((x) => x.trim()).join(" ");
const nulo = (v: string | undefined) => (v ? v : null);
/** El listado pagina de a 50 por defecto; se piden páginas de 200 hasta completar el total. */
const TAM = 200;

function aAspirante(a: Dto): IAspirante {
  const perfil = (a.profile ?? {}) as Dto;
  return {
    id: a.id as number,
    nombre: txt(a.full_name) || unir(a.first_name, a.second_name, a.first_last_name, a.second_last_name),
    nombre1: txt(a.first_name),
    nombre2: txt(a.second_name),
    apellido1: txt(a.first_last_name),
    apellido2: txt(a.second_last_name),
    cedula: txt(a.document_number),
    tipoDocumento: txt(a.document_type) || undefined,
    sexo: txt(a.sex) || undefined,
    celular: txt(a.mobile_phone),
    correo: txt(a.email ?? perfil.email),
    vacante: txt(a.vacancy ?? perfil.vacancy),
    fechaNacimiento: txt(a.birth_date).slice(0, 10),
    psicologo: txt(perfil.process_psychologist),
    direccion: txt(perfil.address) || undefined,
    estadoCivil: ESTADO_CIVIL[txt(perfil.civil_status)] || undefined,
    estado: ESTADO[txt(a.hiring_status)] ?? "Nuevo",
    fechaRegistro: txt(a.created_at).slice(0, 10),
  };
}

export const aspirantePerseo = {
  async list(): Promise<IAspirante[]> {
    const items: Dto[] = [];
    for (let page = 0; ; page++) {
      const r = await perseoFetch.get<{ items: Dto[]; total: number }>("/payroll/applicants", { params: { page, size: TAM } });
      items.push(...r.items);
      if (items.length >= r.total || r.items.length === 0) break;
    }
    return items.map(aAspirante);
  },
  async getById(id: number): Promise<IAspirante> {
    return aAspirante(await perseoFetch.get<Dto>(`/payroll/applicants/${id}`));
  },
  async aprobadoPorCedula(cedula: string): Promise<IAspirante | null> {
    try {
      return aAspirante(await perseoFetch.get<Dto>("/payroll/applicants/approved", { params: { document_number: cedula } }));
    } catch (error) {
      if (error instanceof ServerApiError && error.status === 404) return null;
      throw error;
    }
  },
  async cambiarEstado(id: number, estado: EstadoAspirante): Promise<IAspirante> {
    // El backend (como el PHP) solo aprueba; la contratación ocurre al crear la hoja de vida del empleado.
    if (estado !== "Aprobado") {
      throw new ServerApiError({ message: `El estado "${estado}" no existe en el sistema; solo se puede aprobar al aspirante.`, status: 400 });
    }
    return aAspirante(await perseoFetch.post<Dto>(`/payroll/applicants/${id}/approve`));
  },
  async guardar(f: IAspiranteForm): Promise<IAspirante> {
    const previo = f.id ? await perseoFetch.get<Dto>(`/payroll/applicants/${f.id}`) : null;
    const perfil = { ...((previo?.profile ?? {}) as Dto) };
    perfil.vacancy = nulo(f.vacante);
    perfil.email = nulo(f.correo);
    perfil.process_psychologist = nulo(f.psicologo);
    if (f.direccion !== undefined) perfil.address = nulo(f.direccion);
    if (f.estadoCivil !== undefined) perfil.civil_status = Object.entries(ESTADO_CIVIL).find(([, v]) => v === f.estadoCivil)?.[0] ?? null;
    const cuerpo = {
      document_type: f.tipoDocumento || "CC",
      document_number: f.cedula,
      first_name: f.nombre1 ?? "",
      second_name: nulo(f.nombre2),
      first_last_name: f.apellido1 ?? "",
      second_last_name: nulo(f.apellido2),
      sex: f.sexo ?? "",
      birth_date: nulo(f.fechaNacimiento),
      mobile_phone: nulo(f.celular),
      profile: perfil,
      // Salud y experiencia: se reenvían sin cambios hasta que la pantalla las edite.
      health: previo?.health ?? null,
      work_experiences: previo?.work_experiences ?? [],
    };
    const r = f.id ? await perseoFetch.put<Dto>(`/payroll/applicants/${f.id}`, cuerpo) : await perseoFetch.post<Dto>("/payroll/applicants", cuerpo);
    return aAspirante(r);
  },
  async eliminar(id: number): Promise<void> {
    await perseoFetch.delete(`/payroll/applicants/${id}`);
  },
};
