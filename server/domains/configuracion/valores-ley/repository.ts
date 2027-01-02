import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { valorLeyPerseo } from "./perseo";
import type { IFestivo, ITablaSolidaridad, ITramoSolidaridad, IValoresLey, IValorLey } from "./types";

const base = { maximo: "100", minimo: "0", opciones: [], requerido: true, desde: "2026-01-01", anterior: null, siguiente: null };
let demo: IValorLey[] = [
  { ...base, clave: "MINIMUM_WAGE", grupo: "Salarios", nombre: "Salario mínimo", unidad: "$", maximo: "999999999999", valor: "1750905" },
  { ...base, clave: "HEALTH_EMPLOYEE", grupo: "Seguridad social y parafiscales", nombre: "Salud del empleado", unidad: "%", valor: "4" },
];
let demoSolidaridad: ITablaSolidaridad = { vigencia: "2026-01-01", tramos: [{ desde: "4", hasta: "9999", porcentaje: "1" }] };
let demoFestivos: IFestivo[] = [];

const mesValido = (mes: string) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new ServerApiError({ message: "Seleccione un mes válido.", status: 400 });
};
const anioValido = (anio: number) => {
  if (!Number.isInteger(anio) || anio < 1990 || anio > 2100) throw new ServerApiError({ message: "Seleccione un año válido.", status: 400 });
};
const respuestaDemo = (mes: string): IValoresLey => ({ mes, primerMesAbierto: null, valores: demo, solidaridad: demoSolidaridad, siguienteSolidaridad: null });

/** Valores de ley, solidaridad pensional y festivos propios de la empresa. */
export const valorLeyRepository = {
  async consultar(mes: string): Promise<IValoresLey> {
    mesValido(mes);
    return modoDemo() ? respuestaDemo(mes) : valorLeyPerseo.consultar(mes);
  },
  async guardar(mes: string, valores: Record<string, string>): Promise<IValoresLey> {
    mesValido(mes);
    if (!modoDemo()) return valorLeyPerseo.guardar(mes, valores);
    demo = demo.map((v) => (valores[v.clave] === undefined ? v : { ...v, valor: valores[v.clave]!, desde: `${mes}-01` }));
    return respuestaDemo(mes);
  },
  async guardarSolidaridad(mes: string, tramos: ITramoSolidaridad[]): Promise<IValoresLey> {
    mesValido(mes);
    if (!modoDemo()) return valorLeyPerseo.guardarSolidaridad(mes, tramos);
    demoSolidaridad = { vigencia: `${mes}-01`, tramos };
    return respuestaDemo(mes);
  },
  async festivos(anio: number): Promise<IFestivo[]> {
    anioValido(anio);
    return modoDemo() ? demoFestivos.filter((f) => f.fecha.startsWith(String(anio))) : valorLeyPerseo.festivos(anio);
  },
  async festivosNacionales(anio: number): Promise<IFestivo[]> {
    anioValido(anio);
    return modoDemo() ? [{ fecha: `${anio}-01-01`, nombre: "Año Nuevo" }] : valorLeyPerseo.festivosNacionales(anio);
  },
  async guardarFestivos(anio: number, festivos: IFestivo[]): Promise<IFestivo[]> {
    anioValido(anio);
    if (!modoDemo()) return valorLeyPerseo.guardarFestivos(anio, festivos);
    demoFestivos = [...demoFestivos.filter((f) => !f.fecha.startsWith(String(anio))), ...festivos];
    return festivos;
  },
};
