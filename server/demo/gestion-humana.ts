/** @format */

import "server-only";
import type { IContrato } from "@/server/domains/gestion-humana/contratos/types";
import type { IAspirante, EstadoAspirante } from "@/server/domains/gestion-humana/aspirantes/types";
import type { IActualizacion, IEstudioPendiente } from "@/server/domains/gestion-humana/actualizaciones/types";
import type { IVinculacion } from "@/server/domains/gestion-humana/vinculaciones/types";
import type { IInhabilidad } from "@/server/domains/gestion-humana/inhabilidades/types";

import { ACTIVOS, CARGOS, EMPLEADOS, AREAS, UNIDADES, TIPOS_CONTRATO, JORNADAS, azar, elegir, entre, redondear } from "./base";



const USUARIOS = ["dlopez", "mgiraldo", "acardona", "jrestrepo"];

/** Historial de contratos (con otro sí) de cada empleado. Valor hora = salario / 230 (jornada 46 h del ejemplo). */
export const CONTRATOS: IContrato[] = (() => {
  const r = azar(9911);
  const out: IContrato[] = [];
  let id = 1;
  EMPLEADOS.forEach((e) => {
    const n = entre(r, 1, 3);
    let salario = redondear(e.salario * 0.82, 1000);
    for (let k = 1; k <= n; k++) {
      const ultimo = k === n;
      const anio = Number(e.fechaIngreso.slice(0, 4)) + (k - 1) * 2;
      salario = ultimo ? e.salario : redondear(salario * 1.08, 1000);
      out.push({
        id: id++,
        empleadoId: e.id,
        empleado: e.nombre,
        cedula: e.cedula,
        nro: ultimo ? n : k,
        otroSi: k - 1,
        fechaInicio: k === 1 ? e.fechaIngreso : `${Math.min(anio, 2026)}-01-01`,
        fechaFin: ultimo ? e.fechaFinContrato : `${Math.min(anio + 1, 2026)}-12-31`,
        tipo: ultimo ? e.tipoContrato : elegir(r, TIPOS_CONTRATO.slice(0, 3)),
        jornada: e.jornada,
        salario,
        valorHora: Math.round(salario / 230),
        unidad: e.unidad,
        area: e.area,
        cargo: ultimo ? e.cargo : elegir(r, CARGOS),
        creadoPor: elegir(r, USUARIOS),
        fechaCreacion: k === 1 ? e.fechaIngreso : `${Math.min(anio, 2026)}-01-02`,
        fechaRetiro: ultimo && e.estado === "Retirado" ? "2026-11-30" : null,
        usuarioRetiro: ultimo && e.estado === "Retirado" ? "mgiraldo" : null,
        motivoRetiro: ultimo && e.estado === "Retirado" ? elegir(r, ["Renuncia voluntaria", "Terminación de contrato", "Mutuo acuerdo"]) : ultimo ? null : "Otro sí",
        observacion: ultimo ? "" : "Cambio de salario y cargo por otro sí.",
        estado: ultimo ? (e.estado === "Retirado" ? "R" : "A") : "I",
      });
    }
  });
  return out;
})();

export const contratosDe = (empleadoId: number) => CONTRATOS.filter((c) => c.empleadoId === empleadoId).sort((a, b) => b.nro - a.nro || b.otroSi - a.otroSi);

export const MOTIVOS_RETIRO = ["Renuncia voluntaria", "Terminación de contrato", "Despido con justa causa", "Despido sin justa causa", "Mutuo acuerdo", "Pensión", "Fallecimiento"];

/* Aspirantes -----------------------------------------------------------------------------------*/


export const ASPIRANTES: IAspirante[] = (() => {
  const r = azar(77);
  const estados: EstadoAspirante[] = ["Nuevo", "Nuevo", "En proceso", "Aprobado", "Contratado", "Contratado", "Rechazado"];
  return Array.from({ length: 46 }, (_, i) => {
    const base = EMPLEADOS[(i * 7) % EMPLEADOS.length]!;
    const nombre = `${base.nombres} ${base.apellidos.split(" ").reverse().join(" ")}`;
    return {
      id: 500 + i,
      nombre,
      cedula: String(entre(r, 1_000_000_000, 1_099_999_999)),
      celular: `3${entre(r, 10, 23)} ${entre(r, 100, 999)} ${entre(r, 1000, 9999)}`,
      correo: base.correo.replace("@", `${i}@`),
      vacante: elegir(r, CARGOS),
      fechaNacimiento: `${entre(r, 1975, 2005)}-0${entre(r, 1, 9)}-1${entre(r, 0, 9)}`,
      psicologo: elegir(r, ["Ángela Toro", "Mauricio Henao", "—"]),
      estado: elegir(r, estados),
      fechaRegistro: `2026-${String(entre(r, 9, 12)).padStart(2, "0")}-${String(entre(r, 1, 28)).padStart(2, "0")}`,
    };
  });
})();

