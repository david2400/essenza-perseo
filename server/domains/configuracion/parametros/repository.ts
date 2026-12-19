import "server-only";

import { PARAMETROS_NOMINA } from "@/server/demo/configuracion";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { parametroNominaPerseo } from "./perseo";
import type { IParametroNomina, IParametrosAnio } from "./types";

/** Parámetros generales de nómina por año (/api/payroll/parameters). */
let anios: IParametrosAnio[] = PARAMETROS_NOMINA.map((a) => ({ ...a, parametros: [...a.parametros] }));

export const parametroNominaRepository = {
  async list(): Promise<IParametrosAnio[]> {
    if (!modoDemo()) return parametroNominaPerseo.list();
    return anios;
  },
  async guardar(anio: number, parametros: IParametroNomina[]): Promise<IParametrosAnio> {
    if (!modoDemo()) return parametroNominaPerseo.guardar(anio, parametros);
    const a = anios.find((x) => x.anio === anio);
    if (!a) throw new ServerApiError({ message: `No existen parámetros para ${anio}.`, status: 404 });
    if (!a.vigente) throw new ServerApiError({ message: "Sólo se pueden modificar los parámetros del año vigente.", status: 409 });
    if (parametros.some((p) => !(p.valor >= 0))) throw new ServerApiError({ message: "Todos los valores deben ser numéricos y no negativos.", status: 400 });
    const nuevo = { ...a, parametros };
    anios = anios.map((x) => (x.anio === anio ? nuevo : x));
    return nuevo;
  },
};
