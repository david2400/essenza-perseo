import "server-only";

import { AFP, AREAS, ARL, BANCOS, CAJAS, CARGOS, CENTROS, CESANTIAS, CIUDADES, EPS, JORNADAS, TIPOS_CONTRATO, UNIDADES } from "@/server/demo/base";
import { MOTIVOS_RETIRO } from "@/server/demo/gestion-humana";
import type { ICatalogos } from "./types";

/**
 * Catálogos. Hoy devuelve datos de ejemplo; se conectará a /api/catalogs/* de perseo_java
 * (perseoFetch) a medida que los endpoints cubran los mismos códigos del PHP.
 */
export const catalogoRepository = {
  async todos(): Promise<ICatalogos> {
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
    };
  },
};
