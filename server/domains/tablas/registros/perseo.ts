import "server-only";

import { revalidateTag } from "next/cache";
import { parametrosFetch, perseoFetch } from "@/server/lib/server-fetch";
import { ServerApiError } from "@/server/lib/types";
import { listaCruda, type Dto } from "@/server/lib/perseo-catalogos";
import {
  ETIQUETA_DOCUMENTOS, ETIQUETA_ESTADOS_CIVILES, ETIQUETA_ETNIAS, ETIQUETA_PARENTESCOS, RUTA_DOCUMENTOS, RUTA_ESTADOS_CIVILES, RUTA_ETNIAS, RUTA_PARENTESCOS, RUTA_PROFESIONES,
} from "@/server/lib/parametros-catalogos";
import { escribirHorario, leerHorario } from "./horario";
import type { Registro, TipoRegistro } from "./types";

/**
 * Adaptadores de los catálogos administrables a `/api/catalogs/*` de perseo_java.
 * perseo_java serializa en snake_case (Jackson SNAKE_CASE) y no elimina registros: los inactiva
 * con POST /{id}/activate | /{id}/deactivate, igual que el PHP (estado A/I).
 * `_dto` guarda la respuesta original para reenviar en la actualización los campos que la pantalla no edita.
 */

interface Ref {
  /** Nombre visible de un registro relacionado (unidad, frecuencia, calificador…). */
  nombre: (ruta: string, id: unknown, campo?: string) => Promise<string>;
  /** Id de un registro relacionado a partir del nombre que eligió el usuario. */
  id: (ruta: string, nombre: unknown, campo?: string) => Promise<number | null>;
}
interface Adaptador {
  ruta: string;
  filtro?: (d: Dto) => boolean;
  aRegistro: (d: Dto, ref: Ref) => Promise<Registro> | Registro;
  /** Cuerpo de creación/actualización. `previo` es la respuesta original (campos que la pantalla no edita). */
  aDto: (r: Registro, ref: Ref, previo: Dto) => Promise<Dto> | Dto;
  /** Campos extra solo en la creación (p. ej. tipo de administradora, que no se puede cambiar). */
  alCrear?: Dto;
  alCrearDe?: (r: Registro) => Dto;
}

const txt = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const nulo = (v: unknown) => (v === "" || v === undefined ? null : v);
const num = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));
const si = (v: unknown) => v === true || v === "true" || v === "Sí";
const base = (d: Dto): Registro => ({ id: d.id as number, estado: d.active ? "A" : "I", _dto: JSON.stringify(d) });

const ROMANOS = ["I", "II", "III", "IV", "V"];
export const ETIQUETAS = {
  unitType: { DEPARTMENT: "Departamento", UNIT: "Unidad" },
  legalType: { INDEFINIDO: "Término indefinido", FIJO: "Término fijo", OBRA_O_LABOR: "Obra o labor", APRENDIZAJE: "Aprendizaje", PRESTACION_SERVICIOS: "Prestación de servicios" },
  settlementType: { FIXED: "Fija", INDEFINITE: "Indefinida" },
  salaryBasis: { FIXED: "Salario fijo", HOURLY: "Por horas", HOURLY_EXTENDED: "Por horas extendido" },
  frequencyCode: { BIWEEKLY: "Quincenal", MONTHLY: "Mensual", MONTHLY_CURRENT: "Mensual mes en curso" },
  legalEffect: {
    RENUNCIA_VOLUNTARIA: "Renuncia voluntaria",
    SIN_JUSTA_CAUSA: "Sin justa causa",
    JUSTA_CAUSA_O_MUTUO_ACUERDO: "Justa causa o mutuo acuerdo",
    VENCIMIENTO_PLAZO_FIJO_SIN_PREAVISO: "Vencimiento plazo fijo sin preaviso",
  },
  scheduleType: { FIXED: "Fija", SHIFTS: "Turnos", HOURS: "Por horas" },
  vacationDaysBasis: { MONDAY_TO_SATURDAY: "Lunes a sábado", MONDAY_TO_FRIDAY: "Lunes a viernes" },
  restDay: { 0: "No definido", 1: "Lunes", 2: "Martes", 3: "Miércoles", 4: "Jueves", 5: "Viernes", 6: "Sábado", 7: "Domingo" },
  closingCycle: { BIWEEKLY: "Quincenal", MONTHLY: "Mensual" },
  payIn: { FIRST_HALF: "1ra quincena", SECOND_HALF: "2da quincena", DISTRIBUTED: "Distribuido" },
  kind: { F: "Familiar", P: "Personal" },
  conceptType: { DEVENGADO: "Devengo", DEDUCCION: "Deducción", APORTE_EMPRESA: "Aporte empresa", PROVISION: "Provisión" },
  category: {
    SALARIO: "Salario", HORA_EXTRA: "Hora extra", RECARGO: "Recargo", BONIFICACION: "Bonificación", COMISION: "Comisión", AUXILIO: "Auxilio",
    INCAPACIDAD: "Incapacidad", LICENCIA: "Licencia", VACACIONES: "Vacaciones", AUSENCIA: "Ausencia", SALUD: "Salud", PENSION: "Pensión", ARL: "ARL",
    PARAFISCAL: "Parafiscal", RETENCION: "Retención", EMBARGO: "Embargo", PRESTAMO: "Préstamo", ANTICIPO: "Anticipo", PRESTACION_SOCIAL: "Prestación social", OTRO: "Otro",
  },
  calculationType: { FIJO: "Fijo", PORCENTAJE_DE_BASE: "Porcentaje de una base", FORMULA_HORAS: "Fórmula por horas", MANUAL_DESDE_NOVEDAD: "Manual desde novedad", AUTOMATICO_DESDE_SALDO: "Automático desde saldo" },
  baseType: { IBC_SEGURIDAD_SOCIAL: "IBC seguridad social", BASE_PARAFISCAL: "Base parafiscal", TOTAL_DEVENGADO: "Total devengado", TOTAL_DEVENGADO_GRAVABLE: "Total devengado gravable", CONCEPTO_ESPECIFICO: "Concepto específico" },
} as const;
type Grupo = keyof typeof ETIQUETAS;
const etq = (g: Grupo, v: unknown) => (ETIQUETAS[g] as Record<string, string>)[txt(v)] ?? txt(v);
const cod = (g: Grupo, texto: unknown) => Object.entries(ETIQUETAS[g]).find(([, t]) => t === texto)?.[0] ?? nulo(texto);

