import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type { IEmpleadoDotacion, ITallasEmpleado, ITipoArticuloDotacion } from "./types";

/** Tallas por tipo de artículo y marca "recibe dotación" contra `/api/payroll/uniforms` (TallasEmpleado del PHP). */
const P = "/payroll/uniforms";

const aTallas = (d: Dto): ITallasEmpleado => ({
  empleadoId: Number(d.employee_id),
  recibeDotacion: d.receives_uniform === true,
  tallas: ((d.sizes ?? []) as Dto[]).map((s) => ({ tipoArticuloId: Number(s.article_type_id), tipoArticulo: txt(s.article_type), talla: txt(s.size).trim(), claseTalla: txt(s.size_kind).trim() })),
});

export const tallasPerseo = {
  async tiposArticulo(): Promise<ITipoArticuloDotacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/article-types`)).map((t) => ({ id: Number(t.id), nombre: txt(t.name), claseTalla: txt(t.size_kind).trim() }));
  },
  async empleados(unidadId: number | null, areaId: number | null): Promise<IEmpleadoDotacion[]> {
    const [filas, ident, unidades, areas] = await Promise.all([
      perseoFetch.get<Dto[]>(`${P}/employees/eligible`, { params: { businessUnitId: unidadId, areaId } }),
      identidadEmpleados(),
      listaCruda("/catalogs/business-units"),
      listaCruda("/catalogs/areas"),
    ]);
    const nombre = (xs: Dto[], id: unknown) => txt(xs.find((x) => x.id === id)?.name);
    return filas.map((e) => ({
      empleadoId: Number(e.employee_id),
      cedula: txt(e.document_number).trim(),
      nombre: ident.get(Number(e.employee_id))?.nombre ?? "",
      unidad: nombre(unidades, e.business_unit_id),
      area: nombre(areas, e.area_id),
      baseSalarial: txt(e.salary_basis).trim(),
      recibeDotacion: e.receives_uniform === true,
    }));
  },
  async tallas(empleadoId: number): Promise<ITallasEmpleado> {
    return aTallas(await perseoFetch.get<Dto>(`${P}/employees/${empleadoId}/sizes`));
  },
  async guardar(empleadoId: number, recibeDotacion: boolean, tallas: { tipoArticuloId: number; talla: string }[]): Promise<ITallasEmpleado> {
    const body = { receives_uniform: recibeDotacion, sizes: tallas.filter((t) => t.talla.trim()).map((t) => ({ article_type_id: t.tipoArticuloId, size: t.talla.trim() })) };
    return aTallas(await perseoFetch.put<Dto>(`${P}/employees/${empleadoId}/sizes`, body));
  },
  async eliminar(empleadoId: number): Promise<void> {
    await perseoFetch.delete(`${P}/employees/${empleadoId}/sizes`);
  },
  /** Empleado por cédula exacta (cargue masivo: el PHP también inscribe a quien aún no recibe dotación). */
  async porCedula(): Promise<Map<string, number>> {
    const ident = await identidadEmpleados();
    return new Map([...ident].map(([id, x]) => [x.cedula.trim(), id]));
  },
  /** Búsqueda por prefijo de documento entre los inscritos a dotación. */
  async inscritos(documento: string): Promise<{ empleadoId: number; cedula: string }[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/employees/enrolled`, { params: { document: documento } })).map((e) => ({ empleadoId: Number(e.employee_id), cedula: txt(e.document_number).trim() }));
  },
};
