/** @format */

import "server-only";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";

export type EmpleadoDemo = IEmpleado;

/**
 * Datos de ejemplo compartidos por las pantallas mientras perseo_java no expone el servicio
 * correspondiente. Son ficticios y deterministas (mismo resultado en servidor y cliente).
 * Los catálogos siguen los nombres y códigos que usa el PHP `hvempleado`.
 */

/** Generador pseudoaleatorio determinista (mulberry32). */
export function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const elegir = <T,>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!;
export const entre = (r: () => number, min: number, max: number) => Math.round(min + r() * (max - min));
export const redondear = (v: number, m = 100) => Math.round(v / m) * m;

const NOMBRES = [
  "Laura Marcela", "Juan Pablo", "Andrés Felipe", "María Fernanda", "Carlos Andrés", "Diana Patricia",
  "Jorge Iván", "Paula Andrea", "Luis Fernando", "Natalia", "Santiago", "Valentina", "Alejandro",
  "Catalina", "Julián David", "Sandra Milena", "Óscar Eduardo", "Ángela María", "Camilo", "Lina Marcela",
  "Daniel Esteban", "Carolina", "Mauricio", "Yuliana", "Sebastián", "Adriana", "Héctor Fabio", "Mónica",
];
const APELLIDOS = [
  "Gómez", "Rodríguez", "Martínez", "López", "García", "Ramírez", "Hernández", "Osorio", "Restrepo", "Giraldo",
  "Arango", "Cardona", "Valencia", "Ospina", "Quintero", "Castaño", "Henao", "Londoño", "Salazar", "Montoya",
  "Zapata", "Cárdenas", "Morales", "Agudelo", "Vargas", "Bedoya", "Toro", "Mejía",
];

export const UNIDADES = ["Salud", "Educación", "Recreación y turismo", "Vivienda", "Subsidio familiar", "Administrativa"] as const;
export const AREAS = ["Talento humano", "Contabilidad", "IPS Comfenalco", "Colegio Comfenalco", "Parque Los Arrieros", "Tesorería", "Sistemas", "Mercadeo"] as const;
export const CARGOS = [
  "Auxiliar administrativo", "Profesional de nómina", "Enfermera jefe", "Médico general", "Docente de primaria",
  "Analista contable", "Coordinador de talento humano", "Auxiliar de enfermería", "Recreador", "Ingeniero de sistemas",
  "Asesor comercial", "Tesorero",
] as const;
export const CIUDADES = ["Armenia", "Calarcá", "La Tebaida", "Montenegro", "Quimbaya", "Circasia", "Filandia", "Salento", "Pereira"] as const;
export const EPS = ["Nueva EPS", "Sanitas EPS", "Salud Total EPS", "Sura EPS", "Asmet Salud", "Famisanar"] as const;
export const AFP = ["Porvenir", "Protección", "Colfondos", "Colpensiones", "Skandia"] as const;
export const CESANTIAS = ["Porvenir", "Protección", "Colfondos", "Fondo Nacional del Ahorro", "Skandia"] as const;
export const ARL = ["ARL Sura", "Positiva", "Colmena", "Bolívar"] as const;
export const CAJAS = ["Comfenalco Quindío"] as const;
export const BANCOS = ["Bancolombia", "Davivienda", "Banco de Bogotá", "BBVA", "Banco Agrario", "Daviplata", "Banco Caja Social"] as const;
export const TIPOS_CONTRATO = ["Término indefinido", "Término fijo", "Obra o labor", "Aprendizaje SENA", "Prestación de servicios"] as const;
export const JORNADAS = ["Tiempo completo (47 h)", "Medio tiempo (24 h)", "Turnos rotativos", "Por horas"] as const;
export const CENTROS = [
  { codigo: "001", nombre: "Sede administrativa", subcentros: ["Gerencia", "Talento humano", "Financiera"] },
  { codigo: "010", nombre: "IPS Comfenalco", subcentros: ["Urgencias", "Consulta externa", "Odontología"] },
  { codigo: "020", nombre: "Colegio Comfenalco", subcentros: ["Primaria", "Bachillerato"] },
  { codigo: "030", nombre: "Parque Los Arrieros", subcentros: ["Operación", "Alimentos y bebidas"] },
  { codigo: "040", nombre: "Agencia de empleo", subcentros: ["Intermediación"] },
] as const;


