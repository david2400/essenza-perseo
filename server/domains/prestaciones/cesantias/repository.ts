import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { CESANTIAS } from "@/server/demo/prestaciones";
import type { IUnidadLiquidaCesantias } from "./types";

/** Generación de cesantías e intereses del año (Cesantias del PHP). */
let generadas = false;
let unidadesDemo: IUnidadLiquidaCesantias[] = [
  { id: 1, nombre: "Administración", activa: true, elegida: false },
  { id: 4, nombre: "Clínica", activa: true, elegida: true },
];

interface UnidadDto {
  id: number;
  name: string;
  active: boolean;
  selected: boolean;
}
const aUnidad = (d: UnidadDto): IUnidadLiquidaCesantias => ({ id: d.id, nombre: d.name, activa: d.active, elegida: d.selected });
const RUTA_UNIDADES = "/payroll/social-benefits/severance/units";

export const cesantiaRepository = {
  /** Unidades que liquidan cesantías anuales; sin configurar, perseo_java usa la 4 del PHP. */
  async unidades(): Promise<IUnidadLiquidaCesantias[]> {
    if (modoDemo()) return unidadesDemo;
    return (await perseoFetch.get<UnidadDto[]>(RUTA_UNIDADES)).map(aUnidad);
  },

  async guardarUnidades(ids: number[]): Promise<IUnidadLiquidaCesantias[]> {
    if (modoDemo()) return (unidadesDemo = unidadesDemo.map((u) => ({ ...u, elegida: ids.includes(u.id) })));
    return (await perseoFetch.put<UnidadDto[]>(RUTA_UNIDADES, { business_unit_ids: ids })).map(aUnidad);
  },

  async generar(anio: number): Promise<{ anio: number; funcionarios: number }> {
    if (!modoDemo()) {
      // SocialBenefitsController: generación de cesantías (clase C) del año para todos los empleados.
      const r = await perseoFetch.post<{ processed: number }>("/payroll/social-benefits/generate", { type: "C", year: anio });
      return { anio, funcionarios: r.processed };
    }
    generadas = true;
    return { anio, funcionarios: generadas ? CESANTIAS.length : 0 };
  },
};
