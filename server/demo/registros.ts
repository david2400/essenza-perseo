/** @format */

import "server-only";
import { ACTIVOS, AFP, ARL, BANCOS, CARGOS, CENTROS, CESANTIAS, CIUDADES, EPS, UNIDADES, AREAS, azar, elegir, entre } from "./base";
import type { Registro, TipoRegistro } from "@/server/domains/tablas/registros/types";

/** Semillas de los catálogos administrables (tablas del PHP `hvempleado`). Datos ficticios. */
const r = azar(9091);
const nit = () => `${entre(r, 800, 900)}.${entre(r, 100, 999)}.${entre(r, 100, 999)}-${entre(r, 0, 9)}`;
const lista = (xs: readonly string[], extra?: (x: string, i: number) => Registro): Registro[] =>
  xs.map((x, i) => ({ id: i + 1, nombre: x, estado: i % 9 === 8 ? "I" : "A", ...(extra?.(x, i) ?? {}) }));

export const REGISTROS: Record<TipoRegistro, Registro[]> = {
  unidades: lista(UNIDADES, (_, i) => ({ tipo: i < 5 ? "Unidad" : "Departamento", jefe: String(1000 + entre(r, 0, 100)) })),
  areas: lista(AREAS, (_, i) => ({ unidad: UNIDADES[i % UNIDADES.length], unidadPago: UNIDADES[i % UNIDADES.length], jefe: String(1000 + entre(r, 0, 100)), coordinador: "" })),
  cargos: lista(CARGOS, (x) => ({ director: /Director|Jefe|Coordinador/i.test(x), dobleProgramacion: /Enfermer|Auxiliar/i.test(x), vacaciones: entre(r, 1, 3) })),
  "tipos-contrato": [
    { id: 1, nombre: "Término indefinido", tipoLegal: "Término indefinido", liquidacion: "Indefinida", base: "Salario fijo", frecuencia: "Quincenal", sena: true, icbf: true, caja: true, salud: true, afp: true, arl: true, prima: true, cesantias: true, vacaciones: true, estado: "A" },
    { id: 2, nombre: "Término fijo", tipoLegal: "Término fijo", liquidacion: "Fija", base: "Salario fijo", frecuencia: "Quincenal", sena: true, icbf: true, caja: true, salud: true, afp: true, arl: true, prima: true, cesantias: true, vacaciones: true, estado: "A" },
    { id: 3, nombre: "Obra o labor", tipoLegal: "Obra o labor", liquidacion: "Fija", base: "Salario fijo", frecuencia: "Quincenal", sena: true, icbf: true, caja: true, salud: true, afp: true, arl: true, prima: true, cesantias: true, vacaciones: true, estado: "A" },
    { id: 4, nombre: "Aprendiz SENA etapa lectiva", tipoLegal: "Aprendizaje", liquidacion: "Fija", base: "Salario fijo", frecuencia: "Mensual", sena: false, icbf: false, caja: false, salud: true, afp: false, arl: false, prima: false, cesantias: false, vacaciones: false, estado: "A" },
    { id: 5, nombre: "Aprendiz SENA etapa productiva", tipoLegal: "Aprendizaje", liquidacion: "Fija", base: "Salario fijo", frecuencia: "Mensual", sena: false, icbf: false, caja: false, salud: true, afp: false, arl: true, prima: false, cesantias: false, vacaciones: false, estado: "A" },
    { id: 21, nombre: "Pasante", tipoLegal: "Aprendizaje", liquidacion: "Fija", base: "Salario fijo", frecuencia: "Mensual", sena: false, icbf: false, caja: false, salud: true, afp: false, arl: true, prima: false, cesantias: false, vacaciones: false, estado: "A" },
    { id: 7, nombre: "Prestación de servicios", tipoLegal: "Prestación de servicios", liquidacion: "Fija", base: "Salario fijo", frecuencia: "Mensual", sena: false, icbf: false, caja: false, salud: false, afp: false, arl: false, prima: false, cesantias: false, vacaciones: false, estado: "I" },
  ],
  jornadas: [
    { id: 1, horario: "07:00-17:00|07:00-17:00|07:00-17:00|07:00-17:00|07:00-16:00|08:00-12:00|", nombre: "Administrativa 46h", tipo: "Fija", horasLiquidacion: 230, horasReales: 46, horasMaxTurno: 10, dominical: "No", estado: "A" },
    { id: 2, horario: "07:00-19:00||07:00-19:00||07:00-19:00|07:00-13:00|", nombre: "Asistencial 42h", tipo: "Fija", horasLiquidacion: 210, horasReales: 42, horasMaxTurno: 12, dominical: "Sí", estado: "A" },
    { id: 3, horario: "08:00-12:30|08:00-12:30|08:00-12:30|08:00-12:30|08:00-12:30|08:00-10:30|", nombre: "Medio tiempo", tipo: "Fija", horasLiquidacion: 115, horasReales: 23, horasMaxTurno: 6, dominical: "No", estado: "A" },
    { id: 4, horario: "07:00-19:00|19:00-07:00||07:00-19:00|19:00-07:00||07:00-19:00", nombre: "Turnos rotativos 12h", tipo: "Turnos", horasLiquidacion: 230, horasReales: 46, horasMaxTurno: 12, dominical: "Sí", estado: "A" },
    { id: 5, horario: "||||||", nombre: "Por horas", tipo: "Por horas", horasLiquidacion: 0, horasReales: 0, horasMaxTurno: 8, dominical: "No", estado: "A" },
  ],
  servicios: lista(["Urgencias", "UCI", "Hospitalización", "Cirugía", "Consulta externa", "Laboratorio", "Imágenes diagnósticas"]),
  eps: lista(EPS, (_, i) => ({ codigo: `EPS0${String(10 + i * 7).padStart(2, "0")}`, nit: nit() })),
  afp: lista(AFP, (_, i) => ({ codigo: `2304${i}`, nit: nit() })),
  cesantias: lista(CESANTIAS, (_, i) => ({ codigo: `2304${i}`, nit: nit() })),
  cajas: lista(["Comfenalco Quindío", "Comfamiliar Risaralda", "Comfandi"], (_, i) => ({ codigo: `CCF${30 + i}`, nit: nit() })),
  arl: lista(ARL, (_, i) => ({ codigo: `14-${18 + i}`, nit: nit() })),
  "tarifas-arl": [
    { id: 1, nombre: "Riesgo I", clase: "I", porcentaje: 0.522, estado: "A" },
    { id: 2, nombre: "Riesgo II", clase: "II", porcentaje: 1.044, estado: "A" },
    { id: 3, nombre: "Riesgo III", clase: "III", porcentaje: 2.436, estado: "A" },
    { id: 4, nombre: "Riesgo IV", clase: "IV", porcentaje: 4.35, estado: "A" },
    { id: 5, nombre: "Riesgo V", clase: "V", porcentaje: 6.96, estado: "A" },
  ],
  frecuencias: [
    { id: 1, nombre: "Mensual", codigo: "Mensual", dias: 30, diasPago: 30, novedades: true, estado: "A" },
    { id: 2, nombre: "Quincenal", codigo: "Quincenal", dias: 15, diasPago: 15, novedades: true, estado: "A" },
    { id: 3, nombre: "Mensual mes en curso", codigo: "Mensual mes en curso", dias: 30, diasPago: 30, novedades: false, estado: "I" },
  ],
  "tipos-periodo": [
    { id: 1, codigo: "NOM", nombre: "Nómina", legado: 1, estado: "A" },
    { id: 2, codigo: "PRI", nombre: "Prima de servicios", legado: 2, estado: "A" },
    { id: 3, codigo: "CES", nombre: "Cesantías", legado: 3, estado: "A" },
    { id: 4, codigo: "LIQ", nombre: "Liquidación definitiva", legado: 4, estado: "A" },
  ],
  "motivos-retiro": lista(["Renuncia voluntaria", "Terminación de contrato", "Despido con justa causa", "Despido sin justa causa", "Mutuo acuerdo", "Otro sí", "Pensión", "Fallecimiento"], (x) => ({
    efecto: /Renuncia|Pensión|Fallecimiento|Otro/.test(x) ? "Renuncia voluntaria" : /sin justa/.test(x) ? "Sin justa causa" : /Terminación/.test(x) ? "Vencimiento plazo fijo sin preaviso" : "Justa causa o mutuo acuerdo",
  })),
  "estado-civil": lista(["Soltero(a)", "Casado(a)", "Unión libre", "Divorciado(a)", "Viudo(a)"], (x) => ({ codigo: x[0] === "U" ? "U" : x[0] === "C" ? "C" : x[0] })),
  "pertenencia-etnica": lista(["Ninguna", "Indígena", "Afrocolombiano", "Raizal", "Palenquero", "Rrom"], (_x, i) => ({ codigo: String(i + 1) })),
  parentescos: lista(["Hijo(a)", "Cónyuge", "Compañero(a)", "Padre", "Madre", "Hermano(a)", "Hijastro(a)"]),
  "tipos-estudio": lista(["Primaria", "Bachiller", "Técnico", "Tecnólogo", "Profesional", "Especialización", "Maestría", "Doctorado"]),
  habitos: lista(["Fuma", "Consume alcohol", "Actividad física", "Horas de sueño", "Alimentación balanceada"]),
  antecedentes: lista(["Hipertensión", "Diabetes", "Cáncer", "Enfermedad cardiaca", "Asma", "Enfermedad mental"]),
  calificador: lista(["Frecuencia de consumo", "Frecuencia de actividad", "Sí / No"]),
  "opciones-calificador": lista(["Nunca", "Ocasional", "Mensual", "Semanal", "Diario", "Sí", "No"], (_, i) => ({ calificador: i < 5 ? "Frecuencia de consumo" : "Sí / No" })),
  profesiones: lista(["Enfermería", "Medicina general", "Contaduría pública", "Administración de empresas", "Psicología", "Licenciatura en educación", "Ingeniería de sistemas", "Auditoría en salud"]),
  bancos: lista(BANCOS, (_, i) => ({ codigo: String(1007 + i * 6), nit: nit() })),
  documentos: [
    { id: 1, codigo: "CC", nombre: "Cédula de ciudadanía", estado: "A" },
    { id: 2, codigo: "CE", nombre: "Cédula de extranjería", estado: "A" },
    { id: 3, codigo: "TI", nombre: "Tarjeta de identidad", estado: "A" },
    { id: 4, codigo: "PA", nombre: "Pasaporte", estado: "A" },
    { id: 5, codigo: "PEP", nombre: "Permiso especial de permanencia", estado: "I" },
    { id: 6, codigo: "PPT", nombre: "Permiso por protección temporal", estado: "A" },
  ],
  ciudades: CIUDADES.map((c, i) => ({ id: 63001 + i * 3, nombre: c, departamento: c === "Pereira" ? "Risaralda" : "Quindío", pais: "Colombia", estado: "A" })),
  "centros-trabajo": [
    { id: 1, codigo: "CT01", nombre: "Sede administrativa", tarifa: "Riesgo I", ciiu: "8430 · Actividades de planes de seguridad social", estado: "A" },
    { id: 2, codigo: "CT02", nombre: "IPS Comfenalco", tarifa: "Riesgo III", ciiu: "8610 · Actividades de hospitales y clínicas", estado: "A" },
    { id: 3, codigo: "CT03", nombre: "Colegio Comfenalco", tarifa: "Riesgo I", ciiu: "8521 · Educación básica secundaria", estado: "A" },
    { id: 4, codigo: "CT04", nombre: "Parque Los Arrieros", tarifa: "Riesgo II", ciiu: "9321 · Parques de atracciones", estado: "A" },
  ],
  centros: CENTROS.map((c, i) => ({ id: c.codigo, codigo: c.codigo, nombre: c.nombre, unidad: UNIDADES[i % UNIDADES.length], cuenta: `5105${String(i + 1).padStart(2, "0")}`, parafiscal: i % 2 ? "Sí" : "No", division: elegir(r, ["01", "02", "03"]), estado: "A" })),
  subcentros: CENTROS.flatMap((c, i) => c.subcentros.map((s, j) => ({ id: `${c.codigo}-${j + 1}`, centro: c.codigo, nombre: s, estado: "A", orden: i }))),
  conceptos: [
    ["001", "SUEBAS", "Devengo", "Sueldo básico", true, 1],
    ["002", "AUXTRA", "Devengo", "Auxilio de transporte", false, 2],
    ["010", "HED", "Devengo", "Hora extra diurna", true, 10],
    ["011", "HEN", "Devengo", "Hora extra nocturna", true, 11],
    ["012", "RN", "Devengo", "Recargo nocturno", true, 12],
    ["013", "HEFD", "Devengo", "Hora extra festiva diurna", true, 13],
    ["020", "INCEG", "Devengo", "Incapacidad enfermedad general", false, 20],
    ["021", "INCLAB", "Devengo", "Incapacidad laboral", false, 21],
    ["030", "VACDIS", "Devengo", "Vacaciones disfrutadas", true, 30],
    ["031", "VACDIN", "Devengo", "Vacaciones en dinero", false, 31],
    ["040", "PRIMA", "Devengo", "Prima de servicios", false, 40],
    ["041", "QUINQ", "Devengo", "Quinquenio", false, 41],
    ["100", "SALUD", "Deducción", "Aporte salud empleado", false, 100],
    ["101", "PENSION", "Deducción", "Aporte pensión empleado", false, 101],
    ["102", "FSP", "Deducción", "Fondo de solidaridad pensional", false, 102],
    ["110", "RETFTE", "Deducción", "Retención en la fuente", false, 110],
    ["120", "EMBARGO", "Deducción", "Embargo judicial", false, 120],
    ["130", "LIBRANZA", "Deducción", "Libranza", false, 130],
    ["131", "FONDOEMP", "Deducción", "Fondo de empleados", false, 131],
    ["132", "PUNTOVTA", "Deducción", "Crédito en puntos de venta", false, 132],
    ["140", "CREDEST", "Deducción", "Crédito de estudio", false, 140],
  ].map(([id, abreviado, tipo, nombre, salario, prioridad], i) => ({
    id: String(id),
    abreviado: String(abreviado),
    tipo: String(tipo),
    nombre: String(nombre),
    constituyeSalario: Boolean(salario),
    prioridad: Number(prioridad),
    nit: tipo === "Deducción" ? nit() : "",
    cuenta: tipo === "Devengo" ? `5105${String(i).padStart(2, "0")}` : `2370${String(i).padStart(2, "0")}`,
    grupo: tipo === "Devengo" ? "Devengados" : "Deducciones",
    descripcion: "",
    categoria: /Sueldo/.test(String(nombre)) ? "Salario" : /extra/.test(String(nombre)) ? "Hora extra" : /Recargo/.test(String(nombre)) ? "Recargo" : /Incapacidad|Licencia de mat/.test(String(nombre)) ? "Incapacidad" : /Vacaciones/.test(String(nombre)) ? "Vacaciones" : /Salud/.test(String(nombre)) ? "Salud" : /Pensión|solidaridad/.test(String(nombre)) ? "Pensión" : /Retención/.test(String(nombre)) ? "Retención" : /Embargo/.test(String(nombre)) ? "Embargo" : /Libranza|Crédito|Fondo de emp/.test(String(nombre)) ? "Préstamo" : /Auxilio/.test(String(nombre)) ? "Auxilio" : /Bonificación/.test(String(nombre)) ? "Bonificación" : "Otro",
    calculo: /Hora|Recargo/.test(String(nombre)) ? "Fórmula por horas" : /Salud|Pensión|solidaridad/.test(String(nombre)) ? "Porcentaje de una base" : "Manual desde novedad",
    base: /Salud|Pensión|solidaridad/.test(String(nombre)) ? "IBC seguridad social" : "",
    conceptoBase: "",
    gravable: Boolean(salario),
    baseSeguridadSocial: Boolean(salario),
    baseParafiscal: Boolean(salario),
    afectaCesantias: Boolean(salario),
    afectaPrima: Boolean(salario),
    afectaVacaciones: Boolean(salario),
    afectaSeguridadSocial: Boolean(salario),
    estado: "A",
  })),
  "tipos-dotacion": lista(["Uniforme asistencial", "Uniforme administrativo", "Elementos de protección", "Calzado"]),
  dotaciones: [
    { id: 1, codigo: "DOT-01", tipo: "Uniforme asistencial", nombre: "Uniforme asistencial", valor: 285000, articulos: 4, estado: "A" },
    { id: 2, codigo: "DOT-02", tipo: "Uniforme administrativo", nombre: "Uniforme administrativo", valor: 320000, articulos: 3, estado: "A" },
    { id: 3, codigo: "DOT-03", tipo: "Elementos de protección", nombre: "EPP mantenimiento", valor: 190000, articulos: 5, estado: "A" },
  ],
  articulos: lista(["Camisa antifluido", "Pantalón antifluido", "Zapato clínico", "Camisa manga larga", "Pantalón drill", "Botas de seguridad", "Guantes de nitrilo"], (_, i) => ({ tipo: i < 3 ? "Asistencial" : "Administrativo", valor: entre(r, 35, 120) * 1000 })),
  "tipos-articulo": lista(["Asistencial", "Administrativo", "Protección personal"]),
  proveedores: lista(["Confecciones El Quindío S.A.S.", "Dotaciones Médicas de Colombia", "Calzado Industrial Armenia"], () => ({ nit: nit(), telefono: `606 7${entre(r, 10, 99)} ${entre(r, 1000, 9999)}` })),
  puc: [
    ["SUEBAS", "Sueldo básico", "510506", "D", "001", "IPS", "250505", "C"],
    ["AUXTRA", "Auxilio de transporte", "510527", "D", "001", "IPS", "250505", "C"],
    ["HED", "Horas extras", "510515", "D", "002", "Urgencias", "250505", "C"],
    ["SALUD", "Aporte salud empleado", "237005", "C", "001", "Administración", "250505", "D"],
    ["PENSION", "Aporte pensión empleado", "238030", "C", "001", "Administración", "250505", "D"],
    ["RETFTE", "Retención en la fuente", "236505", "C", "001", "Administración", "250505", "D"],
    ["PRIMA", "Prima de servicios", "510536", "D", "003", "Colegio", "261015", "C"],
  ].map(([abreviado, nombre, cuenta, nat, co, cc, contra, natc], i) => ({ id: i + 1, abreviado, nombre, cuenta, naturaleza: nat, centroOperacion: co, centroCosto: cc, contrapartida: contra, naturalezaContrapartida: natc, estado: "A" })),
  acumuladores: lista(["Total devengado", "Total deducido", "Base seguridad social", "Base prestaciones", "Base retención"], (_, i) => ({ conceptos: entre(r, 3, 14) + i })),
  equivalencias: [
    { id: 1, origen: "001 · Sueldo básico", equivalencia: "201 · Retroactivo sueldo", estado: "A" },
    { id: 2, origen: "010 · Hora extra diurna", equivalencia: "210 · Retroactivo horas extras", estado: "A" },
    { id: 3, origen: "012 · Recargo nocturno", equivalencia: "212 · Retroactivo recargos", estado: "A" },
    { id: 4, origen: "030 · Vacaciones disfrutadas", equivalencia: "230 · Retroactivo vacaciones", estado: "I" },
  ],
  distribucion: ACTIVOS.slice(0, 12).flatMap((e, i) =>
    i % 3 === 0
      ? [
          { id: `${e.id}-1`, empleado: e.nombre, cedula: e.cedula, centroOperacion: "010", centroCosto: "Urgencias", porcentaje: 60, estado: "A" },
          { id: `${e.id}-2`, empleado: e.nombre, cedula: e.cedula, centroOperacion: "010", centroCosto: "Consulta externa", porcentaje: 40, estado: "A" },
        ]
      : [{ id: `${e.id}-1`, empleado: e.nombre, cedula: e.cedula, centroOperacion: e.centro.split(" · ")[0], centroCosto: e.subcentro, porcentaje: 100, estado: "A" }],
  ),
  "centros-usuario": [
    ["dlopez", "David López", "001", "Talento humano"],
    ["dlopez", "David López", "010", "Urgencias"],
    ["mgiraldo", "Marcela Giraldo", "010", "Consulta externa"],
    ["mgiraldo", "Marcela Giraldo", "020", "Primaria"],
    ["atoro", "Ángela Toro", "030", "Operación"],
  ].map(([usuario, nombre, co, cc], i) => ({ id: i + 1, usuario, nombre, centroOperacion: co, centroCosto: cc, estado: "A" })),
};

/** Opciones de selección para formularios de catálogo. */
export const NOMBRES_DE = (t: TipoRegistro) => REGISTROS[t].filter((x) => x.estado !== "I").map((x) => String(x.nombre));
