import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { AUTORIZACIONES, ENTEROS, ENTEROS_SALUD, SI_NO, SI_NO_SALUD, TEXTOS, TEXTOS_SALUD } from "./detalle";
import { escribirLugar, leerLugar } from "./lugares";
import type { EstadoAspirante, IAspirante, IAspiranteForm, IExperienciaAspirante } from "./types";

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

const ADMIN = "/catalogs/social-security-administrators";
const siNo = (v: unknown) => (v === true ? "Sí" : v === false ? "No" : "");
const id = (v: unknown) => (/^\s*\d+\s*$/.test(txt(v)) ? Number(txt(v)) : null);

const autorizado = (v: unknown) => ["1", "S"].includes(txt(v).trim().toUpperCase());

type Mapa = Record<string, string>;
/** Columnas de perseo -> campos del formulario. */
const leer = (origen: Dto, mapa: Mapa, como: (v: unknown) => string | boolean) => Object.fromEntries(Object.entries(mapa).map(([campo, columna]) => [campo, como(origen[columna])]));
/** Campos del formulario -> columnas de perseo; lo que el formulario no envía se conserva. */
function escribir(destino: Dto, f: IAspiranteForm, mapa: Mapa, como: (v: string, campo: string) => unknown) {
  for (const [campo, columna] of Object.entries(mapa)) {
    const v = (f as unknown as Dto)[campo];
    if (v !== undefined) destino[columna] = como(txt(v), campo);
  }
}
const entero = (v: string, campo: string) => {
  if (!v.trim()) return null;
  if (!/^\d{1,9}$/.test(v.trim())) throw new ServerApiError({ status: 422, message: `Escriba un número entero en ${campo === "edad" ? "la edad" : campo === "cigarrillos" ? "los cigarrillos al día" : "el parentesco"}.` });
  return Number(v);
};

/** DANE con ceros (63 y 001). Si no cambió, se deja escrito como estaba. */
const codigoDane = (valor: number, digitos: number, previo: unknown) => (id(previo) === valor ? previo : String(valor).padStart(digitos, "0"));

/** IdEps / IdFondoPension guardan el Id del PHP (legacy_id de la administradora), igual que los datos migrados. */
async function nombreAdministradora(tipo: "EPS" | "AFP", codigo: unknown): Promise<string> {
  if (codigo === null || codigo === undefined) return "";
  const x = (await listaCruda(ADMIN)).find((a) => a.administrator_type === tipo && a.legacy_id === codigo);
  return txt(x?.name) || `Código ${txt(codigo)}`;
}
async function codigoAdministradora(tipo: "EPS" | "AFP", nombre: string, previo: unknown): Promise<unknown> {
  if (!nombre) return null;
  if (nombre === `Código ${txt(previo)}`) return previo;
  const x = (await listaCruda(ADMIN)).find((a) => a.administrator_type === tipo && a.name === nombre);
  if (x?.legacy_id === null || x?.legacy_id === undefined) {
    throw new ServerApiError({ message: `${tipo} "${nombre}" no tiene código del sistema anterior; no se puede guardar en el aspirante.`, status: 400 });
  }
  return x.legacy_id;
}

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

/** Lugares de nacimiento y expedición y fecha de expedición: no vienen en el listado. */
async function aLugares(a: Dto): Promise<Pick<IAspirante, "lugarNacimiento" | "lugarExpedicion" | "fechaExpedicion">> {
  const p = (a.profile ?? {}) as Dto;
  const [lugarNacimiento, lugarExpedicion] = await Promise.all([
    leerLugar(p.birth_department_code, p.birth_city_code),
    leerLugar(p.expedition_department_code, p.expedition_city_code),
  ]);
  return { lugarNacimiento, lugarExpedicion, fechaExpedicion: txt(p.expedition_date).slice(0, 10) };
}

/** Ficha completa: el listado no trae perfil, salud ni experiencia. */
async function aFicha(a: Dto): Promise<IAspirante> {
  const p = (a.profile ?? {}) as Dto;
  const salud = (a.health ?? {}) as Dto;
  const [eps, afp] = await Promise.all([nombreAdministradora("EPS", p.eps_id), nombreAdministradora("AFP", p.pension_fund_id)]);
  return {
    ...aAspirante(a),
    ...(await aLugares(a)),
    ...leer(p, TEXTOS, txt),
    ...leer(p, ENTEROS, txt),
    ...leer(p, SI_NO, siNo),
    ...leer(p, AUTORIZACIONES, autorizado),
    ...leer(salud, TEXTOS_SALUD, txt),
    ...leer(salud, ENTEROS_SALUD, txt),
    ...leer(salud, SI_NO_SALUD, siNo),
    departamentoId: id(p.department_code),
    ciudadId: id(p.city_code),
    nivelAcademico: txt(p.academic_level),
    titulacion: txt(p.last_degree),
    tarjetaProfesional: txt(p.professional_card_number),
    estudiosActuales: txt(p.current_studies),
    ofimatica: txt(p.office_tools_level),
    eps,
    afp,
    deporte: siNo(p.practices_sport),
    autoriza: autorizado(p.data_processing_authorization),
    inhabilidades: txt(p.disqualification_check_note),
    experiencias: ((a.work_experiences ?? []) as Dto[])
      .map((x) => ({
        posicion: Number(x.position),
        empresa: txt(x.company_name),
        cargo: txt(x.job_title),
        ingreso: txt(x.start_date).slice(0, 10),
        retiro: txt(x.end_date).slice(0, 10),
        motivo: txt(x.retirement_reason),
        jefe: txt(x.supervisor_name),
        telefono: txt(x.supervisor_phone),
        funciones: txt(x.functions),
      }))
      .sort((x, y) => x.posicion - y.posicion),
    saludVisible: a.health_visible === true,
    fuma: siNo(salud.smokes),
    enfermedad: txt(salud.diagnosed_disease),
  };
}

