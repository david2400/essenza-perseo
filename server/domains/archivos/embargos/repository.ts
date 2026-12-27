import "server-only";

import { EMBARGOS_PLANO } from "@/server/demo/obligaciones";
import { modoDemo } from "@/server/lib/fuente-datos";
import { embargoPlanoPerseo } from "./perseo";
import type { IPlanoEmbargos } from "./types";

const pad = (v: string | number, n: number, c = "0", izq = true) => (izq ? String(v).padStart(n, c) : String(v).padEnd(n, c)).slice(0, n);

/** Plano de embargos del periodo para el Banco Agrario (getDatosEmbargo del PHP). */
export const embargoPlanoRepository = {
  async plano(anio: number, mes: number): Promise<IPlanoEmbargos> {
    if (!modoDemo()) return embargoPlanoPerseo.plano(anio, mes);
    const fecha = `${anio}${String(mes).padStart(2, "0")}28`;
    const lineas = EMBARGOS_PLANO.map((e, i) => `${pad(i + 1, 6)}${fecha}${pad(1, 4)}${pad(1, 4)}1${pad(e.proceso.replace(/\D/g, ""), 10)}${pad(e.cuentaJudicial, 12)}${pad("", 12)}${pad(e.valor * 100, 16)}1${pad("", 11)}1${pad(e.cedula, 11)}${pad(e.demandante.toUpperCase(), 40, " ", false)}${pad(e.nombre.toUpperCase(), 40, " ", false)}${pad(e.proceso, 23)}`);
    const cabecera = `${pad("", 23, " ")}${pad(lineas.length, 10)}${pad("", 40, " ")}3 ${pad("8900003810", 10, " ")}${pad("", 12, " ")}${pad("COMFENALCO", 20, " ", false)}${pad("QUINDIO", 20, " ", false)}${pad("", 63, " ")}`;
    const contenido = [cabecera, ...lineas].join("\r\n") + "\r\n";
    return { nombre: `GD${fecha}8900003810_01.txt`, base64: Buffer.from(contenido).toString("base64"), contenido, registros: lineas.length };
  },
};