const administradora = (tipo: string): Adaptador => ({
  ruta: "/catalogs/social-security-administrators",
  filtro: (d) => d.administrator_type === tipo,
  aRegistro: (d) => ({ ...base(d), nombre: txt(d.name), codigo: txt(d.pila_code), nit: d.verification_digit ? `${txt(d.nit)}-${txt(d.verification_digit)}` : txt(d.nit), sufa: txt(d.sufa_code) }),
  aDto: (r) => {
    const [nit, dv] = txt(r.nit).split("-");
    return { name: r.nombre, nit: nulo(nit?.replace(/\D/g, "")), verification_digit: nulo(dv), pila_code: nulo(r.codigo), sufa_code: nulo(r.sufa) };
  },
  alCrear: { administrator_type: tipo },
});
const codigoNombre = (ruta: string): Adaptador => ({
  ruta,
  aRegistro: (d) => ({ ...base(d), codigo: txt(d.code), nombre: txt(d.name) }),
  aDto: (r) => ({ code: r.codigo, name: r.nombre }),
});

const DIAS = [1, 2, 3, 4, 5, 6, 7];
const hhmm = (v: unknown) => txt(v).slice(0, 5);

export const ADAPTADORES: Partial<Record<TipoRegistro, Adaptador>> = {
  unidades: {
    ruta: "/catalogs/business-units",
    aRegistro: (d) => ({ ...base(d), nombre: txt(d.name), tipo: etq("unitType", d.unit_type), jefe: txt(d.manager_employee_id) }),
    aDto: (r) => ({ name: r.nombre, unit_type: cod("unitType", r.tipo), manager_employee_id: num(r.jefe) }),
  },
  areas: {
    ruta: "/catalogs/areas",
    aRegistro: async (d, ref) => ({
      ...base(d),
      nombre: txt(d.name),
      unidad: await ref.nombre("/catalogs/business-units", d.business_unit_id),
      unidadPago: await ref.nombre("/catalogs/business-units", d.payment_business_unit_id),
      jefe: txt(d.manager_employee_id),
      coordinador: txt(d.coordinator_employee_id),
    }),
    aDto: async (r, ref) => ({
      name: r.nombre,
      business_unit_id: await ref.id("/catalogs/business-units", r.unidad),
      payment_business_unit_id: await ref.id("/catalogs/business-units", r.unidadPago || r.unidad),
      manager_employee_id: num(r.jefe),
      coordinator_employee_id: num(r.coordinador),
    }),
  },
  cargos: {
    ruta: "/catalogs/job-positions",
    aRegistro: (d) => ({ ...base(d), nombre: txt(d.name), director: !!d.director, dobleProgramacion: !!d.double_scheduling, vacaciones: (d.vacation_count as number) ?? null }),
    aDto: (r) => ({ name: r.nombre, director: si(r.director), double_scheduling: si(r.dobleProgramacion), vacation_count: num(r.vacaciones) }),
  },
  "tipos-contrato": {
    ruta: "/catalogs/contract-types",
    aRegistro: async (d, ref) => ({
      ...base(d),
      nombre: txt(d.name),
      tipoLegal: etq("legalType", d.legal_type),
      liquidacion: etq("settlementType", d.settlement_type),
      base: etq("salaryBasis", d.salary_basis),
      frecuencia: await ref.nombre("/catalogs/payment-frequencies", d.payment_frequency_id),
      integral: !!d.integral_salary,
      exoneracion: d.payroll_tax_exempt ? "Sí" : "No",
      sena: !!d.sena_contribution,
      icbf: !!d.icbf_contribution,
      caja: !!d.ccf_contribution,
      salud: !!d.health_contribution,
      afp: !!d.pension_contribution,
      arl: !!d.arl_contribution,
      prima: !!d.service_premium,
      cesantias: !!d.severance_pay,
      vacaciones: !!d.vacation,
      transporte: !!d.transport_allowance,
      codigoCotizante: txt(d.contributor_type_code),
    }),
    aDto: async (r, ref, p) => ({
      ...p,
      name: r.nombre,
      legal_type: cod("legalType", r.tipoLegal),
      settlement_type: cod("settlementType", r.liquidacion),
      salary_basis: cod("salaryBasis", r.base),
      payment_frequency_id: await ref.id("/catalogs/payment-frequencies", r.frecuencia),
      integral_salary: si(r.integral),
      payroll_tax_exempt: si(r.exoneracion),
      // AjusteSalarioMinimo: el formulario del PHP no lo pide. Al crear queda en "N" y al editar se conserva.
      adjusts_to_minimum_wage: p.adjusts_to_minimum_wage ?? false,
      sena_contribution: si(r.sena),
      icbf_contribution: si(r.icbf),
      ccf_contribution: si(r.caja),
      health_contribution: si(r.salud),
      pension_contribution: si(r.afp),
      arl_contribution: si(r.arl),
      service_premium: si(r.prima),
      severance_pay: si(r.cesantias),
      vacation: si(r.vacaciones),
      transport_allowance: si(r.transporte),
      contributor_type_code: nulo(r.codigoCotizante),
    }),
  },
  jornadas: {
    ruta: "/catalogs/work-schedules",
    aRegistro: (d) => {
      const dias = (d.days as Dto[] | undefined) ?? [];
      const horario = escribirHorario(
        DIAS.map((n) => {
          const x = dias.find((y) => y.day_of_week === n) ?? {};
          return { ini1: hhmm(x.first_slot_start), fin1: hhmm(x.first_slot_end), ini2: hhmm(x.second_slot_start), fin2: hhmm(x.second_slot_end), max: txt(x.max_hours) };
        }),
      );
      return {
        ...base(d),
        nombre: txt(d.name),
        tipo: etq("scheduleType", d.schedule_type),
        horario,
        horasLiquidacion: (d.settlement_hours as number) ?? null,
        horasReales: (d.actual_hours as number) ?? null,
        horasMaxTurno: (d.max_daily_hours as number) ?? null,
        horasMinTurno: (d.min_daily_hours as number) ?? null,
        promedioSemana: (d.average_weekly_hours as number) ?? null,
        horasMaxSemana: (d.max_weekly_hours as number) ?? null,
        horasMinSemana: (d.min_weekly_hours as number) ?? null,
        dominical: etq("restDay", d.rest_day),
        vacaciones: etq("vacationDaysBasis", d.vacation_days_basis),
        cierre: etq("closingCycle", d.closing_cycle),
        pagarEn: etq("payIn", d.pay_in),
        sumaFestivo: !!d.adds_holiday_minimum,
      };
    },
    aDto: (r, _ref, p) => {
      if (r.tipo !== ETIQUETAS.scheduleType.SHIFTS && !r.dominical) throw new ServerApiError({ message: "Elija el día dominical: es obligatorio en jornadas fijas y por horas.", status: 422 });
      return {
        ...p,
        schedule_type: cod("scheduleType", r.tipo) ?? p.schedule_type ?? "FIXED",
        name: r.nombre,
        settlement_hours: num(r.horasLiquidacion),
        actual_hours: num(r.horasReales),
        max_daily_hours: num(r.horasMaxTurno),
        min_daily_hours: num(r.horasMinTurno),
        average_weekly_hours: num(r.promedioSemana),
        max_weekly_hours: num(r.horasMaxSemana),
        min_weekly_hours: num(r.horasMinSemana),
        rest_day: num(cod("restDay", r.dominical)),
        vacation_days_basis: cod("vacationDaysBasis", r.vacaciones),
        closing_cycle: cod("closingCycle", r.cierre),
        pay_in: cod("payIn", r.pagarEn),
        adds_holiday_minimum: si(r.sumaFestivo),
        // ProgramacionEjecucion: el formulario del PHP no la pide. Al crear queda en "N" y al editar se conserva.
        requires_execution_approval: p.requires_execution_approval ?? false,
        // El PHP solo pide el horario por día en la jornada fija; en las demás se conserva el que tenga.
        days:
          r.tipo === ETIQUETAS.scheduleType.FIXED
            ? leerHorario(r.horario)
                .map((d, i) => ({
                  day_of_week: i + 1,
                  first_slot_start: nulo(d.ini1),
                  first_slot_end: nulo(d.fin1),
                  second_slot_start: nulo(d.ini2),
                  second_slot_end: nulo(d.fin2),
                  max_hours: num(d.max),
                }))
                .filter((d) => Object.entries(d).some(([k, v]) => k !== "day_of_week" && v !== null))
            : (p.days ?? []),
      };
    },
  },
  eps: administradora("EPS"),
  afp: administradora("AFP"),
  cesantias: administradora("SEVERANCE_FUND"),
  cajas: administradora("CCF"),
  arl: administradora("ARL"),
  "tarifas-arl": {
    ruta: "/catalogs/occupational-risk-classes",
    aRegistro: (d) => ({ ...base(d), clase: ROMANOS[Number(d.risk_class) - 1] ?? txt(d.risk_class), nombre: `Riesgo ${ROMANOS[Number(d.risk_class) - 1] ?? d.risk_class}`, porcentaje: d.rate_percent as number }),
    aDto: (r) => ({ risk_class: ROMANOS.indexOf(txt(r.clase)) + 1 || num(r.clase), rate_percent: num(r.porcentaje) }),
  },
  frecuencias: {
    ruta: "/catalogs/payment-frequencies",
    aRegistro: (d) => ({ ...base(d), nombre: txt(d.name), codigo: etq("frequencyCode", d.frequency_code), dias: d.base_days as number, diasPago: d.days_to_pay as number, novedades: !!d.available_for_novelties }),
    aDto: (r) => ({ frequency_code: cod("frequencyCode", r.codigo), name: r.nombre, base_days: num(r.dias), days_to_pay: num(r.diasPago), available_for_novelties: si(r.novedades) }),
  },
  "tipos-periodo": {
    ruta: "/catalogs/period-types",
    aRegistro: (d) => ({ ...base(d), codigo: txt(d.code), nombre: txt(d.name), legado: num(d.legacy_id) }),
    aDto: (r) => ({ code: String(r.codigo ?? "").trim(), name: String(r.nombre ?? "").trim() }),
  },
  "motivos-retiro": {
    ruta: "/catalogs/termination-reasons",
    aRegistro: (d) => ({ ...base(d), nombre: txt(d.name), efecto: etq("legalEffect", d.legal_effect) }),
    aDto: (r) => ({ name: r.nombre, legal_effect: cod("legalEffect", r.efecto) }),
  },
  conceptos: {
    ruta: "/payroll/concepts",
    // El código es la llave visible del concepto (equivalencias, contabilidad); el id numérico va en `numero`.
    aRegistro: (d) => ({
      ...base(d),
      global: d.global === true,
      numero: d.id as number,
      id: txt(d.code),
      nombre: txt(d.name),
      descripcion: txt(d.description),
      tipo: etq("conceptType", d.type),
      categoria: etq("category", d.category),
      prioridad: d.priority as number,
      calculo: etq("calculationType", d.calculation_type),
      base: etq("baseType", d.base_type),
      conceptoBase: txt(d.base_concept_code),
      gravable: !!d.taxable,
      baseSeguridadSocial: !!d.social_security_base,
      baseParafiscal: !!d.parafiscal_base,
    }),
    aDto: (r) => ({
      name: r.nombre,
      description: nulo(r.descripcion),
      category: cod("category", r.categoria),
      taxable: si(r.gravable),
      social_security_base: si(r.baseSeguridadSocial),
      parafiscal_base: si(r.baseParafiscal),
      priority: num(r.prioridad) ?? 0,
      calculation_type: cod("calculationType", r.calculo),
      base_type: cod("baseType", r.base),
      base_concept_code: nulo(r.conceptoBase),
    }),
    alCrearDe: (r) => ({ code: r.id, type: cod("conceptType", r.tipo) }),
  },
  "tipos-estudio": codigoNombre("/catalogs/education-types"),
  calificador: codigoNombre("/catalogs/health-qualifiers"),
  bancos: codigoNombre("/catalogs/banks"),
  habitos: {
    ruta: "/catalogs/habit-types",
    aRegistro: async (d, ref) => ({ ...base(d), codigo: txt(d.code), nombre: txt(d.name), calificador: await ref.nombre("/catalogs/health-qualifiers", d.qualifier_id) }),
    aDto: async (r, ref) => ({ code: r.codigo, name: r.nombre, qualifier_id: await ref.id("/catalogs/health-qualifiers", r.calificador) }),
  },
  "opciones-calificador": {
    ruta: "/catalogs/health-qualifier-options",
    aRegistro: async (d, ref) => ({ ...base(d), codigo: txt(d.code), nombre: txt(d.name), calificador: await ref.nombre("/catalogs/health-qualifiers", d.qualifier_id) }),
    aDto: async (r, ref) => ({ code: r.codigo, name: r.nombre, qualifier_id: await ref.id("/catalogs/health-qualifiers", r.calificador) }),
  },
  antecedentes: {
    ruta: "/catalogs/health-history-types",
    aRegistro: (d) => ({ ...base(d), codigo: txt(d.code), nombre: txt(d.name), tipo: etq("kind", d.kind) }),
    aDto: (r) => ({ code: r.codigo, name: r.nombre, kind: cod("kind", r.tipo) }),
  },
  "centros-trabajo": {
    ruta: "/catalogs/work-centers",
    aRegistro: async (d, ref) => ({ ...base(d), codigo: txt(d.code), nombre: txt(d.description), ciiu: txt(d.economic_activity_code), tarifa: await ref.nombre("/catalogs/occupational-risk-classes", d.occupational_risk_class_id, "risk_class") }),
    aDto: async (r, ref) => ({ code: r.codigo, description: r.nombre, economic_activity_code: nulo(r.ciiu), occupational_risk_class_id: await ref.id("/catalogs/occupational-risk-classes", r.tarifa, "risk_class") }),
  },
  centros: {
    ruta: "/catalogs/cost-centers",
    aRegistro: async (d, ref) => ({
      ...base(d),
      codigo: txt(d.code),
      nombre: txt(d.name),
      unidad: await ref.nombre("/catalogs/business-units", d.business_unit_id),
      cuenta: txt(d.account),
      parafiscal: txt(d.parafiscal_code),
      digito: txt(d.accounting_digit),
      division: txt(d.division_code),
      prefijo: txt(d.expense_prefix),
    }),
    aDto: async (r, ref) => ({
      code: r.codigo,
      name: r.nombre,
      business_unit_id: await ref.id("/catalogs/business-units", r.unidad),
      account: nulo(r.cuenta),
      parafiscal_code: nulo(r.parafiscal),
      accounting_digit: nulo(r.digito),
      division_code: nulo(r.division),
      expense_prefix: nulo(r.prefijo),
    }),
  },
  subcentros: {
    ruta: "/catalogs/sub-cost-centers",
    aRegistro: async (d, ref) => ({ ...base(d), nombre: txt(d.name), centro: await ref.nombre("/catalogs/cost-centers", d.cost_center_id, "code") }),
    aDto: async (r, ref) => ({ name: r.nombre, cost_center_id: await ref.id("/catalogs/cost-centers", r.centro, "code") }),
  },
};


