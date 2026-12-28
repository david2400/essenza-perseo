import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { CASILLAS, type ICertificadoAnio, type IClasificacionCertificado, type IConceptoCertificado } from "./types";

const P = "/payroll/withholding/income-certificate";
const n = (v: unknown) => Number(v ?? 0);
const f10 = (v: unknown) => (v ? txt(v).slice(0, 10) : null);

/** Certificado de ingresos y retenciones (Retencion_controller::IngresosYRetencion, ponerVoBo, quitarVoBo). */
export const certificadoPerseo = {
  async conceptos(): Promise<IConceptoCertificado[]> {
    return (await listaCruda("/payroll/concepts")).map((c) => ({ id: n(c.id), codigo: txt(c.code), nombre: txt(c.name) }));
  },
  async clasificacion(): Promise<IClasificacionCertificado> {
    const r = await perseoFetch.get<Record<string, unknown>>(`${P}/boxes`);
    return Object.fromEntries(CASILLAS.map((c) => [c.clave, Array.isArray(r[c.clave]) ? (r[c.clave] as unknown[]).map(Number) : []])) as IClasificacionCertificado;
  },
  async guardarClasificacion(c: IClasificacionCertificado): Promise<void> {
    await perseoFetch.put(`${P}/boxes`, c);
  },
  async anio(anio: number): Promise<ICertificadoAnio> {
    const r = await perseoFetch.get<Dto>(`${P}/${anio}`);
    return {
      anio: n(r.year) || anio,
      aprobado: r.approved === true,
      filas: ((r.rows as Dto[] | undefined) ?? []).map((x) => ({
        empleadoId: n(x.employee_id),
        cedula: txt(x.document_number).trim(),
        nombre: txt(x.full_name).trim(),
        inicio: f10(x.start_date),
        fin: f10(x.end_date),
        expedicion: f10(x.issue_date),
        salario: n(x.salary),
        comisiones: n(x.commissions),
        prestaciones: n(x.social_benefits),
        viaticos: n(x.travel_allowances),
        otrosIngresos: n(x.other_income),
        cesantias: n(x.severance),
        totalIngresos: n(x.total_income),
        salud: n(x.health),
        pension: n(x.pension),
        aporteVoluntario: n(x.voluntary_contribution),
        afc: n(x.afc_contribution),
        retencion: n(x.withholding),
      })),
    };
  },
  async aprobar(anio: number): Promise<number> {
    const r = await perseoFetch.post<Dto>(`${P}/${anio}/approval`, {});
    return n(r?.employees);
  },
  async quitarAprobacion(anio: number): Promise<void> {
    await perseoFetch.delete(`${P}/${anio}/approval`);
  },
};
