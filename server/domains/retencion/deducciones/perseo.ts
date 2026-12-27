import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { IGuardarPerfilRetencion, IPerfilRetencion } from "./types";

/** Retención en la fuente del empleado contra `/payroll/outputs/withholding` (Retencion::deduccionRentas del PHP). */
const W = "/payroll/outputs/withholding/employees";
const n = (v: unknown) => Number(v ?? 0);

export const aPerfil = (r: Dto): IPerfilRetencion => ({
  id: n(r.id),
  procedimiento: n(r.procedure) === 2 ? 2 : 1,
  anio: n(r.year),
  periodo: n(r.period) === 2 ? 2 : 1,
  vivienda: n(r.housing),
  dependientes: n(r.dependent) > 0,
  salud: n(r.health),
  desde: r.from ? txt(r.from) : null,
  hasta: r.to ? txt(r.to) : null,
  ingresos: n(r.income),
  noConstitutivos: n(r.non_constitutive),
  gravadoUvt: n(r.taxable_income_uvt),
  deduccion: n(r.deduction),
  exenta: n(r.exempt),
  exentaTrabajo: n(r.exempt_work),
  porcentajeFijo: n(r.fixed_rate),
});

export const retencionPerseo = {
  async perfil(empleadoId: number, anio?: number, periodo?: number): Promise<IPerfilRetencion | null> {
    const params: Record<string, unknown> = {};
    if (anio) params.year = anio;
    if (periodo) params.period = periodo;
    try {
      const r = await perseoFetch.get<Dto | null>(`${W}/${empleadoId}`, { params });
      return r && typeof r === "object" && "procedure" in r ? aPerfil(r) : null;
    } catch (e) {
      // ResponseEntity.of: sin perfil activo en el año y semestre responde 404 (el PHP muestra el formulario vacío).
      if (e instanceof ServerApiError && e.status === 404) return null;
      throw e;
    }
  },
  async calcularPorcentaje(empleadoId: number, anio: number, periodo: number): Promise<IPerfilRetencion> {
    return aPerfil(await perseoFetch.post<Dto>(`${W}/${empleadoId}/fixed-rate/${anio}/${periodo}`));
  },
  async guardar(f: IGuardarPerfilRetencion): Promise<void> {
    await perseoFetch.put(`${W}/${f.empleadoId}`, { procedure: f.procedimiento, period2: f.procedimiento === 2 ? f.periodo : null, housing: f.vivienda, dependent: f.dependientes, health: f.salud });
  },
};