const aExperiencia = (x: IExperienciaAspirante) => ({
  position: x.posicion,
  company_name: nulo(x.empresa),
  job_title: nulo(x.cargo),
  start_date: nulo(x.ingreso),
  end_date: nulo(x.retiro),
  functions: nulo(x.funciones),
  retirement_reason: nulo(x.motivo),
  supervisor_name: nulo(x.jefe),
  supervisor_phone: nulo(x.telefono),
});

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
    return aFicha(await perseoFetch.get<Dto>(`/payroll/applicants/${id}`));
  },
  async aprobadoPorCedula(cedula: string): Promise<IAspirante | null> {
    try {
      return await aFicha(await perseoFetch.get<Dto>("/payroll/applicants/approved", { params: { document_number: cedula } }));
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
    if (f.ciudadId !== undefined) {
      const completa = f.departamentoId != null && f.ciudadId != null;
      perfil.department_code = completa ? codigoDane(f.departamentoId!, 2, perfil.department_code) : null;
      perfil.city_code = completa ? codigoDane(f.ciudadId!, 3, perfil.city_code) : null;
    }
    if (f.lugarNacimiento !== undefined)
      [perfil.birth_department_code, perfil.birth_city_code] = await escribirLugar("ciudad de nacimiento", f.lugarNacimiento, [perfil.birth_department_code, perfil.birth_city_code]);
    if (f.lugarExpedicion !== undefined)
      [perfil.expedition_department_code, perfil.expedition_city_code] = await escribirLugar("ciudad de expedición", f.lugarExpedicion, [perfil.expedition_department_code, perfil.expedition_city_code]);
    if (f.fechaExpedicion !== undefined) perfil.expedition_date = nulo(f.fechaExpedicion);
    if (f.nivelAcademico !== undefined) perfil.academic_level = nulo(f.nivelAcademico);
    if (f.titulacion !== undefined) perfil.last_degree = nulo(f.titulacion);
    if (f.tarjetaProfesional !== undefined) perfil.professional_card_number = nulo(f.tarjetaProfesional);
    if (f.estudiosActuales !== undefined) perfil.current_studies = nulo(f.estudiosActuales);
    if (f.ofimatica !== undefined) perfil.office_tools_level = nulo(f.ofimatica);
    escribir(perfil, f, TEXTOS, nulo);
    escribir(perfil, f, ENTEROS, entero);
    escribir(perfil, f, SI_NO, (v) => v === "Sí");
    escribir(perfil, f, AUTORIZACIONES, (v) => (v === "true" ? "1" : "0"));
    if (f.eps !== undefined) perfil.eps_id = await codigoAdministradora("EPS", f.eps, perfil.eps_id);
    if (f.afp !== undefined) perfil.pension_fund_id = await codigoAdministradora("AFP", f.afp, perfil.pension_fund_id);
    if (f.deporte !== undefined) perfil.practices_sport = f.deporte === "Sí";
    // AutorizoTratamientoDatos: el PHP guarda 1 o 0.
    if (f.autoriza !== undefined) perfil.data_processing_authorization = f.autoriza ? "1" : "0";
    if (f.inhabilidades !== undefined) perfil.disqualification_check_note = nulo(f.inhabilidades);
    const salud = { ...((previo?.health ?? {}) as Dto) };
    if (f.fuma !== undefined) salud.smokes = f.fuma === "Sí";
    escribir(salud, f, TEXTOS_SALUD, nulo);
    escribir(salud, f, ENTEROS_SALUD, entero);
    escribir(salud, f, SI_NO_SALUD, (v) => v === "Sí");
    if (f.enfermedad !== undefined) salud.diagnosed_disease = nulo(f.enfermedad);
    const cuerpo = {
      // Vacío en el formulario: el servidor responde que es obligatorio, en vez de guardarlo como cédula.
      document_type: f.tipoDocumento === undefined ? "CC" : nulo(f.tipoDocumento),
      document_number: f.cedula,
      first_name: f.nombre1 ?? "",
      second_name: nulo(f.nombre2),
      first_last_name: f.apellido1 ?? "",
      second_last_name: nulo(f.apellido2),
      sex: f.sexo ?? "",
      birth_date: nulo(f.fechaNacimiento),
      mobile_phone: nulo(f.celular),
      profile: perfil,
      // Lo que la pantalla no muestra (sangre, alcohol, antecedentes familiares…) se reenvía como estaba.
      health: Object.keys(salud).length ? salud : null,
      work_experiences: f.experiencias ? f.experiencias.map(aExperiencia) : (previo?.work_experiences ?? []),
    };
    const r = f.id ? await perseoFetch.put<Dto>(`/payroll/applicants/${f.id}`, cuerpo) : await perseoFetch.post<Dto>("/payroll/applicants", cuerpo);
    return aFicha(r);
  },
  async eliminar(id: number): Promise<void> {
    await perseoFetch.delete(`/payroll/applicants/${id}`);
  },
};
