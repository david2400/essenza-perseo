import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { borradoresPerseo } from "./perseo";
import type { IBorradorAporte, IEmpleadoPila, ILineaPila, IRevisionBorradores } from "./types";

/**
 * Ajustes manuales de la planilla PILA (borradores) y su visto bueno.
 * PERSEO_DEMO=true: líneas y borradores de ejemplo en memoria; si no, perseo.ts.
 */
const pad = (v: number, n: number) => String(Math.max(0, Math.round(v))).padStart(n, "0");

function lineaDemo(empleadoId: number, id: number | null): ILineaPila {
  const e = ACTIVOS.find((x) => x.id === empleadoId)!;
  const [primerApellido = "", segundoApellido = ""] = e.apellidos.split(" ");
  const [primerNombre = "", segundoNombre = ""] = e.nombres.split(" ");
  return {
    id,
    empleadoId,
    clasificacion: "N",
    valores: {
      tiporegistro: "02", secuencia: pad(empleadoId, 5), tipodctocotizante: "CC", nroidentificacion: e.cedula, tipocotizante: e.tipoEmpleado === "Aprendiz" ? "19" : "01",
      subtipocotizante: "00", primerapellido: primerApellido, segundoapellido: segundoApellido, primernombre: primerNombre, segundonombre: segundoNombre,
      ing: " ", ret: " ", vsp: " ", vst: " ", sln: " ", ige: " ", lma: " ", vac_lr: " ", irl: "00",
      cod_afp: "230301", cod_eps: "EPS037", cod_ccf: "CCF43",
      nro_dias_coti_afp: "30", nro_dias_coti_salud: "30", nro_dias_coti_riesgos: "30", nro_dias_coti_caja: "30",
      salario_basico: pad(e.salario, 9), salario_integral: " ", ibc_pension: pad(e.salario, 9), ibc_salud: pad(e.salario, 9), ibc_arl: pad(e.salario, 9), ibc_ccf: pad(e.salario, 9), ibc_otros_parafiscales: pad(e.salario, 9),
      tarifa_pensiones: "0.16000", vlr_apor_pensiones: pad(e.salario * 0.16, 9), tarifa_salud: "0.04000", vlr_apor_salud: pad(e.salario * 0.04, 9),
      tarifa_arl: "0.0052200", vlr_apor_arl: pad(e.salario * 0.00522, 9), tarifa_ccf: "0.04000", vlr_ccf: pad(e.salario * 0.04, 9),
      apor_solidaridad: "000000000", apor_subsistencia: "000000000", fecha_ingreso: null, fecha_retiro: null,
    },
  };
}

const PERIODO = { anio: 2026, mes: 12 };
let secuencia = 3;
let borradores: IBorradorAporte[] = ACTIVOS.slice(0, 3).map((e, i) => ({
  id: i + 1, anio: PERIODO.anio, mes: PERIODO.mes, unidadId: 1, abierto: true, aprobado: i === 2,
  aprobadoPor: i === 2 ? "dlopez" : "", generadoPor: "mgiraldo", generadoEn: "2026-12-12T09:30:00", linea: lineaDemo(e.id, null),
}));

function nuevoDemo(anio: number, mes: number, linea: ILineaPila): void {
  secuencia += 1;
  borradores = [...borradores, { id: secuencia, anio, mes, unidadId: 1, abierto: true, aprobado: false, aprobadoPor: "", generadoPor: "demo", generadoEn: new Date().toISOString(), linea }];
}
const buscar = (id: number) => {
  const b = borradores.find((x) => x.id === id);
  if (!b) throw new ServerApiError({ message: "El borrador no existe.", status: 404 });
  return b;
};
const reemplazar = (b: IBorradorAporte) => (borradores = borradores.map((x) => (x.id === b.id ? b : x)));

export const borradorRepository = {
  async empleados(anio: number, mes: number): Promise<IEmpleadoPila[]> {
    if (!modoDemo()) return borradoresPerseo.empleados(anio, mes);
    return ACTIVOS.slice(0, 40).map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  },
  async lineas(anio: number, mes: number, empleadoId: number): Promise<ILineaPila[]> {
    if (!modoDemo()) return borradoresPerseo.lineas(anio, mes, empleadoId);
    return [lineaDemo(empleadoId, empleadoId * 10)];
  },
  async borradores(anio: number, mes: number, empleadoId: number): Promise<IBorradorAporte[]> {
    if (!modoDemo()) return borradoresPerseo.borradores(anio, mes, empleadoId);
    return borradores.filter((b) => b.anio === anio && b.mes === mes && b.linea?.empleadoId === empleadoId);
  },
  async guardarDesdeLinea(anio: number, mes: number, empleadoId: number, lineaId: number, campos: Record<string, string>): Promise<void> {
    if (!modoDemo()) return borradoresPerseo.guardarDesdeLinea(lineaId, campos);
    const base = lineaDemo(empleadoId, null);
    nuevoDemo(anio, mes, { ...base, valores: { ...base.valores, ...campos } });
  },
  async crear(anio: number, mes: number, empleadoId: number, campos: Record<string, string>): Promise<void> {
    if (!modoDemo()) return borradoresPerseo.crear(anio, mes, empleadoId, campos);
    const base = lineaDemo(empleadoId, null);
    nuevoDemo(anio, mes, { ...base, valores: { ...base.valores, ...campos } });
  },
  async copiar(anio: number, mes: number, empleadoId: number, lineaId: number): Promise<void> {
    if (!modoDemo()) return borradoresPerseo.copiar(lineaId);
    nuevoDemo(anio, mes, lineaDemo(empleadoId, null));
  },
  async eliminar(id: number): Promise<void> {
    if (!modoDemo()) return borradoresPerseo.eliminar(id);
    const b = buscar(id);
    if (!b.abierto) throw new ServerApiError({ message: "El borrador ya se cerró con el mes.", status: 409 });
    borradores = borradores.filter((x) => x.id !== id);
  },
  async revision(): Promise<IRevisionBorradores> {
    if (!modoDemo()) return borradoresPerseo.revision();
    const abiertos = borradores.filter((b) => b.abierto);
    return { pendientes: abiertos.filter((b) => !b.aprobado), aprobados: abiertos.filter((b) => b.aprobado) };
  },
  async aprobar(id: number): Promise<void> {
    if (!modoDemo()) return borradoresPerseo.aprobar(id);
    const b = buscar(id);
    if (b.aprobado) throw new ServerApiError({ message: "El borrador no está pendiente de visto bueno.", status: 409 });
    reemplazar({ ...b, aprobado: true, aprobadoPor: "demo" });
  },
  async desaprobar(id: number): Promise<void> {
    if (!modoDemo()) return borradoresPerseo.desaprobar(id);
    const b = buscar(id);
    if (!b.aprobado) throw new ServerApiError({ message: "El borrador no tiene visto bueno.", status: 409 });
    reemplazar({ ...b, aprobado: false, aprobadoPor: "" });
  },
};