/** Nombre del registro relacionado; para clases de riesgo se muestra "Riesgo I…V". */
function visible(d: Dto | undefined, campo = "name"): string {
  if (!d) return "";
  if (campo === "risk_class") return `Riesgo ${ROMANOS[Number(d.risk_class) - 1] ?? d.risk_class}`;
  return txt(d[campo]);
}
const REF: Ref = {
  async nombre(ruta, id, campo) {
    if (id === null || id === undefined) return "";
    return visible((await listaCruda(ruta)).find((x) => x.id === id), campo);
  },
  async id(ruta, nombre, campo) {
    if (!nombre) return null;
    const x = (await listaCruda(ruta)).find((y) => visible(y, campo) === txt(nombre));
    return (x?.id as number) ?? null;
  },
};

/**
 * Catálogos que no siguen el patrón POST/PUT/activate. Equivalencias del retroactivo
 * (`/api/payroll/retroactive/equivalences`): la lista se reemplaza completa con PUT; inactivar = quitarla.
 */
interface Especial {
  list: () => Promise<Registro[]>;
  guardar: (r: Registro, nuevo: boolean) => Promise<Registro>;
  cambiarEstado: (id: Registro[string], estado: "A" | "I") => Promise<void>;
}
const RUTA_EQ = "/payroll/retroactive/equivalences";
const conceptoTxt = async (id: unknown) => {
  const c = (await listaCruda("/payroll/concepts")).find((x) => x.id === id);
  return c ? `${txt(c.code)} · ${txt(c.name)}` : txt(id);
};
const conceptoId = async (v: unknown) => (await listaCruda("/payroll/concepts")).find((x) => `${txt(x.code)} · ${txt(x.name)}` === txt(v) || txt(x.code) === txt(v))?.id ?? null;
const ESPECIALES: Partial<Record<TipoRegistro, Especial>> = {
  equivalencias: {
    async list() {
      const eqs = await perseoFetch.get<Dto[]>(RUTA_EQ);
      return Promise.all(eqs.map(async (e) => ({ id: e.concept_id as number, origen: await conceptoTxt(e.concept_id), equivalencia: await conceptoTxt(e.equivalent_concept_id), estado: "A" })));
    },
    async guardar(r) {
      const actuales = await perseoFetch.get<Dto[]>(RUTA_EQ);
      const origen = await conceptoId(r.origen);
      const destino = await conceptoId(r.equivalencia);
      if (!origen || !destino) throw new ServerApiError({ message: "Seleccione conceptos válidos.", status: 400 });
      const lista = actuales.filter((e) => e.concept_id !== origen && e.concept_id !== r.id).map((e) => ({ concept_id: e.concept_id, equivalent_concept_id: e.equivalent_concept_id }));
      await perseoFetch.put(RUTA_EQ, [...lista, { concept_id: origen, equivalent_concept_id: destino }]);
      return { id: origen as number, origen: await conceptoTxt(origen), equivalencia: await conceptoTxt(destino), estado: "A" };
    },
    async cambiarEstado(id, estado) {
      if (estado === "A") return;
      const actuales = await perseoFetch.get<Dto[]>(RUTA_EQ);
      await perseoFetch.put(RUTA_EQ, actuales.filter((e) => e.concept_id !== id).map((e) => ({ concept_id: e.concept_id, equivalent_concept_id: e.equivalent_concept_id })));
    },
  },
};

