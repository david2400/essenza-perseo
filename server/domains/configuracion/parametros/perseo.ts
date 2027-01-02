import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { IParametroNomina, IParametrosAnio } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Parámetros de nómina contra `/api/payroll/parameters`. En perseo_java cada parámetro (code) tiene
 * versiones con vigencia (valid_from / valid_to); la pantalla los muestra por año: el valor de un año
 * es la versión vigente al cierre de ese año. Guardar crea una versión nueva (nunca edita la anterior).
 */
function grupo(code: string): IParametroNomina["grupo"] {
  if (/^INDEMNIZACION/.test(code)) return "Indemnizaciones";
  if (/RENTA|^UVT$/.test(code)) return "Retención";
  if (/SALUD|PENSION|ARL/.test(code) && !/EXONERADO/.test(code)) return "Seguridad social";
  if (/CAJA|SENA|ICBF/.test(code)) return "Parafiscales";
  if (/CESANTIAS|PRIMA|VACACION/.test(code)) return "Prestaciones";
  if (/HORA|RECARGO|DOMINICAL|FESTIV|JORNADA/.test(code)) return "Jornada y recargos";
  return "Salarios";
}
function unidad(p: Dto): IParametroNomina["unidad"] {
  const code = txt(p.code);
  if (p.type === "PORCENTAJE") return "%";
  if (p.type === "FACTOR") return "factor";
  if (p.type === "BANDERA") return "sí/no";
  if (/HORAS/.test(code)) return "horas";
  if (/DIAS/.test(code)) return "días";
  if (/UVT/.test(code) && code !== "UVT") return "UVT";
  return "$";
}

const hoy = hoyColombia;

async function versiones(): Promise<Dto[][]> {
  // Los LEG_* se configuran en Valores de ley, que los valida y respeta la nómina asentada.
  const actuales = (await perseoFetch.get<Dto[]>("/payroll/parameters")).filter((p) => !txt(p.code).startsWith("LEG_"));
  return Promise.all(actuales.map((p) => perseoFetch.get<Dto[]>(`/payroll/parameters/by-code/${encodeURIComponent(txt(p.code))}/versions`)));
}

/** Versión vigente al 31 de diciembre del año (o hoy, si es el año en curso). */
function vigenteEn(vs: Dto[], anio: number, corte: string): Dto | undefined {
  const fin = anio === Number(corte.slice(0, 4)) ? corte : `${anio}-12-31`;
  return vs
    .filter((v) => txt(v.valid_from) <= fin && (!v.valid_to || txt(v.valid_to) >= `${anio}-01-01`))
    .sort((a, b) => txt(b.valid_from).localeCompare(txt(a.valid_from)))[0];
}

export const parametroNominaPerseo = {
  async list(): Promise<IParametrosAnio[]> {
    const todas = await versiones();
    const corte = hoy();
    const anioActual = Number(corte.slice(0, 4));
    const anios = [...new Set(todas.flat().map((v) => Number(txt(v.valid_from).slice(0, 4))).concat(anioActual))].filter((a) => a <= anioActual).sort((a, b) => b - a);
    return anios.map((anio) => ({
      anio,
      vigente: anio === anioActual,
      parametros: todas
        .map((vs) => vigenteEn(vs, anio, corte))
        .filter((v): v is Dto => !!v)
        .map((v) => ({ id: txt(v.code), grupo: grupo(txt(v.code)), nombre: txt(v.name), valor: Number(v.value), unidad: unidad(v), descripcion: txt(v.description) || undefined })),
    }));
  },
  async guardar(anio: number, parametros: IParametroNomina[]): Promise<IParametrosAnio> {
    const actual = (await parametroNominaPerseo.list()).find((a) => a.anio === anio);
    if (!actual) throw new ServerApiError({ message: `No existen parámetros para ${anio}.`, status: 404 });
    if (!actual.vigente) throw new ServerApiError({ message: "Sólo se pueden modificar los parámetros del año vigente.", status: 409 });
    const cambios = parametros.filter((p) => actual.parametros.find((x) => x.id === p.id)?.valor !== p.valor);
    for (const p of cambios) {
      await perseoFetch.post(`/payroll/parameters/by-code/${encodeURIComponent(p.id)}/versions`, { value: p.valor, valid_from: hoy(), description: p.descripcion ?? null });
    }
    return (await parametroNominaPerseo.list()).find((a) => a.anio === anio)!;
  },
};
