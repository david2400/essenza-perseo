import "server-only";

import { ESTUDIOS, PERSONAS_A_CARGO } from "@/server/demo/gestion-humana";
import type { IConyuge, IConyugeForm, IEstudio, IEstudioForm, IOpcion, IOpcionesHojaVida, IPersonaACargo, IPersonaACargoForm } from "./types";

/** Familia y estudios de ejemplo, en memoria (solo con PERSEO_DEMO=true; son los mismos para todos los empleados). */
const op = (...textos: string[]) => textos.map((t) => ({ valor: t, texto: t, activo: true }));
export const ETNIAS_DEMO: IOpcion[] = ["Ninguna", "Indígena", "Afrocolombiano", "Raizal", "Palenquero", "Rrom"].map((texto, i) => ({ valor: String(i + 1), texto, activo: true }));
export const OPCIONES_DEMO: Omit<IOpcionesHojaVida, "tiposDocumento"> = {
  parentescos: op("Hijo", "Hija", "Padre", "Madre", "Hermano(a)", "Hijastro(a)"),
  tiposEstudio: op("Bachiller", "Técnico", "Tecnólogo", "Profesional", "Especialización", "Maestría"),
  tiposPeriodo: op("Semestre", "Año"),
};
const nombres = (completo: string) => {
  const p = completo.split(" ");
  return p.length > 3 ? { nombre1: p[0]!, nombre2: p[1]!, apellido1: p[2]!, apellido2: p.slice(3).join(" ") } : { nombre1: p[0] ?? "", nombre2: "", apellido1: p[1] ?? "", apellido2: p[2] ?? "" };
};
const completo = (d: IPersonaACargoForm | IConyugeForm) => [d.nombre1, d.nombre2, d.apellido1, d.apellido2].filter(Boolean).join(" ");
const siguiente = (lista: { id: number }[]) => Math.max(0, ...lista.map((x) => x.id)) + 1;

const persona = (id: number, d: IPersonaACargoForm): IPersonaACargo => ({
  id, identificacion: d.documento, nombre: completo(d), sexo: d.sexo, fechaNacimiento: d.fechaNacimiento, ocupacion: d.ocupacion, parentesco: d.parentesco,
  dependiente: true, estado: "A", formulario: d,
});
const estudio = (id: number, d: IEstudioForm, ciudad: string): IEstudio => ({
  id, tipo: d.tipo, titulo: d.titulo, institucion: d.institucion, periodos: Number(d.periodos), tipoPeriodo: d.tipoPeriodo, finalizado: d.finalizado === "S",
  anio: d.finalizado === "S" ? Number(d.anio) : null, ciudad, soporte: d.soporte, formulario: d,
});

let personas: IPersonaACargo[] = PERSONAS_A_CARGO.map((p) =>
  persona(p.id, { tipoDocumento: "TI", documento: p.identificacion, ...nombres(p.nombre), sexo: p.sexo, fechaNacimiento: p.fechaNacimiento, ocupacion: p.ocupacion, parentesco: p.parentesco }),
);
let estudios: IEstudio[] = ESTUDIOS.map((e) =>
  estudio(e.id, { tipo: e.tipo, titulo: e.titulo, institucion: e.institucion, tipoPeriodo: "Semestre", periodos: String(e.periodos), finalizado: e.finalizado ? "S" : "N", anio: String(e.anio ?? ""), departamento: "63", ciudad: "1", soporte: "" }, e.ciudad),
);
const conyuge = (id: number, d: IConyugeForm): IConyuge => ({
  id, identificacion: d.documento, nombre: completo(d), fechaNacimiento: d.fechaNacimiento, sexo: d.sexo, ocupacion: d.ocupacion, empresa: d.empresa, cargo: d.cargo,
  salario: d.salario ? Number(d.salario) : null, formulario: d,
});
let pareja: IConyuge | null = conyuge(1, {
  tipoDocumento: "CC", documento: "1094556778", nombre1: "Ricardo", nombre2: "", apellido1: "Ríos", apellido2: "Mejía", sexo: "M", fechaNacimiento: "1986-08-12",
  ocupacion: "Empleado", empresa: "Café de Altura S.A.S.", cargo: "Supervisor", salario: "3200000", celular: "", telefonoEmpresa: "",
});

const poner = <T extends { id: number }>(lista: T[], x: T) => (lista.some((y) => y.id === x.id) ? lista.map((y) => (y.id === x.id ? x : y)) : [...lista, x]);

export const familiaDemo = {
  personas: () => personas,
  estudios: () => estudios,
  conyuge: () => pareja,
  guardarPersonaACargo(d: IPersonaACargoForm, id?: number) {
    personas = poner(personas, persona(id ?? siguiente(personas), d));
  },
  guardarConyuge(d: IConyugeForm, id?: number) {
    pareja = conyuge(id ?? 1, d);
  },
  guardarEstudio(d: IEstudioForm, ciudad: string, id?: number) {
    estudios = poner(estudios, estudio(id ?? siguiente(estudios), d, ciudad));
  },
  inactivar(recurso: "dependents" | "spouses" | "education", id: number) {
    if (recurso === "spouses") pareja = null;
    else if (recurso === "dependents") personas = personas.filter((x) => x.id !== id);
    else estudios = estudios.filter((x) => x.id !== id);
  },
};