/** Catálogo de solo lectura en perseo_java (artículos, tipos de artículo y proveedores de dotación). */
const soloLectura = (ruta: string, aRegistro: (d: Dto) => Registro): Especial => ({
  async list() {
    return (await perseoFetch.get<Dto[]>(ruta)).map(aRegistro);
  },
  async guardar() {
    throw new ServerApiError({ message: "perseo_java aún no permite modificar este catálogo.", status: 409 });
  },
  async cambiarEstado() {
    throw new ServerApiError({ message: "perseo_java aún no permite activar o inactivar este catálogo.", status: 409 });
  },
});
const UNIF = "/payroll/uniforms";
ESPECIALES.articulos = soloLectura(`${UNIF}/articles`, (d) => ({ id: d.id as number, nombre: txt(d.name), tipo: txt(d.article_type), valor: Number(d.unit_value ?? 0), referencia: txt(d.reference), estado: "A" }));
ESPECIALES["tipos-articulo"] = soloLectura(`${UNIF}/article-types`, (d) => ({ id: d.id as number, nombre: txt(d.name), estado: "A" }));
ESPECIALES.proveedores = soloLectura(`${UNIF}/suppliers`, (d) => ({ id: d.id as number, nombre: txt(d.name), nit: txt(d.tax_id), estado: "A" }));
/** Tipos de dotación: POST/PUT {name}; solo se pueden inactivar (POST /{id}/inactivate). */
ESPECIALES["tipos-dotacion"] = {
  async list() {
    return (await perseoFetch.get<Dto[]>(`${UNIF}/types`)).map((d) => ({ id: d.id as number, nombre: txt(d.name), estado: d.active === false ? "I" : "A" }));
  },
  async guardar(r, nuevo) {
    const d = nuevo ? await perseoFetch.post<Dto>(`${UNIF}/types`, { name: r.nombre }) : await perseoFetch.put<Dto>(`${UNIF}/types/${r.id}`, { name: r.nombre });
    return { id: d.id as number, nombre: txt(d.name), estado: d.active === false ? "I" : "A" };
  },
  async cambiarEstado(id, estado) {
    if (estado === "A") throw new ServerApiError({ message: "perseo_java no permite reactivar tipos de dotación.", status: 409 });
    await perseoFetch.post(`${UNIF}/types/${id}/inactivate`);
  },
};
/** Dotaciones (paquetes): los artículos del paquete se conservan al editar el nombre o el tipo. */
ESPECIALES.dotaciones = {
  async list() {
    const paquetes = await perseoFetch.get<Dto[]>(`${UNIF}/packages`);
    return Promise.all(
      paquetes.map(async (p) => {
        const det = await perseoFetch.get<Dto>(`${UNIF}/packages/${p.id}`);
        return { id: p.id as number, codigo: txt(p.id), tipo: txt(p.type_name), nombre: txt(p.name), valor: Number(det.total ?? 0), articulos: ((det.items ?? []) as Dto[]).length, estado: "A" };
      }),
    );
  },
  async guardar(r, nuevo) {
    if (nuevo) throw new ServerApiError({ message: "Para crear una dotación en perseo_java se deben indicar sus artículos; esta pantalla aún no los captura.", status: 409 });
    const det = await perseoFetch.get<Dto>(`${UNIF}/packages/${r.id}`);
    const tipo = (await perseoFetch.get<Dto[]>(`${UNIF}/types`)).find((t) => txt(t.name) === txt(r.tipo));
    const items = ((det.items ?? []) as Dto[]).map((i) => ({ article_id: i.article_id, quantity: i.quantity }));
    const d = await perseoFetch.put<Dto>(`${UNIF}/packages/${r.id}`, { type_id: tipo?.id ?? (det.uniform_package as Dto).type_id, name: r.nombre, items });
    const pq = d.uniform_package as Dto;
    return { id: pq.id as number, codigo: txt(pq.id), tipo: txt(pq.type_name), nombre: txt(pq.name), valor: Number(d.total ?? 0), articulos: ((d.items ?? []) as Dto[]).length, estado: "A" };
  },
  async cambiarEstado() {
    throw new ServerApiError({ message: "perseo_java aún no permite inactivar dotaciones.", status: 409 });
  },
};