/* Actualización de datos ------------------------------------------------------------------------*/


export const ACTUALIZACIONES: IActualizacion[] = ACTIVOS.slice(3, 11).map((e, i) => ({
  id: 900 + i,
  empleadoId: e.id,
  cedula: e.cedula,
  nombre: e.nombre,
  unidad: e.unidad,
  area: e.area,
  cargo: e.cargo,
  fecha: `2026-12-${String(12 - i).padStart(2, "0")}T09:30:00`,
}));

/** Propuesta de ActualizacionEmpleados con la forma de perseo_java (snake_case). */
export function propuestaDemo(cedula: string): Record<string, unknown> | null {
  const i = ACTUALIZACIONES.findIndex((a) => a.cedula === cedula);
  const a = ACTUALIZACIONES[i];
  const e = ACTIVOS.find((x) => x.cedula === cedula);
  if (!a || !e) return null;
  const [n1, ...n2] = e.nombres.split(" ");
  const [a1, ...a2] = e.apellidos.split(" ");
  return {
    id: a.id, employee_id: e.id, document_number: e.cedula, first_name: n1, second_name: n2.join(" "), first_last_name: a1, second_last_name: a2.join(" "),
    birth_date: e.fechaNacimiento, sex: e.sexo, marital_status: i % 4 ? e.estadoCivil : "Unión libre", blood_type: "O+",
    address: `Calle ${20 + i} # ${i + 5}-1${i}`, neighborhood: i % 2 ? "La Castellana" : "Los Profesionales", sector: "Urbano", residence_city_code: "63001", stratum: 3,
    email: e.correo.replace("correo.com", "gmail.com"), home_phone: "", mobile_phone: `3${10 + i} 555 ${1000 + i * 37}`, owns_house: i % 2 ? "S" : "N", owns_car: "N", owns_motorcycle: "S",
    contact_name: `Rosa ${a1}`, contact_phone: `310 222 ${3000 + i}`, contact_kinship_code: "MA", weight: 68, height: 1.7, bmi: 23.5, has_dependents: "S", has_studies: "S", has_habits: "N", modified_at: a.fecha,
  };
}

export const ESTUDIOS_PENDIENTES: IEstudioPendiente[] = ACTIVOS.slice(5, 9).map((e, i) => ({
  estudioId: 700 + i, empleadoId: e.id, cedula: e.cedula, tipo: i % 2 ? "Especialización" : "Técnico", titulo: i % 2 ? "Gerencia en salud" : "Auxiliar administrativo",
  institucion: "SENA", periodos: i % 2 ? 2 : 4, tipoPeriodo: "Semestre", finalizado: i % 2 === 0, unidad: e.unidad, area: e.area, cargo: e.cargo,
}));

/* Vinculación ------------------------------------------------------------------------------------*/


export const VINCULACIONES: IVinculacion[] = (() => {
  const r = azar(31);
  return Array.from({ length: 24 }, (_, i) => {
    const reemplazo = r() < 0.5;
    return {
      id: 3000 + i,
      fecha: `2026-${String(entre(r, 7, 12)).padStart(2, "0")}-${String(entre(r, 1, 28)).padStart(2, "0")}`,
      estado: i % 4 === 0 ? "Creado" : "En espera",
      fechaContratacion: i % 4 === 0 ? "2026-12-01" : null,
      solicitanteId: null,
      solicitanteCedula: elegir(r, ACTIVOS).cedula,
      motivo: elegir(r, ["Vacante nueva", "Reemplazo por retiro", "Reemplazo por licencia", "Incremento de demanda"]),
      tipoVacante: reemplazo ? "RE" : "CN",
      reemplazadoId: null,
      reemplazadoCedula: reemplazo ? elegir(r, ACTIVOS).cedula : "",
      cedula: ASPIRANTES[i]!.cedula,
      candidato: ASPIRANTES[i]!.nombre,
      celular: `310 555 ${1000 + i}`,
      unidadId: null,
      unidad: elegir(r, UNIDADES),
      areaId: null,
      area: elegir(r, AREAS),
      cargoId: null,
      cargo: elegir(r, CARGOS),
      tipoContratoId: null,
      tipoContrato: elegir(r, TIPOS_CONTRATO.slice(0, 3)),
      actividad: "",
      salario: redondear(entre(r, 1_423_500, 5_500_000), 1000),
      fechaInicio: `2027-01-${String(entre(r, 2, 28)).padStart(2, "0")}`,
      duracion: elegir(r, ["Indefinido", "6 meses", "1 año"]),
      programadorId: null,
      observacion: "",
      vobo: "",
    } satisfies IVinculacion;
  });
})();

