import "server-only";

import { certificado220 } from "@/server/demo/informes";
import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { certificadoPerseo } from "./perseo";
import { CASILLAS, type ICertificado220, type ICertificadoAnio, type IClasificacionCertificado, type IConceptoCertificado, type IFilaCertificado } from "./types";

const CONCEPTOS_DEMO: IConceptoCertificado[] = [
  [1, "001", "Sueldo básico"], [2, "010", "Hora extra diurna"], [3, "015", "Bonificación"], [4, "030", "Prima de servicios"],
  [5, "031", "Vacaciones"], [6, "032", "Cesantías"], [7, "033", "Intereses de cesantías"], [8, "040", "Viáticos"],
  [9, "100", "Aporte salud"], [10, "101", "Aporte pensión"], [11, "102", "Fondo de solidaridad"], [12, "110", "Pensión voluntaria"],
  [13, "111", "Ahorro AFC"], [14, "120", "Retención en la fuente"],
].map(([id, codigo, nombre]) => ({ id: id as number, codigo: codigo as string, nombre: nombre as string }));
let clasificacionDemo: IClasificacionCertificado = {
  salario: [1, 2, 3], comisiones: [], prestaciones_sociales: [4, 5], viaticos: [8], otroIngreso: [], cesantias: [6, 7],
  totalIngreso: [1, 2, 3, 4, 5, 6, 7, 8], salud: [9], pension: [10, 11], aporteVoluntario: [12], aporteCuentasAFC: [13], retencion: [14],
};
const aprobadosDemo = new Set<number>([2025]);
const filaDemo = (c: ICertificado220, i: number): IFilaCertificado => ({
  empleadoId: c.empleadoId, cedula: c.cedula, nombre: c.nombre, inicio: `${c.anio}-01-01`, fin: `${c.anio}-12-31`, expedicion: i % 5 === 0 ? null : `${c.anio + 1}-03-15`,
  salario: c.salarios, comisiones: 0, prestaciones: c.prestaciones, viaticos: c.viaticos, otrosIngresos: c.otrosPagos, cesantias: c.cesantiasFondo,
  totalIngresos: c.totalIngresos + c.cesantiasFondo, salud: c.salud, pension: c.pension, aporteVoluntario: c.pensionesVoluntarias, afc: c.afc, retencion: c.retencion,
});

const validarAnio = (anio: number) => {
  if (!Number.isInteger(anio) || anio < 2000 || anio > 2100) throw new ServerApiError({ message: "Indique un año válido.", status: 400 });
};

/** Certificado de ingresos y retenciones por año (IngresosYRetencion del PHP) y clasificación de conceptos. */
export const certificadoRepository = {
  /** Certificado 220 individual con la distribución anterior (solo demo; se conserva por compatibilidad). */
  async obtener(empleadoId: number, anio: number): Promise<ICertificado220> {
    const c = certificado220(empleadoId, anio);
    if (!c) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    return c;
  },
  async conceptos(): Promise<IConceptoCertificado[]> {
    return modoDemo() ? CONCEPTOS_DEMO : certificadoPerseo.conceptos();
  },
  async clasificacion(): Promise<IClasificacionCertificado> {
    return modoDemo() ? clasificacionDemo : certificadoPerseo.clasificacion();
  },
  async guardarClasificacion(c: IClasificacionCertificado): Promise<IClasificacionCertificado> {
    // Como el PHP: salario y total de ingresos deben tener al menos un concepto.
    for (const k of CASILLAS) if (k.obligatoria && !c[k.clave]?.length) throw new ServerApiError({ message: `Seleccione los conceptos de ${k.texto.toLowerCase()}.`, status: 400 });
    const limpio = Object.fromEntries(CASILLAS.map((k) => [k.clave, [...new Set((c[k.clave] ?? []).map(Number).filter((x) => x > 0))]])) as IClasificacionCertificado;
    if (modoDemo()) clasificacionDemo = limpio;
    else await certificadoPerseo.guardarClasificacion(limpio);
    return limpio;
  },
  async anio(anio: number): Promise<ICertificadoAnio> {
    validarAnio(anio);
    if (!modoDemo()) return certificadoPerseo.anio(anio);
    const filas = ACTIVOS.slice(0, 60).map((e, i) => filaDemo(certificado220(e.id, anio)!, i));
    return { anio, aprobado: aprobadosDemo.has(anio), filas };
  },
  async aprobar(anio: number): Promise<number> {
    validarAnio(anio);
    if (!modoDemo()) return certificadoPerseo.aprobar(anio);
    aprobadosDemo.add(anio);
    return Math.min(60, ACTIVOS.length);
  },
  async quitarAprobacion(anio: number): Promise<void> {
    validarAnio(anio);
    if (!modoDemo()) return certificadoPerseo.quitarAprobacion(anio);
    aprobadosDemo.delete(anio);
  },
};