/**
 * Catálogos de `/api/parametros/citizen/*`. El PUT exige código y nombre: se parte del registro actual, no del que
 * tenía abierto la pantalla, y se conservan los campos que esta no edita.
 */
const deParametros = (ruta: string, conEstado: boolean, etiqueta: string, codigoAutomatico = false): Especial => {
  const aRegistro = (d: Dto): Registro => ({ id: d.id as number, codigo: txt(d.code), nombre: txt(d.name), ...(conEstado ? { estado: d.active === false ? "I" : "A" } : {}) });
  const leer = () => parametrosFetch.get<Dto[]>(ruta, { revalidate: 0 });
  const guardado = (d: Dto): Registro => {
    revalidateTag(etiqueta);
    return aRegistro(d);
  };
  const actualizar = async (id: unknown, cambios: Dto) => {
    const actual = { ...(await parametrosFetch.get<Dto>(`${ruta}/${id}`, { revalidate: 0 })) };
    for (const k of ["id", "deleted", "usr_crea", "usr_mod", "created_at", "updated_at"]) delete actual[k];
    return guardado(await parametrosFetch.put<Dto>(`${ruta}/${id}`, { ...actual, ...cambios }));
  };
  return {
    list: async () => (await leer()).map(aRegistro).sort((x, y) => txt(x.codigo).localeCompare(txt(y.codigo), "es", { numeric: true })),
    async guardar(r, nuevo) {
      const datos: Dto = { name: txt(r.nombre).trim(), ...(codigoAutomatico ? {} : { code: txt(r.codigo).trim() }) };
      if (!nuevo) return actualizar(r.id, datos);
      if (codigoAutomatico) datos.code = String((await leer()).reduce((m, d) => Math.max(m, Number(d.code) || 0), 0) + 1);
      return guardado(await parametrosFetch.post<Dto>(ruta, conEstado ? { ...datos, active: true } : datos));
    },
    async cambiarEstado(id, estado) {
      if (!conEstado) throw new ServerApiError({ message: "Este catálogo no maneja estado en parametros.", status: 409 });
      await actualizar(id, { active: estado === "A" });
    },
  };
};
/** Como en el PHP (TipoParentesco), el código del parentesco es consecutivo y no se edita. */
ESPECIALES.parentescos = deParametros(RUTA_PARENTESCOS, true, ETIQUETA_PARENTESCOS, true);
ESPECIALES["estado-civil"] = deParametros(RUTA_ESTADOS_CIVILES, true, ETIQUETA_ESTADOS_CIVILES);
ESPECIALES["pertenencia-etnica"] = deParametros(RUTA_ETNIAS, true, ETIQUETA_ETNIAS);
/** parametros no guarda estado en los tipos de documento: solo los borra, y no permite recuperarlos. */
ESPECIALES.documentos = deParametros(RUTA_DOCUMENTOS, false, ETIQUETA_DOCUMENTOS);
/** Tabla base CUOC: parametros solo permite consultarla y cargarla en bloque. */
const PROFESIONES_CONSULTA = "Las profesiones son el catálogo CUOC de parametros y solo se consultan.";
ESPECIALES.profesiones = {
  list: async () => (await parametrosFetch.get<Dto[]>(RUTA_PROFESIONES, { revalidate: 300 })).map((d) => ({ id: txt(d.code), codigo: txt(d.code), nombre: txt(d.description), estado: d.active === false ? "I" : "A" })),
  async guardar() {
    throw new ServerApiError({ message: PROFESIONES_CONSULTA, status: 409 });
  },
  async cambiarEstado() {
    throw new ServerApiError({ message: PROFESIONES_CONSULTA, status: 409 });
  },
};
/** Municipios DIVIPOLA de parametros (vía perseo_java). Se administran allí; aquí solo se consultan. */
const CIUDADES_CONSULTA = "Las ciudades son el catálogo de municipios de parametros y solo se consultan.";
ESPECIALES.ciudades = {
  list: async () => {
    const departamentos = await listaCruda("/catalogs/states");
    const porDepartamento = await Promise.all(
      departamentos.map(async (d) =>
        (await listaCruda(`/catalogs/states/${txt(d.id)}/cities`)).map((c) => ({
          id: txt(d.id).padStart(2, "0") + txt(c.id).padStart(3, "0"),
          nombre: txt(c.name),
          departamento: txt(d.name),
          pais: "Colombia",
        })),
      ),
    );
    return porDepartamento.flat();
  },
  async guardar() {
    throw new ServerApiError({ message: CIUDADES_CONSULTA, status: 409 });
  },
  async cambiarEstado() {
    throw new ServerApiError({ message: CIUDADES_CONSULTA, status: 409 });
  },
};