/* Familia, estudios, hábitos, tallas ------------------------------------------------------------*/

export const PERSONAS_A_CARGO = [
  { id: 1, identificacion: "1094998877", nombre: "Samuel Ospina Ríos", sexo: "M", fechaNacimiento: "2014-05-21", ocupacion: "Estudiante", parentesco: "Hijo", dependiente: true, estado: "A" },
  { id: 2, identificacion: "1094911223", nombre: "Isabella Ospina Ríos", sexo: "F", fechaNacimiento: "2018-09-02", ocupacion: "Estudiante", parentesco: "Hija", dependiente: true, estado: "A" },
  { id: 3, identificacion: "24578963", nombre: "Gloria Inés Gómez", sexo: "F", fechaNacimiento: "1958-02-14", ocupacion: "Hogar", parentesco: "Madre", dependiente: false, estado: "A" },
];

export const ESTUDIOS = [
  { id: 1, tipo: "Profesional", titulo: "Enfermería", institucion: "Universidad del Quindío", periodos: 10, finalizado: true, anio: 2018, ciudad: "Armenia" },
  { id: 2, tipo: "Especialización", titulo: "Auditoría en salud", institucion: "Universidad La Gran Colombia", periodos: 2, finalizado: false, anio: null, ciudad: "Armenia" },
  { id: 3, tipo: "Bachiller", titulo: "Bachiller académico", institucion: "Colegio INEM José Celestino Mutis", periodos: 6, finalizado: true, anio: 2012, ciudad: "Armenia" },
];
export const PROFESIONES = ["Enfermería", "Auditoría en salud"];

export const HABITOS = [
  { id: 1, tipo: "Actividad física", calificador: "Frecuencia", opcion: "3 o más veces por semana" },
  { id: 2, tipo: "Consumo de tabaco", calificador: "Consumo", opcion: "No consume" },
  { id: 3, tipo: "Consumo de alcohol", calificador: "Frecuencia", opcion: "Ocasional" },
  { id: 4, tipo: "Alimentación", calificador: "Calidad", opcion: "Balanceada" },
];
export const ANTECEDENTES = [
  { id: 1, tipo: "Familiar", descripcion: "Hipertensión arterial (madre)" },
  { id: 2, tipo: "Personal", descripcion: "Alergia a la penicilina" },
];

export const TALLAS = [
  { prenda: "Camisa / blusa", talla: "M" },
  { prenda: "Pantalón", talla: "10" },
  { prenda: "Calzado", talla: "37" },
  { prenda: "Bata / uniforme antifluido", talla: "M" },
  { prenda: "Chaqueta", talla: "M" },
];

/* Inhabilidades ----------------------------------------------------------------------------------*/

export const INHABILIDADES: IInhabilidad[] = (() => {
  const r = azar(5150);
  return Array.from({ length: 18 }, (_, i) => {
    const e = EMPLEADOS[(i * 11 + 3) % EMPLEADOS.length]!;
    const mes = entre(r, 1, 12);
    return {
      id: i + 1,
      empleadoId: e.id,
      cedula: e.cedula,
      nombre: e.nombre,
      mes,
      anio: 2026,
      mesReporte: i % 5 === 0 ? 0 : mes,
      fechaIngreso: i % 5 === 0 ? e.fechaIngreso : null,
      archivo: `inhabilidad_${e.cedula}_2026_${String(mes).padStart(2, "0")}.pdf`,
    };
  });
})();

