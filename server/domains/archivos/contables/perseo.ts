import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { aTablaReporte } from "../transferencias/perseo";
import type { IEncabezadoContable, ILineaContable, IMigracionSiesa, IResultadoContable, ITablaReporte } from "./types";

/** Contabilización de la nómina contra `/payroll/outputs/accounting` (ArchivosPlanosContabilidad del PHP). */
const C = "/payroll/outputs/accounting";
const n = (v: unknown) => Number(v ?? 0);
const id = (v: unknown) => (v === null || v === undefined ? null : Number(v));

const aEncabezado = (r: Dto): IEncabezadoContable => ({
  id: n(r.id),
  origen: txt(r.origin),
  fuente: txt(r.source),
  consecutivo: n(r.consec_doc),
  unidadId: id(r.business_unit_id),
  centro: txt(r.center),
  codigoDocumento: txt(r.document_code),
  numeroDocumento: txt(r.document_number),
  fechaDocumento: txt(r.document_date),
  tercero: txt(r.third_party),
  estadoDocumento: n(r.document_status),
  descripcion: txt(r.description),
  documentoSiesa: id(r.siesa_document_id),
});

/** AccountingLine expone campos públicos en camelCase (no es record): se leen ambas formas. */
const campo = (r: Dto, snake: string, camel: string) => r[snake] ?? r[camel];
const aLinea = (r: Dto): ILineaContable => ({
  id: id(r.id),
  fuente: txt(r.source),
  encabezadoId: id(campo(r, "header_id", "headerId")),
  empleadoId: id(campo(r, "employee_id", "employeeId")),
  conceptoId: id(campo(r, "concept_id", "conceptId")),
  cuenta: txt(r.account),
  unidadNegocio: txt(campo(r, "business_unit", "businessUnit")),
  centro: txt(r.center),
  subcentro: txt(campo(r, "sub_center", "subCenter")),
  tercero: txt(campo(r, "third_party", "thirdParty")),
  naturaleza: txt(r.nature),
  valor: n(r.value),
  descripcion: txt(r.description),
  estado: txt(r.status),
});

const aResultado = (r: Dto): IResultadoContable => ({
  cerrado: r.closed === true,
  encabezados: ((r.headers ?? []) as Dto[]).map(aEncabezado),
  lineas: ((r.lines ?? []) as Dto[]).map(aLinea),
  agrupado: ((r.grouped ?? []) as Dto[]).map(aLinea),
  advertencias: ((r.warnings ?? []) as unknown[]).map(txt),
});

export const contablePerseo = {
  async consultar(anio: number, mes: number, unidadId: number): Promise<IResultadoContable> {
    return aResultado(await perseoFetch.get<Dto>(`${C}/${anio}/${mes}/units/${unidadId}`));
  },
  async generar(anio: number, mes: number, unidadId: number): Promise<IResultadoContable> {
    return aResultado(await perseoFetch.post<Dto>(`${C}/${anio}/${mes}/units/${unidadId}`));
  },
  async monitor(anio: number, mes: number, unidadId: number): Promise<ITablaReporte[]> {
    return (await perseoFetch.get<Dto[]>(`/payroll/outputs/reports/monitors/causations/${anio}/${mes}/units/${unidadId}`)).map(aTablaReporte);
  },
  async pasarASiesa(unidadId: number): Promise<IMigracionSiesa[]> {
    return (await perseoFetch.post<Dto[]>(`${C}/units/${unidadId}/siesa`)).map((r) => ({
      encabezadoId: n(r.header_id),
      fuente: txt(r.source),
      anio: n(r.year),
      mes: n(r.month),
      documentoSiesa: id(r.siesa_document_id),
      omitido: r.skipped === true,
    }));
  },
};