const pad = (n: number) => String(n).padStart(2, "0");

/** Plantilla de 120 empleados ficticios. */
export const EMPLEADOS: EmpleadoDemo[] = (() => {
  const r = azar(424242);
  return Array.from({ length: 120 }, (_, i) => {
    const nombres = elegir(r, NOMBRES);
    const apellidos = `${elegir(r, APELLIDOS)} ${elegir(r, APELLIDOS)}`;
    const centro = elegir(r, CENTROS);
    const tipoContrato = i % 17 === 0 ? "Aprendizaje SENA" : elegir(r, TIPOS_CONTRATO.slice(0, 3));
    const anioIng = entre(r, 2008, 2026);
    const fechaIngreso = `${anioIng}-${pad(entre(r, 1, 12))}-${pad(entre(r, 1, 28))}`;
    const estado: EmpleadoDemo["estado"] = i % 13 === 5 ? "Retirado" : i % 29 === 7 ? "Inactivo" : "Activo";
    const sexo: "F" | "M" = /a$|Marcela|Patricia|Andrea|Natalia|Valentina|Catalina|Milena|María|Carolina|Mónica|Adriana|Yuliana/.test(nombres) ? "F" : "M";
    return {
      id: 1000 + i,
      cedula: String(entre(r, 10_000_000, 1_098_000_000)),
      tipoDocumento: i % 41 === 3 ? "PPT" : i % 37 === 2 ? "CE" : "CC",
      nombres,
      apellidos,
      nombre: `${nombres} ${apellidos}`,
      sexo,
      fechaNacimiento: `${entre(r, 1966, 2004)}-${pad(entre(r, 1, 12))}-${pad(entre(r, 1, 28))}`,
      ciudad: elegir(r, CIUDADES),
      correo: `${nombres.split(" ")[0]!.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")}.${apellidos.split(" ")[0]!.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")}@correo.com`,
      celular: `3${entre(r, 10, 23)} ${entre(r, 100, 999)} ${entre(r, 1000, 9999)}`,
      unidad: elegir(r, UNIDADES),
      area: elegir(r, AREAS),
      cargo: elegir(r, CARGOS),
      centro: `${centro.codigo} · ${centro.nombre}`,
      subcentro: elegir(r, centro.subcentros),
      tipoContrato,
      jornada: elegir(r, JORNADAS),
      fechaIngreso,
      fechaFinContrato: tipoContrato === "Término fijo" ? `2027-${pad(entre(r, 1, 6))}-${pad(entre(r, 1, 28))}` : null,
      salario: tipoContrato === "Aprendizaje SENA" ? 1_067_625 : redondear(entre(r, 1_423_500, 9_800_000), 1000),
      estado,
      eps: elegir(r, EPS),
      afp: elegir(r, AFP),
      cesantias: elegir(r, CESANTIAS),
      arl: "ARL Sura",
      riesgoArl: elegir(r, [1, 1, 1, 2, 3]),
      caja: CAJAS[0],
      banco: elegir(r, BANCOS),
      cuenta: String(entre(r, 10_000_000, 99_999_999)) + String(entre(r, 100, 999)),
      tipoEmpleado: tipoContrato === "Aprendizaje SENA" ? "Aprendiz" : i % 23 === 4 ? "Externo" : "Planta",
      estadoCivil: elegir(r, ["Soltero(a)", "Casado(a)", "Unión libre", "Divorciado(a)"]),
    };
  });
})();

export const ACTIVOS = EMPLEADOS.filter((e) => e.estado === "Activo");
export const empleadoPorId = (id: number | string) => EMPLEADOS.find((e) => String(e.id) === String(id));

/** Periodo de nómina de referencia para los ejemplos. */
export const PERIODO_ACTUAL = { anio: 2026, mes: 12, quincena: 2, texto: "Diciembre 2026 · Quincena 2" };

export const SMLV_2026 = 1_423_500;
