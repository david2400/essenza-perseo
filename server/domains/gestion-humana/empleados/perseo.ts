import "server-only";

import { cache } from "react";
import { accessControlFetch, perseoFetch } from "@/server/lib/server-fetch";
import { idDe, indiceDe, listaCruda, nombreDe, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { clientesPorId } from "@/server/lib/personas";
import type { IEmpleadoResumen } from "./lista";
import type { IAntecedente, IEmpleado, IEmpleadoForm, IEstudio, IHabito, IHojaVida, IPersonaACargo } from "./types";

/**
 * Empleados contra perseo_java + access_control.
 *
 * - Vínculo laboral: `GET /api/payroll/employees` (EmployeeLink) y la hoja de vida completa en
 *   `/api/payroll/employees/files/{id}` (datos personales, afiliaciones, contrato externo, profesiones).
 * - Nombres, documento y sexo viven en access_control (`/api/access_control/clients`, id_client =
 *   external_person_ref). perseo_java no los devuelve, por eso el BFF los cruza aquí.
 * - Unidad, área, cargo, centro, jornada y salario vienen del contrato vigente (`/api/payroll/contracts`).
 */

const ESTADO: Record<string, IEmpleado["estado"]> = { ACTIVO: "Activo", INACTIVO: "Inactivo", RETIRADO: "Retirado" };
const TIPO: Record<string, IEmpleado["tipoEmpleado"]> = { INTERNAL: "Planta", EXTERNAL: "Externo", APPRENTICE: "Aprendiz" };
const TIPO_INV: Record<string, string> = { Planta: "INTERNAL", Externo: "EXTERNAL", Aprendiz: "APPRENTICE" };
/** Códigos de EstadoCivil del PHP (HojaVidaAspirante_view: S, C, U, D, V). */
const ESTADO_CIVIL: Record<string, string> = { S: "Soltero(a)", C: "Casado(a)", U: "Unión libre", D: "Divorciado(a)", V: "Viudo(a)" };
const CUENTA: Record<string, string> = { AHORROS: "Ahorros", CORRIENTE: "Corriente" };
/** Tipos de documento de Perseo -> type_id de access_control (AccessControlPersonRegistryAdapter). */
const TIPO_DOC_AC: Record<string, string> = { CC: "CC", CE: "CE", TI: "TI", RC: "RC", NIT: "NI", PEP: "PE", PASAPORTE: "PA", PPT: "PT" };
const ADMIN = "/catalogs/social-security-administrators";
const AFILIACIONES = { eps: "EPS", afp: "AFP", cesantias: "SEVERANCE_FUND", caja: "CCF", arl: "ARL" } as const;

const inv = (m: Record<string, string>, v: string) => Object.entries(m).find(([, x]) => x === v)?.[0] ?? null;
const siNo = (v: unknown) => (v === true ? "Sí" : v === false ? "No" : "");
const bool = (v: string | boolean | undefined) => (v === "Sí" || v === true ? true : v === "No" || v === false ? false : null);
const nulo = (v: unknown) => (v === "" || v === undefined ? null : v);
const fecha = (v: unknown) => txt(v).slice(0, 10);

interface Cliente {
  id_client: number;
  first_name?: string;
  second_name?: string;
  first_last_name?: string;
  second_last_name?: string;
  type_id?: string;
  card_id?: string;
  sex?: string;
}

/** Personas de access_control indexadas por id_client (una sola consulta por request). */
const clientes = cache(async () => {
  const lista = await accessControlFetch.get<Cliente[]>("/clients");
  return new Map(lista.map((c) => [String(c.id_client), c]));
});
const unir = (...p: (string | undefined)[]) => p.filter((x) => x && x.trim()).join(" ");

/** Contrato que describe la situación actual: el activo o, si no hay, el más reciente no anulado. */
function contratoVigente(contratos: Dto[]): Dto | undefined {
  const validos = contratos.filter((c) => c.status !== "ANULADO" && c.status !== "REEMPLAZADO");
  return validos.find((c) => c.status === "ACTIVO") ?? validos.sort((a, b) => txt(b.start_date).localeCompare(txt(a.start_date)))[0];
}

async function aEmpleado(e: Dto, contrato: Dto | undefined, persona: Cliente | undefined): Promise<IEmpleado> {
  const perfil = (e.labor_profile ?? {}) as Dto;
  const nombres = unir(persona?.first_name, persona?.second_name);
  const apellidos = unir(persona?.first_last_name, persona?.second_last_name);
  const codigoCentro = contrato ? await nombreDe("/catalogs/cost-centers", contrato.cost_center_id, "code") : "";
  const nombreCentro = contrato ? await nombreDe("/catalogs/cost-centers", contrato.cost_center_id) : "";
  return {
    id: e.id as number,
    cedula: txt(e.document_number),
    tipoDocumento: txt(e.document_type) as IEmpleado["tipoDocumento"],
    nombres,
    apellidos,
    nombre: unir(nombres, apellidos) || `Persona ${txt(e.external_person_ref)}`,
    sexo: (persona?.sex === "F" ? "F" : "M") as IEmpleado["sexo"],
    fechaNacimiento: "",
    ciudad: "",
    correo: "",
    celular: "",
    unidad: contrato ? await nombreDe("/catalogs/business-units", contrato.business_unit_id) : "",
    area: contrato ? await nombreDe("/catalogs/areas", contrato.area_id) : "",
    cargo: contrato ? (await nombreDe("/catalogs/job-positions", contrato.job_position_id)) || txt(contrato.position) : "",
    centro: codigoCentro ? `${codigoCentro} · ${nombreCentro}` : txt(contrato?.cost_center),
    subcentro: contrato ? await nombreDe("/catalogs/sub-cost-centers", contrato.sub_cost_center_id) : "",
    tipoContrato: contrato ? (await nombreDe("/catalogs/contract-types", contrato.contract_type_id)) || txt(contrato.contract_type) : "",
    jornada: contrato ? (await nombreDe("/catalogs/work-schedules", contrato.work_schedule_id)) || txt(contrato.work_schedule) : "",
    fechaIngreso: fecha(e.hire_date),
    fechaFinContrato: contrato?.end_date ? fecha(contrato.end_date) : null,
    salario: Number(contrato?.salary ?? 0),
    estado: ESTADO[txt(e.status)] ?? "Inactivo",
    eps: "",
    afp: "",
    cesantias: "",
    arl: "",
    riesgoArl: 0,
    caja: "",
    banco: txt((await indiceDe("/catalogs/banks", "code")).get(e.bank_code)?.name),
    cuenta: txt(e.bank_account_number),
    tipoEmpleado: TIPO[txt(perfil.employee_type)] ?? "Planta",
    estadoCivil: "",
    centroTrabajo: await nombreDe("/catalogs/work-centers", e.work_center_id, "description"),
  };
}

const enteros = (r: Dto[]) => new Map<number, Dto[]>(r.reduce((m, c) => m.set(c.employee_id as number, [...(m.get(c.employee_id as number) ?? []), c]), new Map<number, Dto[]>()));

interface PaginaResumen {
  items: Dto[];
  page: number;
  size: number;
  total: number;
}

const TAMANO_RESUMEN = 200; // máximo de /payroll/employees/summary
function aResumen(e: Dto, persona: Cliente | undefined): IEmpleadoResumen {
  const c = (e.contract ?? null) as Dto | null;
  const nombre = unir(persona?.first_name, persona?.second_name, persona?.first_last_name, persona?.second_last_name);
  return {
    id: e.id as number,
    cedula: txt(e.document_number),
    tipoDocumento: txt(e.document_type) as IEmpleado["tipoDocumento"],
    nombre: nombre || `Persona ${txt(e.external_person_ref)}`,
    estado: ESTADO[txt(e.status)] ?? "Inactivo",
    cargo: txt(c?.job_position),
    tipoContrato: txt(c?.contract_type),
    fechaIngreso: fecha(e.hire_date),
    salario: Number(c?.salary ?? 0),
    unidad: txt(c?.business_unit),
    eps: txt(c?.eps),
    arl: txt(c?.arl),
  };
}

export const empleadoPerseo = {
  /**
   * Lista liviana para buscadores y selectores: GET /payroll/employees/summary (paginado, ya
   * con el contrato vigente, EPS y ARL) + GET /clients?ids= solo de esas personas. Reemplaza el
   * cruce de /payroll/employees + /payroll/contracts + todas las personas de access_control +
   * catálogos. Si perseo_java aún no tiene el endpoint, cae a la lista completa de siempre.
   */
  async resumen(): Promise<IEmpleadoResumen[]> {
    let items: Dto[];
    try {
      items = [];
      for (let page = 0; ; page++) {
        const r = await perseoFetch.get<PaginaResumen>("/payroll/employees/summary", { params: { page, size: TAMANO_RESUMEN } });
        items.push(...r.items);
        if (r.items.length < TAMANO_RESUMEN || items.length >= r.total) break;
      }
    } catch (error) {
      if (!(error instanceof ServerApiError) || error.status === 401 || error.status === 403) throw error;
      console.warn(`[empleados] /payroll/employees/summary no disponible (${error.status}); se usa la lista completa.`);
      return (await empleadoPerseo.list()).map((x) => ({
        id: x.id, cedula: x.cedula, tipoDocumento: x.tipoDocumento, nombre: x.nombre, estado: x.estado, cargo: x.cargo,
        tipoContrato: x.tipoContrato, fechaIngreso: x.fechaIngreso, salario: x.salario, unidad: x.unidad, eps: x.eps, arl: x.arl,
      }));
    }
    const personas = await clientesPorId(items.map((e) => txt(e.external_person_ref)));
    return items.map((e) => aResumen(e, personas.get(txt(e.external_person_ref))));
  },

  async guardarProfesiones(empleadoId: number, codigos: string[]): Promise<string[]> {
    const r = await perseoFetch.put<{ profession_codes?: string[] }>(`/payroll/employees/${empleadoId}/professions`, { profession_codes: codigos });
    return (r.profession_codes ?? []).map(String);
  },
  async list(): Promise<IEmpleado[]> {
    const [empleados, contratos, personas] = await Promise.all([
      perseoFetch.get<Dto[]>("/payroll/employees"),
      perseoFetch.get<Dto[]>("/payroll/contracts"),
      clientes(),
    ]);
    const porEmpleado = enteros(contratos);
    return Promise.all(
      empleados.map((e) => aEmpleado(e, contratoVigente(porEmpleado.get(e.id as number) ?? []), personas.get(txt(e.external_person_ref)))),
    );
  },

  async getById(id: number): Promise<IEmpleado> {
    const [hoja, contratos] = await Promise.all([
      perseoFetch.get<Dto>(`/payroll/employees/files/${id}`),
      perseoFetch.get<Dto[]>(`/payroll/contracts/employee/${id}`),
    ]);
    const e = hoja.employee as Dto;
    const persona = (await clientes()).get(txt(e.external_person_ref));
    const base = await aEmpleado(e, contratoVigente(contratos), persona);
    const p = (hoja.personal_info ?? {}) as Dto;
    const af = (hoja.affiliations ?? {}) as Record<string, number>;
    const perfil = (e.labor_profile ?? {}) as Dto;
    const ext = (hoja.external_assignment ?? null) as Dto | null;
    const afiliacion = Object.fromEntries(
      await Promise.all(Object.entries(AFILIACIONES).map(async ([campo, tipo]) => [campo, await nombreDe(ADMIN, af[tipo])])),
    ) as Record<keyof typeof AFILIACIONES, string>;
    const centro = txt((await indiceDe("/catalogs/cost-centers", "code")).get(perfil.operation_center_code)?.code);
    return {
      ...base,
      ...afiliacion,
      fechaNacimiento: fecha(p.birth_date),
      celular: txt(p.mobile_phone),
      estadoCivil: ESTADO_CIVIL[txt(p.marital_status)] ?? txt(p.marital_status),
      formulario: {
        cabezaFamilia: siNo(p.head_of_household),
        ocupacionPareja: txt(p.partner_occupation),
        direccion: txt(p.residence_address),
        barrio: txt(p.neighborhood),
        estrato: txt(p.socioeconomic_stratum),
        rh: txt(p.blood_type),
        fechaExpedicion: fecha(p.document_issue_date),
        vencimiento: fecha(p.document_expiration_date),
        vivienda: siNo(p.owns_house),
        carro: siNo(p.owns_car),
        moto: siNo(p.owns_motorcycle),
        empresa: perfil.accounting_company === 1 ? "Comfenalco Quindío" : "",
        centro: centro || txt(perfil.operation_center_code),
        subtipo: txt(perfil.contributor_subtype) || "00",
        puc: txt(perfil.accounting_plan_code),
        tipoCuenta: CUENTA[txt(e.bank_account_type)] ?? "",
        capacidadManual: txt(perfil.pharmacy_credit_limit),
        extInicio: ext ? fecha(ext.start_date) : "",
        extFin: ext ? fecha(ext.end_date) : "",
        extSalario: ext ? txt(ext.salary) : "",
        motivo: ext ? txt(ext.reason) : "",
      },
    };
  },

  async getHojaVida(id: number): Promise<IHojaVida> {
    const [empleado, dependientes, conyuges, estudios, salud, hoja] = await Promise.all([
      empleadoPerseo.getById(id),
      perseoFetch.get<Dto[]>(`/payroll/employees/${id}/dependents`),
      perseoFetch.get<Dto[]>(`/payroll/employees/${id}/spouses`),
      perseoFetch.get<Dto[]>(`/payroll/employees/${id}/education`),
      perseoFetch.get<Dto>(`/payroll/employees/${id}/health-profile`).catch(() => null),
      perseoFetch.get<Dto>(`/payroll/employees/files/${id}`),
    ]);
    const personasACargo: IPersonaACargo[] = [
      ...conyuges.map((c) => ({
        id: c.id as number,
        identificacion: txt(c.document_number),
        nombre: txt(c.full_name),
        sexo: txt(c.sex),
        fechaNacimiento: fecha(c.birth_date),
        ocupacion: txt(c.occupation),
        parentesco: "Cónyuge",
        dependiente: false,
        estado: c.status === "ACTIVE" ? "A" : "I",
      })),
      ...dependientes.map((d) => ({
        id: d.id as number,
        identificacion: txt(d.document_number),
        nombre: txt(d.full_name),
        sexo: txt(d.sex),
        fechaNacimiento: fecha(d.birth_date),
        ocupacion: txt(d.occupation),
        // Código de parentesco del PHP; el catálogo de parentescos aún no está en perseo_java.
        parentesco: txt(d.kinship_code),
        dependiente: true,
        estado: d.status === "ACTIVE" ? "A" : "I",
      })),
    ];
    const listaEstudios: IEstudio[] = await Promise.all(
      estudios.map(async (s) => ({
        id: s.id as number,
        tipo: await nombreDe("/catalogs/education-types", s.education_type_id),
        titulo: txt(s.degree_title),
        institucion: txt(s.institution),
        periodos: Number(s.periods ?? 0),
        finalizado: s.completed === true,
        anio: (s.completion_year as number | null) ?? null,
        ciudad: "",
      })),
    );
    const habitos: IHabito[] = await Promise.all(
      ((salud?.habits ?? []) as Dto[]).map(async (h) => ({
        id: h.habit_type_id as number,
        tipo: txt(h.name),
        calificador: await nombreDe("/catalogs/health-qualifiers", h.qualifier_id),
        opcion: txt(((h.options ?? []) as Dto[]).find((o) => o.id === h.selected_option_id)?.name),
      })),
    );
    const antecedentes: IAntecedente[] = ((salud?.health_history ?? []) as Dto[])
      .filter((a) => a.selected === true)
      .map((a) => ({ id: a.health_history_type_id as number, tipo: a.kind === "F" ? "Familiar" : "Personal", descripcion: txt(a.name) }));
    return {
      empleado,
      personasACargo,
      estudios: listaEstudios,
      profesiones: ((hoja.profession_codes ?? []) as string[]).map(String),
      habitos,
      antecedentes,
      // Tallas de dotación (módulo de uniformes); si el empleado no tiene, queda vacío.
      tallas: ((await perseoFetch.get<Dto>(`/payroll/uniforms/employees/${id}/sizes`).catch(() => null))?.sizes as Dto[] | undefined ?? []).map((t) => ({
        prenda: txt(t.article_type),
        talla: txt(t.size).trim(),
      })),
    };
  },

  async existeCedula(cedula: string, tipo = "CC"): Promise<boolean> {
    try {
      await perseoFetch.get("/payroll/employees/files/by-document", { params: { document_type: tipo, document_number: cedula } });
      return true;
    } catch (error) {
      if (error instanceof ServerApiError && error.status === 404) return false;
      throw error;
    }
  },

  /**
   * Crear / editar la hoja de vida (Empleados_controller::crear / editar).
   * 1. Persona en access_control: se busca por documento; si no existe se registra, si existe se
   *    corrigen nombres y sexo (mismo criterio que RelatedPersonRegistry de perseo_java).
   * 2. Hoja de vida en perseo_java: POST /files (crear) o PUT /files/{id} (editar). Las reglas de
   *    obligatoriedad y mensajes los aplica EmployeeFileRules en el backend.
   */
  async save(d: IEmpleadoForm, id?: number): Promise<IEmpleado> {
    const s = (k: string) => (typeof d[k] === "string" ? (d[k] as string).trim() : "");
    const [primerNombre = "", ...otrosNombres] = s("nombres").split(/\s+/);
    const [primerApellido = "", ...otrosApellidos] = s("apellidos").split(/\s+/);
    const identidad = {
      first_name: primerNombre,
      second_name: otrosNombres.join(" ") || null,
      first_last_name: primerApellido,
      second_last_name: otrosApellidos.join(" ") || null,
      type_id: TIPO_DOC_AC[s("tipoDocumento")] ?? s("tipoDocumento"),
      card_id: s("cedula"),
      sex: s("sexo"),
      gender: s("sexo"),
      status: "ACTIVE",
    };
    let ref: string;
    if (id) {
      const actual = (await perseoFetch.get<Dto>(`/payroll/employees/files/${id}`)).employee as Dto;
      ref = txt(actual.external_person_ref);
      await accessControlFetch.put(`/clients/${ref}`, { id_client: Number(ref), ...identidad });
    } else {
      const existentes = await accessControlFetch.get<Cliente[]>("/clients", { params: { cardId: s("cedula") } });
      const mismo = existentes.find((c) => !c.type_id || c.type_id === identidad.type_id);
      if (mismo) {
        ref = String(mismo.id_client);
        await accessControlFetch.put(`/clients/${ref}`, { id_client: mismo.id_client, ...identidad });
      } else {
        ref = String((await accessControlFetch.post<Cliente>("/clients", identidad)).id_client);
      }
    }

    const externo = s("tipoEmpleado") === "Externo";
    const centro = (await listaCruda("/catalogs/cost-centers")).find((c) => c.code === s("centro"));
    const subcentro = (await listaCruda("/catalogs/sub-cost-centers")).find((x) => x.cost_center_id === centro?.id && x.name === s("subcentro"));
    const afiliaciones: Record<string, number> = {};
    for (const [campo, tipo] of Object.entries(AFILIACIONES)) {
      const admin = (await listaCruda(ADMIN)).find((a) => a.administrator_type === tipo && a.name === s(campo));
      if (admin) afiliaciones[tipo] = admin.id as number;
    }
    const cuerpo = {
      external_person_ref: ref,
      document_type: s("tipoDocumento"),
      document_number: s("cedula"),
      hire_date: id ? undefined : new Date().toISOString().slice(0, 10),
      labor_profile: {
        employee_type: TIPO_INV[s("tipoEmpleado")] ?? "INTERNAL",
        contributor_subtype: nulo(s("subtipo")),
        // Empresa = 1 ("Caja") en Empleados_view.php.
        accounting_company: s("empresa") ? 1 : null,
        operation_center_code: nulo(s("centro")),
        accounting_cost_center_code: subcentro?.legacy_id !== undefined && subcentro?.legacy_id !== null ? txt(subcentro.legacy_id) : null,
        // IdPucAfecta del PHP: código de /api/payroll/accounting-plans.
        accounting_plan_code: /^\d+$/.test(s("puc")) ? Number(s("puc")) : null,
        overtime_enabled: false,
        surcharges_enabled: false,
        five_year_bonus: false,
        pharmacy_credit_limit: s("capacidadManual") ? Number(s("capacidadManual")) : null,
      },
      work_center_id: await idDe("/catalogs/work-centers", s("centroTrabajo"), "description"),
      bank_code: nulo(txt((await listaCruda("/catalogs/banks")).find((b) => b.name === s("banco"))?.code)),
      bank_account_type: nulo(inv(CUENTA, s("tipoCuenta"))),
      bank_account_number: nulo(s("cuenta")),
      affiliations: afiliaciones,
      affiliations_effective_from: id ? undefined : new Date().toISOString().slice(0, 10),
      personal_info: {
        birth_date: nulo(s("fechaNacimiento")),
        document_issue_date: nulo(s("fechaExpedicion")),
        document_expiration_date: nulo(s("vencimiento")),
        marital_status: inv(ESTADO_CIVIL, s("estadoCivil")),
        blood_type: nulo(s("rh")),
        residence_address: nulo(s("direccion")),
        neighborhood: nulo(s("barrio")),
        socioeconomic_stratum: s("estrato") ? Number(s("estrato")) : null,
        mobile_phone: nulo(s("celular")),
        owns_house: bool(d.vivienda),
        owns_car: bool(d.carro),
        owns_motorcycle: bool(d.moto),
        head_of_household: bool(d.cabezaFamilia),
        partner_occupation: nulo(s("ocupacionPareja")),
      },
      external: externo
        ? {
            salary: s("extSalario") ? Number(s("extSalario")) : null,
            job_position_id: await idDe("/catalogs/job-positions", s("cargo")),
            business_unit_id: await idDe("/catalogs/business-units", s("unidad")),
            area_id: await idDe("/catalogs/areas", s("area")),
            start_date: nulo(s("extInicio")),
            end_date: nulo(s("extFin")),
            reason: nulo(s("motivo")),
          }
        : null,
    };
    const r = id
      ? await perseoFetch.put<Dto>(`/payroll/employees/files/${id}`, cuerpo)
      : await perseoFetch.post<Dto>("/payroll/employees/files", cuerpo);
    return empleadoPerseo.getById((r.employee as Dto).id as number);
  },
};

/** Nombre y documento de cada empleado (EmployeeLink + access_control), para pantallas que solo traen employee_id. */
export const identidadEmpleados = cache(async () => {
  const [empleados, personas] = await Promise.all([perseoFetch.get<Dto[]>("/payroll/employees"), clientes()]);
  return new Map(
    empleados.map((e) => {
      const p = personas.get(txt(e.external_person_ref));
      const nombre = unir(p?.first_name, p?.second_name, p?.first_last_name, p?.second_last_name);
      return [e.id as number, { nombre: nombre || `Persona ${txt(e.external_person_ref)}`, cedula: txt(e.document_number) }];
    }),
  );
});
