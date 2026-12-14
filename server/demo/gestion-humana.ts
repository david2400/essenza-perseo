/** @format */

import "server-only";
import type { IContrato } from "@/server/domains/gestion-humana/contratos/types";
import type { IAspirante, EstadoAspirante } from "@/server/domains/gestion-humana/aspirantes/types";
import type { IActualizacion } from "@/server/domains/gestion-humana/actualizaciones/types";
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


export const ACTUALIZACIONES: IActualizacion[] = ACTIVOS.slice(3, 15).map((e, i) => ({
  id: 900 + i,
  empleado: e,
  fecha: `2026-12-${String(12 - (i % 10)).padStart(2, "0")}`,
  estado: i < 8 ? "Pendiente" : i % 2 ? "Aprobado" : "Rechazado",
  cambios: [
    { campo: "Dirección de residencia", actual: "Cra 14 # 12-30", nuevo: `Calle ${20 + i} # ${i + 5}-1${i}` },
    { campo: "Barrio", actual: "Centro", nuevo: i % 2 ? "La Castellana" : "Los Profesionales" },
    { campo: "Ciudad", actual: e.ciudad, nuevo: i % 3 ? e.ciudad : "Calarcá" },
    { campo: "Teléfono móvil", actual: e.celular, nuevo: `3${10 + i} 555 ${1000 + i * 37}` },
    { campo: "Correo electrónico", actual: e.correo, nuevo: e.correo.replace("correo.com", "gmail.com") },
    { campo: "Estado civil", actual: e.estadoCivil, nuevo: i % 4 ? e.estadoCivil : "Unión libre" },
    { campo: "Ocupación de la pareja", actual: "—", nuevo: i % 4 ? "—" : "Independiente" },
    { campo: "Contacto de emergencia", actual: "—", nuevo: `Rosa ${e.apellidos.split(" ")[0]} · 310 222 ${3000 + i}` },
  ],
}));

/* Vinculación ------------------------------------------------------------------------------------*/


export const VINCULACIONES: IVinculacion[] = (() => {
  const r = azar(31);
  return Array.from({ length: 24 }, (_, i) => ({
    id: 3000 + i,
    fecha: `2026-${String(entre(r, 7, 12)).padStart(2, "0")}-${String(entre(r, 1, 28)).padStart(2, "0")}`,
    solicitante: elegir(r, ACTIVOS).nombre,
    unidad: elegir(r, UNIDADES),
    area: elegir(r, AREAS),
    cargo: elegir(r, CARGOS),
    tipoContrato: elegir(r, TIPOS_CONTRATO.slice(0, 3)),
    motivo: elegir(r, ["Vacante nueva", "Reemplazo por retiro", "Reemplazo por licencia", "Incremento de demanda"]),
    candidato: ASPIRANTES[i]!.nombre,
    cedula: ASPIRANTES[i]!.cedula,
    fechaInicio: `2027-01-${String(entre(r, 2, 28)).padStart(2, "0")}`,
    salario: redondear(entre(r, 1_423_500, 5_500_000), 1000),
    estado: elegir(r, ["Solicitada", "VoBo jefe", "Gestión humana", "Contratado", "Contratado", "Rechazada"] as const),
  }));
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
    return {
      id: i + 1,
      cedula: e.cedula,
      nombre: e.nombre,
      tipo: elegir(r, ["Disciplinaria (Procuraduría)", "Fiscal (Contraloría)", "Penal (Policía)", "Medidas correctivas (RNMC)"]),
      fechaConsulta: `2026-${String(entre(r, 1, 12)).padStart(2, "0")}-${String(entre(r, 1, 28)).padStart(2, "0")}`,
      resultado: elegir(r, ["Sin registros", "Sin registros", "Sin registros", "Con registros"]),
      usuario: elegir(r, ["dlopez", "mgiraldo"]),
      estado: "A",
    };
  });
})();

