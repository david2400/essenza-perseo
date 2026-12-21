import "server-only";

import { AFP, AREAS, ARL, BANCOS, CAJAS, CARGOS, CENTROS, CESANTIAS, CIUDADES, EPS, JORNADAS, TIPOS_CONTRATO, UNIDADES } from "@/server/demo/base";
import { MOTIVOS_RETIRO } from "@/server/demo/gestion-humana";
import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { registroPerseo } from "@/server/domains/tablas/registros/perseo";
import type { TipoRegistro } from "@/server/domains/tablas/registros/types";
import type { ICatalogos } from "./types";

function demo(): ICatalogos {
  return {
    unidades: [...UNIDADES],
    areas: [...AREAS],
    cargos: [...CARGOS],
    ciudades: [...CIUDADES],
    eps: [...EPS],
    afp: [...AFP],
    cesantias: [...CESANTIAS],
    arl: [...ARL],
    cajas: [...CAJAS],
    bancos: [...BANCOS],
    tiposContrato: [...TIPOS_CONTRATO],
    jornadas: [...JORNADAS],
    centros: CENTROS.map((c) => ({ codigo: c.codigo, nombre: c.nombre, subcentros: [...c.subcentros] })),
    motivosRetiro: [...MOTIVOS_RETIRO],
    centrosTrabajo: ["Sede administrativa", "IPS Comfenalco", "Colegio Comfenalco", "Parque Los Arrieros"],
    planesCuenta: ["510506 · Sueldos", "520506 · Sueldos ventas", "720506 · Sueldos costo"].map((x) => ({ valor: x, texto: x })),
  };
}

/** Nombres de los registros activos de un catálogo de perseo_java. */
async function activos(tipo: TipoRegistro): Promise<string[]> {
  return (await registroPerseo.list(tipo)).filter((r) => r.estado === "A").map((r) => String(r.nombre ?? ""));
}

/**
 * Catálogos para selects y filtros. Con PERSEO_DEMO=true usa datos de ejemplo; si no, lee
 * /api/catalogs/* de perseo_java (solo registros activos). Ciudades vive en el servicio de
 * parámetros y sigue con datos de ejemplo hasta conectarlo. Los planes de cuentas salen de
 * /api/payroll/accounting-plans (solo activos).
 */
export const catalogoRepository = {
  async todos(): Promise<ICatalogos> {
    if (modoDemo()) return demo();
    const [unidades, areas, cargos, eps, afp, cesantias, arl, cajas, bancos, tiposContrato, jornadas, motivosRetiro, centrosTrabajo, planes, centros, subcentros] =
      await Promise.all([
        activos("unidades"), activos("areas"), activos("cargos"), activos("eps"), activos("afp"), activos("cesantias"),
        activos("arl"), activos("cajas"), activos("bancos"), activos("tipos-contrato"), activos("jornadas"),
        activos("motivos-retiro"), activos("centros-trabajo"), perseoFetch.get<{ code: unknown; name: string }[]>("/payroll/accounting-plans"), registroPerseo.list("centros"), registroPerseo.list("subcentros"),
      ]);
    return {
      unidades, areas, cargos, eps, afp, cesantias, arl, cajas, bancos, tiposContrato, jornadas, motivosRetiro, centrosTrabajo,
      planesCuenta: planes.map((p) => ({ valor: String(p.code), texto: p.name })),
      ciudades: [...CIUDADES],
      centros: centros
        .filter((c) => c.estado === "A")
        .map((c) => ({
          codigo: String(c.codigo),
          nombre: String(c.nombre),
          subcentros: subcentros.filter((s) => s.estado === "A" && s.centro === c.codigo).map((s) => String(s.nombre)),
        })),
    };
  },
};
