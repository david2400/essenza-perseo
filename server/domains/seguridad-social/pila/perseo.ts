import "server-only";

import { perseoArchivo, perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { IAporteEmpleado, IArchivoPila, IPlanillaPila, IUnidadPila } from "./types";

/**
 * Planilla PILA contra `/api/payroll/outputs/pila` (EstructuraAportes del PHP):
 * por año, mes y unidad de negocio (unidad de pago del área) se genera, consulta, descarga y cierra.
 * La planilla de pasantes solo se consulta y descarga (interns).
 */
const P = "/payroll/outputs/pila";
const n = (v: unknown) => Number(v ?? 0);

function aAporte(r: Dto): IAporteEmpleado {
  return {
    empleadoId: r.employee_id as number,
    cedula: txt(r.document),
    nombre: txt(r.name),
    tipoCotizante: txt(r.contributor_type),
    eps: txt(r.eps_name) || txt(r.eps_code),
    afp: txt(r.afp_name) || txt(r.afp_code),
    arl: txt(r.arl_name) || txt(r.arl_code),
    pension: n(r.pension),
    salud: n(r.health),
    riesgos: n(r.arl),
    caja: n(r.ccf),
    sena: n(r.sena),
    icbf: n(r.icbf),
    solidaridad: n(r.solidarity),
    subsistencia: n(r.subsistence),
  };
}

const ruta = (anio: number, mes: number, unidadId: number | null) => (unidadId === null ? `${P}/${anio}/${mes}/interns` : `${P}/${anio}/${mes}/units/${unidadId}`);

export const pilaPerseo = {
  /** Meses abiertos ([año, mes]) en los que se puede generar o ajustar la planilla. */
  async periodosAbiertos(): Promise<{ anio: number; mes: number }[]> {
    return (await perseoFetch.get<number[][]>(`${P}/open-periods`)).map(([anio, mes]) => ({ anio: anio!, mes: mes! }));
  },
  async unidades(): Promise<IUnidadPila[]> {
    const [unidades, generadas] = await Promise.all([listaCruda("/catalogs/business-units"), perseoFetch.get<number[]>(`${P}/generated-units`)]);
    return unidades.filter((u) => u.active !== false).map((u) => ({ id: u.id as number, nombre: txt(u.name), generada: generadas.includes(u.id as number) }));
  },
  async consultar(anio: number, mes: number, unidadId: number | null): Promise<IPlanillaPila> {
    if (unidadId === null) {
      const [encabezado, resumen] = await Promise.all([
        perseoFetch.get<Dto>(`${ruta(anio, mes, null)}/header`).catch(() => null),
        perseoFetch.get<Dto[]>(`${ruta(anio, mes, null)}/summary`),
      ]);
      return { anio, mes, unidadId, generada: resumen.length > 0, cerrada: false, encabezado: (encabezado?.values ?? {}) as Record<string, string>, advertencias: [], empleados: resumen.map(aAporte) };
    }
    const [estructura, resumen] = await Promise.all([perseoFetch.get<Dto>(ruta(anio, mes, unidadId)), perseoFetch.get<Dto[]>(`${ruta(anio, mes, unidadId)}/summary`)]);
    const encabezado = estructura.header as Dto | null;
    return {
      anio,
      mes,
      unidadId,
      generada: !!encabezado,
      cerrada: estructura.closed === true,
      encabezado: (encabezado?.values ?? {}) as Record<string, string>,
      advertencias: ((estructura.warnings ?? []) as unknown[]).map(txt),
      empleados: resumen.map(aAporte),
    };
  },
  async generar(anio: number, mes: number, unidadId: number): Promise<IPlanillaPila> {
    const r = await perseoFetch.post<Dto>(ruta(anio, mes, unidadId));
    const planilla = await pilaPerseo.consultar(anio, mes, unidadId);
    // Las advertencias solo vienen en la respuesta de la generación.
    return { ...planilla, advertencias: ((r.warnings ?? []) as unknown[]).map(txt) };
  },
  async cerrar(anio: number, mes: number, unidadId: number): Promise<IPlanillaPila> {
    const filas = await perseoFetch.post<number>(`${ruta(anio, mes, unidadId)}/close`);
    if (!filas) throw new ServerApiError({ message: "No había filas abiertas para cerrar en la planilla de la unidad.", status: 409 });
    return pilaPerseo.consultar(anio, mes, unidadId);
  },
  async archivo(anio: number, mes: number, unidadId: number | null): Promise<IArchivoPila> {
    return perseoArchivo(`${ruta(anio, mes, unidadId)}/file`);
  },
};