export const tieneEndpoint = (tipo: TipoRegistro) => tipo in ADAPTADORES || tipo in ESPECIALES;

export const registroPerseo = {
  async list(tipo: TipoRegistro): Promise<Registro[]> {
    if (ESPECIALES[tipo]) return ESPECIALES[tipo].list();
    const a = ADAPTADORES[tipo]!;
    const datos = (await listaCruda(a.ruta)).filter((d) => !a.filtro || a.filtro(d));
    return Promise.all(datos.map((d) => a.aRegistro(d, REF)));
  },
  async guardar(tipo: TipoRegistro, r: Registro, nuevo: boolean): Promise<Registro> {
    if (ESPECIALES[tipo]) return ESPECIALES[tipo].guardar(r, nuevo);
    const a = ADAPTADORES[tipo]!;
    const previo: Dto = r._dto ? JSON.parse(String(r._dto)) : {};
    for (const k of ["id", "active", "legacy_id"]) delete previo[k];
    const cuerpo = { ...(await a.aDto(r, REF, previo)), ...(nuevo ? { ...a.alCrear, ...a.alCrearDe?.(r) } : {}) };
    const id = r._dto ? JSON.parse(String(r._dto)).id : r.id;
    const d = nuevo ? await perseoFetch.post<Dto>(a.ruta, cuerpo) : await perseoFetch.put<Dto>(`${a.ruta}/${id}`, cuerpo);
    return a.aRegistro(d, REF);
  },
  async cambiarEstado(tipo: TipoRegistro, id: Registro[string], estado: "A" | "I"): Promise<void> {
    if (ESPECIALES[tipo]) return ESPECIALES[tipo].cambiarEstado(id, estado);
    const a = ADAPTADORES[tipo]!;
    // Algunas pantallas identifican el registro por su código (p. ej. centros de operación).
    const d = (await listaCruda(a.ruta)).find((x) => x.id === id || (x.code !== undefined && x.code === id));
    await perseoFetch.post(`${a.ruta}/${d?.id ?? id}/${estado === "A" ? "activate" : "deactivate"}`);
  },
};
