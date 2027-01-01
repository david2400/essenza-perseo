import "server-only";

import { cache } from "react";
import { parametrosFetch, perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, nombreDe, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ETIQUETA_PARENTESCOS, RUTA_PARENTESCOS } from "@/server/lib/parametros-catalogos";
import { normalizar } from "@/components/perseo/formato";
import { idsDeLugar, lugarDe } from "./lugares";
import type {
  IConyuge, IConyugeForm, IDatosPersona, IEstudio, IEstudioForm, IOpcion, IOpcionesHojaVida, IPersonaACargo, IPersonaACargoForm, IResultadoFamilia,
} from "./types";

/**
 * Cónyuge, personas a cargo y estudios: `/payroll/employees/{id}/spouses | dependents | education`.
 * Los datos de la persona (nombres, sexo, nacimiento) los guarda perseo_java en access_control cuando tiene documento.
 */
const fecha = (v: unknown) => txt(v).slice(0, 10);
const nulo = (v: string) => v.trim() || null;
const ruta = (empleadoId: number, recurso: string, id?: number) => `/payroll/employees/${empleadoId}/${recurso}${id ? `/${id}` : ""}`;

/** full_name solo viene sin persona en access_control; en los demás casos llegan los nombres por separado. */
export const nombreRelacionado = (d: Dto) =>
  [d.first_name, d.second_name, d.first_last_name, d.second_last_name].map((x) => txt(x).trim()).filter(Boolean).join(" ") || txt(d.full_name);

/** Nombre completo guardado en un solo campo (como en el PHP) -> cuatro campos. Al unirlos vuelve a quedar igual. */
function separarNombre(completo: string): [string, string, string, string] {
  const p = completo.trim().split(/\s+/).filter(Boolean);
  if (p.length <= 2) return [p[0] ?? "", "", p[1] ?? "", ""];
  if (p.length === 3) return [p[0]!, "", p[1]!, p[2]!];
  return [p[0]!, p[1]!, p[2]!, p.slice(3).join(" ")];
}

function datosPersona(d: Dto): IDatosPersona {
  const [nombre1, nombre2, apellido1, apellido2] = txt(d.first_name)
    ? [txt(d.first_name), txt(d.second_name), txt(d.first_last_name), txt(d.second_last_name)]
    : separarNombre(txt(d.full_name));
  return {
    tipoDocumento: txt(d.document_type), documento: txt(d.document_number), nombre1, nombre2, apellido1, apellido2,
    sexo: txt(d.sex), fechaNacimiento: fecha(d.birth_date), ocupacion: txt(d.occupation),
  };
}

const cuerpoPersona = (d: IDatosPersona) => ({
  document_type: nulo(d.documento) ? nulo(d.tipoDocumento) : null,
  document_number: nulo(d.documento),
  first_name: nulo(d.nombre1),
  second_name: nulo(d.nombre2),
  first_last_name: nulo(d.apellido1),
  second_last_name: nulo(d.apellido2),
  sex: nulo(d.sexo),
  birth_date: nulo(d.fechaNacimiento),
  occupation: nulo(d.ocupacion),
});

/** Si el documento ya era de una persona registrada, perseo_java conserva sus nombres: se avisa para que no sorprenda. */
function avisoPersona(d: IDatosPersona, guardado: Dto): IResultadoFamilia {
  const escrito = [d.nombre1, d.nombre2, d.apellido1, d.apellido2].map((x) => x.trim()).filter(Boolean).join(" ");
  const real = nombreRelacionado(guardado);
  if (!d.documento.trim() || !real || normalizar(real) === normalizar(escrito)) return {};
  return { aviso: `El documento ${d.documento.trim()} ya estaba registrado a nombre de ${real}. Se conservó ese nombre; si está mal, corríjalo con Editar.` };
}

/** Catálogo de parentescos de parametros (lectura pública). Vacío si el servicio no responde: se muestra el código. */
export const parentescos = cache(async (): Promise<IOpcion[]> => {
  try {
    const lista = await parametrosFetch.get<Dto[]>(RUTA_PARENTESCOS, { revalidate: 300, tags: [ETIQUETA_PARENTESCOS] });
    return lista.map((k) => ({ valor: txt(k.code), texto: txt(k.name) || txt(k.code), activo: k.active !== false }));
  } catch (error) {
    console.warn("[empleados] No se pudo consultar el catálogo de parentescos", error);
    return [];
  }
});
export const nombreParentesco = async (codigo: unknown) => (await parentescos()).find((k) => k.valor === txt(codigo))?.texto ?? txt(codigo);

const opcionesDe = async (catalogo: string): Promise<IOpcion[]> =>
  (await listaCruda(catalogo)).map((x) => ({ valor: txt(x.id), texto: txt(x.name), activo: x.active !== false }));

export const aConyuge = (c: Dto): IConyuge => ({
  id: c.id as number,
  identificacion: txt(c.document_number),
  nombre: nombreRelacionado(c),
  fechaNacimiento: fecha(c.birth_date),
  sexo: txt(c.sex),
  ocupacion: txt(c.occupation),
  empresa: txt(c.employer_name),
  cargo: txt(c.job_title),
  salario: c.salary === null || c.salary === undefined ? null : Number(c.salary),
  formulario: {
    ...datosPersona(c), salario: c.salary === null || c.salary === undefined ? "" : String(Number(c.salary)), empresa: txt(c.employer_name),
    cargo: txt(c.job_title), celular: txt(c.personal_phone), telefonoEmpresa: txt(c.work_phone),
  },
});

