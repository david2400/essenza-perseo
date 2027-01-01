import "server-only";

import { cache } from "react";
import { accessControlFetch, accessControlImagen, perseoFetch } from "@/server/lib/server-fetch";
import { idDe, indiceDe, listaCruda, nombreDe, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { clientesPorId, esRefPersona } from "@/server/lib/personas";
import type { IEmpleadoResumen } from "./lista";
import { aConyuge, aEstudio, aPersonaACargo, nombreParentesco, nombreRelacionado } from "./familia";
import { idsDeLugar, idsDeLugarMundo, lugarDe } from "./lugares";
import { TIPO_DOC_AC, correoValido } from "./identidad";
import { nombreEstadoCivil } from "./identidad-catalogos";
import { conNombre } from "./profesiones";
import type { IAntecedente, IDetalleHojaVida, IEmpleado, IEmpleadoForm, IHabito, IHojaVida, IPersonaACargo } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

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
const CUENTA: Record<string, string> = { AHORROS: "Ahorros", CORRIENTE: "Corriente" };
const ADMIN = "/catalogs/social-security-administrators";
const AFILIACIONES = { eps: "EPS", afp: "AFP", cesantias: "SEVERANCE_FUND", caja: "CCF", arl: "ARL" } as const;

const inv = (m: Record<string, string>, v: string) => Object.entries(m).find(([, x]) => x === v)?.[0] ?? null;
const siNo = (v: unknown) => (v === true ? "Sí" : v === false ? "No" : "");
const bool = (v: string | boolean | undefined) => (v === "Sí" || v === true ? true : v === "No" || v === false ? false : null);
const nulo = (v: unknown) => (v === "" || v === undefined ? null : v);
/** Código DANE guardado como texto ("001") -> número como texto ("1"), que es el id del catálogo de municipios. */
const codigo = (v: unknown) => (/^\s*\d+\s*$/.test(txt(v)) ? String(Number(txt(v))) : "");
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

/** Sin una persona válida no hay dónde guardar nombres, foto ni datos personales. */
function exigirPersona(ref: string) {
  if (!esRefPersona(ref)) throw new ServerApiError({ status: 409, message: "El empleado no está enlazado a una persona válida del registro de personas. Corrija ese enlace antes de guardar." });
}

/** Personas de access_control indexadas por id_client (una sola consulta por request). */
const clientes = cache(async () => {
  const lista = await accessControlFetch.get<Cliente[]>("/clients");
  return new Map(lista.map((c) => [String(c.id_client), c]));
});
const unir = (...p: (string | undefined)[]) => p.filter((x) => x && x.trim()).join(" ");

/** Hoja de vida de perseo_java: la usan la ficha, el formulario y la foto (una sola consulta por página). */
const hojaDe = cache((id: number) => perseoFetch.get<Dto>(`/payroll/employees/files/${id}`));

/** Nombre de una ciudad guardada con ids de parametros. Si el catálogo no la reconoce se muestra el código, no se inventa. */
const ciudadDe = async (departamento: unknown, ciudad: unknown) =>
  ciudad ? (await lugarDe(departamento, ciudad))?.nombre || `Código ${txt(ciudad)}` : "";

/** Parte de la hoja de vida que no está en IEmpleado: personal_info (access_control), cónyuge activo, pago y ARL. */
async function aDetalle(hoja: Dto, conyuges: Dto[]): Promise<IDetalleHojaVida> {
  const e = hoja.employee as Dto;
  const p = (hoja.personal_info ?? {}) as Dto;
  const perfil = (e.labor_profile ?? {}) as Dto;
  const conyuge = conyuges.find((c) => c.status === "ACTIVE");
  const [ciudadExpedicion, ciudadNacimiento, ciudad, riesgoId] = await Promise.all([
    ciudadDe(p.document_issue_state_id, p.document_issue_city_id),
    ciudadDe(p.birth_state_id, p.birth_city_id),
    ciudadDe(p.residence_state_id, p.residence_city_id),
    indiceDe("/catalogs/work-centers").then((m) => m.get(e.work_center_id)?.occupational_risk_class_id),
  ]);
  return {
    fechaExpedicion: fecha(p.document_issue_date),
    ciudadExpedicion,
    vencimiento: fecha(p.document_expiration_date),
    ciudadNacimiento,
    rh: txt(p.blood_type),
    libretaMilitar: [p.military_card_number, p.military_card_class && `clase ${txt(p.military_card_class)}`].filter(Boolean).map(txt).join(" · "),
    cabezaFamilia: siNo(p.head_of_household),
    ocupacionPareja: txt(p.partner_occupation),
    direccion: txt(p.residence_address),
    barrio: txt(p.neighborhood),
    ciudad,
    estrato: txt(p.socioeconomic_stratum),
    sector: txt(p.residence_zone),
    vivienda: siNo(p.owns_house),
    carro: siNo(p.owns_car),
    moto: siNo(p.owns_motorcycle),
    subtipoCotizante: txt(perfil.contributor_subtype),
    tipoCuenta: CUENTA[txt(e.bank_account_type)] ?? "",
    claseRiesgo: await nombreDe("/catalogs/occupational-risk-classes", riesgoId, "risk_class"),
    contactos: await Promise.all(
      ((p.emergency_contacts ?? []) as Dto[]).map(async (c) => ({
        nombre: txt(c.full_name),
        telefono: txt(c.phone),
        parentesco: await nombreParentesco(c.kinship_code),
      })),
    ),
    conyuge: conyuge ? aConyuge(conyuge) : null,
  };
}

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
      hojaDe(id),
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
    const [expedicion, nacimiento, residencia] = await Promise.all([
      lugarDe(p.document_issue_state_id, p.document_issue_city_id),
      lugarDe(p.birth_state_id, p.birth_city_id),
      lugarDe(p.residence_state_id, p.residence_city_id),
    ]);
    const centro = txt((await indiceDe("/catalogs/cost-centers", "code")).get(perfil.operation_center_code)?.code);
    return {
      ...base,
      ...afiliacion,
      fechaNacimiento: fecha(p.birth_date),
      celular: txt(p.mobile_phone),
      correo: txt(p.email),
      estadoCivil: await nombreEstadoCivil(p.marital_status),
      formulario: {
        estadoCivil: txt(p.marital_status).trim(),
        cabezaFamilia: siNo(p.head_of_household),
        ocupacionPareja: txt(p.partner_occupation),
        direccion: txt(p.residence_address),
        barrio: txt(p.neighborhood),
        paisExpedicion: expedicion?.pais ?? "",
        deptoExpedicion: expedicion?.departamento ?? "",
        ciudadExpedicion: expedicion?.ciudad ?? "",
        paisNacimiento: nacimiento?.pais ?? "",
        deptoNacimiento: nacimiento?.departamento ?? "",
        ciudadNacimiento: nacimiento?.ciudad ?? "",
        deptoResidencia: residencia?.departamento ?? "",
        ciudad: residencia?.ciudad ?? "",
        deptoLabora: codigo(perfil.work_state_code),
        ciudadLabora: codigo(perfil.work_city_code),
        estrato: txt(p.socioeconomic_stratum),
        rh: txt(p.blood_type),
        etniaCodigo: txt(p.ethnic_group_id),
        ...Object.fromEntries(
          [1, 2, 3].flatMap((n) => {
            const c = ((p.emergency_contacts ?? []) as Dto[]).find((x) => Number(x.priority) === n);
            return [[`contacto${n}`, txt(c?.full_name)], [`telefonoContacto${n}`, txt(c?.phone)], [`parentescoContacto${n}`, txt(c?.kinship_code).trim()]];
          }),
        ),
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
      casillas: {
        horaExtra: perfil.overtime_enabled === true,
        recargos: perfil.surcharges_enabled === true,
        quinquenio: perfil.five_year_bonus === true,
      },
    };
  },

  /** Requiere el permiso de droguerías: sin él (403), o si falla el cálculo, la edición sigue y se muestra "No disponible". */
  async capacidadCredito(id: number): Promise<number | null> {
    try {
      return Number((await perseoFetch.get<Dto>(`/payroll/pharmacy/capacity/${id}`)).capacity ?? 0);
    } catch (error) {
      if (error instanceof ServerApiError) return null;
      throw error;
    }
  },

  /** Foto de la persona en access_control (el PHP la guardaba en fotos_empleados/{documento}.txt). */
  async foto(id: number): Promise<string | null> {
    const ref = txt(((await hojaDe(id)).employee as Dto).external_person_ref);
    return esRefPersona(ref) ? accessControlImagen(`/clients/${ref}/photo`) : null;
  },

  async guardarFoto(id: number, archivo: File): Promise<void> {
    const ref = txt(((await hojaDe(id)).employee as Dto).external_person_ref);
    exigirPersona(ref);
    const datos = new FormData();
    datos.append("file", archivo, archivo.name || "foto.jpg");
    await accessControlFetch.put(`/clients/${ref}/photo`, datos);
  },

  async getHojaVida(id: number): Promise<IHojaVida> {
    const [empleado, dependientes, conyuges, estudios, salud, hoja] = await Promise.all([
      empleadoPerseo.getById(id),
      perseoFetch.get<Dto[]>(`/payroll/employees/${id}/dependents`),
      perseoFetch.get<Dto[]>(`/payroll/employees/${id}/spouses`),
      perseoFetch.get<Dto[]>(`/payroll/employees/${id}/education`),
      perseoFetch.get<Dto>(`/payroll/employees/${id}/health-profile`).catch(() => null),
      hojaDe(id),
    ]);
    const personasACargo: IPersonaACargo[] = [
      ...conyuges.map((c) => ({
        id: c.id as number,
        identificacion: txt(c.document_number),
        nombre: nombreRelacionado(c),
        sexo: txt(c.sex),
        fechaNacimiento: fecha(c.birth_date),
        ocupacion: txt(c.occupation),
        parentesco: "Cónyuge",
        dependiente: false,
        estado: c.status === "ACTIVE" ? "A" : "I",
      })),
      ...(await Promise.all(dependientes.map(aPersonaACargo))),
    ];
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
      detalle: await aDetalle(hoja, conyuges),
      personasACargo,
      estudios: await Promise.all(estudios.map(aEstudio)),
      profesiones: await conNombre(((hoja.profession_codes ?? []) as string[]).map(String)),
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
    if (!correoValido(s("correo"))) throw new ServerApiError({ status: 422, message: "El correo electrónico no es válido." });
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
    // El PUT de datos personales reemplaza todo: se parte de lo guardado para no borrar lo que el formulario no
    // muestra (contactos de emergencia, libreta militar, zona, peso, talla, pertenencia étnica…).
    let personales: Dto = {};
    let perfilActual: Dto = {};
    /** Se resuelve antes de escribir la persona: si una ciudad no está en el catálogo no queda nada a medias. */
    const lugares = () =>
      Promise.all([
        // access_control no guarda el país de expedición: sale de la ciudad.
        idsDeLugarMundo("ciudad de expedición", { pais: s("paisExpedicion"), departamento: s("deptoExpedicion"), ciudad: s("ciudadExpedicion") }, [null, personales.document_issue_state_id, personales.document_issue_city_id]),
        idsDeLugarMundo("ciudad de nacimiento", { pais: s("paisNacimiento"), departamento: s("deptoNacimiento"), ciudad: s("ciudadNacimiento") }, [personales.birth_country_id, personales.birth_state_id, personales.birth_city_id]),
        idsDeLugar("ciudad de residencia", s("deptoResidencia"), s("ciudad"), [personales.residence_state_id, personales.residence_city_id]),
      ]);
    let ids: Awaited<ReturnType<typeof lugares>>;
    if (id) {
      const hoja = await perseoFetch.get<Dto>(`/payroll/employees/files/${id}`);
      const actual = hoja.employee as Dto;
      personales = (hoja.personal_info ?? {}) as Dto;
      perfilActual = (actual.labor_profile ?? {}) as Dto;
      ref = txt(actual.external_person_ref);
      exigirPersona(ref);
      ids = await lugares();
      // Aquí solo se corrigen nombres y sexo. Si cambia el tipo de documento lo guarda perseo_java en los dos registros,
      // y lo devuelve si falla: por eso se envía el que ya tiene el empleado.
      const tipoActual = txt(actual.document_type);
      await accessControlFetch.put(`/clients/${ref}`, { id_client: Number(ref), ...identidad, type_id: TIPO_DOC_AC[tipoActual] ?? tipoActual });
    } else {
      const existentes = await accessControlFetch.get<Cliente[]>("/clients", { params: { cardId: s("cedula") } });
      const mismo = existentes.find((c) => !c.type_id || c.type_id === identidad.type_id);
      if (mismo) {
        ref = String(mismo.id_client);
        personales = await accessControlFetch.get<Dto>(`/clients/${ref}/personal-info`).catch((error) => {
          if (error instanceof ServerApiError && error.status === 404) return {};
          throw error;
        });
        ids = await lugares();
        await accessControlFetch.put(`/clients/${ref}`, { id_client: mismo.id_client, ...identidad });
      } else {
        ids = await lugares();
        ref = String((await accessControlFetch.post<Cliente>("/clients", identidad)).id_client);
      }
    }

    const [[, expDepto, expCiudad], [nacPais, nacDepto, nacCiudad], [resDepto, resCiudad]] = ids;
    const entero = (k: string) => (/^\d+$/.test(s(k)) ? Number(s(k)) : null);
    const externo = s("tipoEmpleado") === "Externo";
    const centro = (await listaCruda("/catalogs/cost-centers")).find((c) => c.code === s("centro"));
    const subcentro = (await listaCruda("/catalogs/sub-cost-centers")).find((x) => x.cost_center_id === centro?.id && x.name === s("subcentro"));
    const afiliaciones: Record<string, number> = {};
    for (const [campo, tipo] of Object.entries(AFILIACIONES)) {
      const admin = (await listaCruda(ADMIN)).find((a) => a.administrator_type === tipo && a.name === s(campo));
      if (admin) afiliaciones[tipo] = admin.id as number;
    }
    /** Casilla del formulario; si no viene en los datos, conserva la guardada. */
    const casilla = (campo: string, actual: unknown) => (typeof d[campo] === "boolean" ? d[campo] : actual === true);
    /** Contactos del formulario; si no vienen en los datos, conserva los guardados. */
    const contactos = () =>
      typeof d.contacto1 !== "string"
        ? (personales.emergency_contacts ?? [])
        : [1, 2, 3]
            .filter((n) => s(`contacto${n}`) || s(`telefonoContacto${n}`))
            .map((n) => ({ priority: n, full_name: s(`contacto${n}`), phone: s(`telefonoContacto${n}`), kinship_code: nulo(s(`parentescoContacto${n}`)) }));
    const cuerpo = {
      external_person_ref: ref,
      document_type: s("tipoDocumento"),
      document_number: s("cedula"),
      hire_date: id ? undefined : hoyColombia(),
      labor_profile: {
        employee_type: TIPO_INV[s("tipoEmpleado")] ?? "INTERNAL",
        contributor_subtype: nulo(s("subtipo")),
        // Empresa = 1 ("Caja") en Empleados_view.php.
        accounting_company: s("empresa") ? 1 : null,
        operation_center_code: nulo(s("centro")),
        accounting_cost_center_code: subcentro?.legacy_id !== undefined && subcentro?.legacy_id !== null ? txt(subcentro.legacy_id) : null,
        // IdPucAfecta del PHP: código de /api/payroll/accounting-plans.
        accounting_plan_code: /^\d+$/.test(s("puc")) ? Number(s("puc")) : null,
        overtime_enabled: casilla("horaExtra", perfilActual.overtime_enabled),
        surcharges_enabled: casilla("recargos", perfilActual.surcharges_enabled),
        five_year_bonus: casilla("quinquenio", perfilActual.five_year_bonus),
        // IdDptoLabora e IdCiudadLabora: DANE con ceros (63 y 001). La nómina electrónica los une para armar el municipio.
        work_state_code: entero("deptoLabora") === null || entero("ciudadLabora") === null ? null : s("deptoLabora").padStart(2, "0"),
        work_city_code: entero("deptoLabora") === null || entero("ciudadLabora") === null ? null : s("ciudadLabora").padStart(3, "0"),
        pharmacy_credit_limit: s("capacidadManual") ? Number(s("capacidadManual")) : null,
      },
      work_center_id: await idDe("/catalogs/work-centers", s("centroTrabajo"), "description"),
      bank_code: nulo(txt((await listaCruda("/catalogs/banks")).find((b) => b.name === s("banco"))?.code)),
      bank_account_type: nulo(inv(CUENTA, s("tipoCuenta"))),
      bank_account_number: nulo(s("cuenta")),
      affiliations: afiliaciones,
      affiliations_effective_from: id ? undefined : hoyColombia(),
      personal_info: {
        ...personales,
        birth_date: nulo(s("fechaNacimiento")),
        document_issue_date: nulo(s("fechaExpedicion")),
        document_expiration_date: nulo(s("vencimiento")),
        document_issue_state_id: expDepto,
        document_issue_city_id: expCiudad,
        birth_country_id: nacPais,
        birth_state_id: nacDepto,
        birth_city_id: nacCiudad,
        residence_state_id: resDepto,
        residence_city_id: resCiudad,
        marital_status: nulo(s("estadoCivil")),
        blood_type: nulo(s("rh")),
        residence_address: nulo(s("direccion")),
        neighborhood: nulo(s("barrio")),
        socioeconomic_stratum: s("estrato") ? Number(s("estrato")) : null,
        mobile_phone: nulo(s("celular")),
        email: nulo(s("correo")),
        owns_house: bool(d.vivienda),
        owns_car: bool(d.carro),
        owns_motorcycle: bool(d.moto),
        head_of_household: bool(d.cabezaFamilia),
        partner_occupation: nulo(s("ocupacionPareja")),
        // Como en el PHP: sin selección se conserva la guardada.
        ...(entero("etniaCodigo") ? { ethnic_group_id: entero("etniaCodigo") } : {}),
        emergency_contacts: contactos(),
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