export const aPersonaACargo = async (d: Dto): Promise<IPersonaACargo> => ({
  id: d.id as number,
  identificacion: txt(d.document_number),
  nombre: nombreRelacionado(d),
  sexo: txt(d.sex),
  fechaNacimiento: fecha(d.birth_date),
  ocupacion: txt(d.occupation),
  parentesco: await nombreParentesco(d.kinship_code),
  dependiente: true,
  estado: d.status === "ACTIVE" ? "A" : "I",
  formulario: { ...datosPersona(d), parentesco: txt(d.kinship_code) },
});

export async function aEstudio(s: Dto): Promise<IEstudio> {
  const [tipo, tipoPeriodo, lugar] = await Promise.all([
    nombreDe("/catalogs/education-types", s.education_type_id),
    nombreDe("/catalogs/period-types", s.period_type_id),
    lugarDe(s.state_id, s.city_id),
  ]);
  return {
    id: s.id as number,
    tipo,
    titulo: txt(s.degree_title),
    institucion: txt(s.institution),
    periodos: Number(s.periods ?? 0),
    tipoPeriodo,
    finalizado: s.completed === true,
    anio: (s.completion_year as number | null) ?? null,
    ciudad: lugar ? lugar.nombre : `Código ${txt(s.city_id)}`,
    soporte: txt(s.support),
    pendiente: s.status === "PENDING",
    formulario: {
      tipo: txt(s.education_type_id), titulo: txt(s.degree_title), institucion: txt(s.institution), tipoPeriodo: txt(s.period_type_id),
      periodos: txt(s.periods), finalizado: s.completed === true ? "S" : "N", anio: txt(s.completion_year),
      departamento: lugar?.departamento ?? "", ciudad: lugar?.ciudad ?? "", soporte: txt(s.support),
    },
  };
}

export const familiaPerseo = {
  async opciones(): Promise<Omit<IOpcionesHojaVida, "tiposDocumento">> {
    const [k, tiposEstudio, tiposPeriodo] = await Promise.all([parentescos(), opcionesDe("/catalogs/education-types"), opcionesDe("/catalogs/period-types")]);
    return { parentescos: k, tiposEstudio, tiposPeriodo };
  },

  async guardarPersonaACargo(empleadoId: number, d: IPersonaACargoForm, id?: number): Promise<IResultadoFamilia> {
    const cuerpo = { ...cuerpoPersona(d), kinship_code: d.parentesco };
    const r = id ? await perseoFetch.put<Dto>(ruta(empleadoId, "dependents", id), cuerpo) : await perseoFetch.post<Dto>(ruta(empleadoId, "dependents"), cuerpo);
    return avisoPersona(d, r);
  },

  async guardarConyuge(empleadoId: number, d: IConyugeForm, id?: number): Promise<IResultadoFamilia> {
    const cuerpo = {
      ...cuerpoPersona(d), salary: d.salario.trim() ? Number(d.salario) : null, employer_name: nulo(d.empresa), job_title: nulo(d.cargo),
      personal_phone: nulo(d.celular), work_phone: nulo(d.telefonoEmpresa),
    };
    const r = id ? await perseoFetch.put<Dto>(ruta(empleadoId, "spouses", id), cuerpo) : await perseoFetch.post<Dto>(ruta(empleadoId, "spouses"), cuerpo);
    return avisoPersona(d, r);
  },

  /** Ciudad guardada del estudio (ids de parametros): se conserva si el formulario no la pudo mostrar. */
  async lugarEstudio(empleadoId: number, id?: number): Promise<[unknown, unknown]> {
    if (!id) return [null, null];
    const actual = (await perseoFetch.get<Dto[]>(ruta(empleadoId, "education"))).find((x) => x.id === id);
    return [actual?.state_id, actual?.city_id];
  },

  async guardarEstudio(empleadoId: number, d: IEstudioForm, id: number | undefined, guardado: [unknown, unknown]): Promise<IResultadoFamilia> {
    const [departamento, ciudad] = await idsDeLugar("ciudad del estudio", d.departamento, d.ciudad, guardado);
    const cuerpo = {
      education_type_id: Number(d.tipo), degree_title: nulo(d.titulo), institution: nulo(d.institucion), period_type_id: Number(d.tipoPeriodo),
      periods: Number(d.periodos), completed: d.finalizado === "S",
      // Un estudio viejo sin finalizar puede traer año: se conserva, como en el PHP (la pantalla lo borra al pasar a "No").
      completion_year: d.anio.trim() ? Number(d.anio) : null,
      state_id: departamento, city_id: ciudad, support: nulo(d.soporte),
    };
    if (id) await perseoFetch.put(ruta(empleadoId, "education", id), cuerpo);
    else await perseoFetch.post(ruta(empleadoId, "education"), cuerpo);
    return {};
  },

  async inactivar(empleadoId: number, recurso: "dependents" | "spouses" | "education", id: number): Promise<void> {
    await perseoFetch.post(`${ruta(empleadoId, recurso, id)}/deactivate`);
  },
};
