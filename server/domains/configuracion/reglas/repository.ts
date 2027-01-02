import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { reglaEmpresaPerseo } from "./perseo";
import type { IReglaEmpresa, IReglasEmpresa } from "./types";

const base = { ambito: "PAYROLL" as const, grupo: "Bonificaciones", desde: "2026-01-01", siguiente: null };
const integracion = { ambito: "INTEGRATION" as const, minimo: null, maximo: null, desde: "2026-01-01", siguiente: null };
let demo: IReglaEmpresa[] = [
  { ...base, clave: "EXTRALEGAL_BONUS_ENABLED", nombre: "Paga bonificaciones extralegales", descripcion: "Activa las bonificaciones de vacaciones, antigüedad y semestral.", tipo: "FLAG", minimo: null, maximo: null, dependeDe: null, valor: "true" },
  { ...base, clave: "EXTRALEGAL_BONUS_FACTOR", nombre: "Factor de la bonificación", descripcion: "Multiplica el salario de todas las bonificaciones extralegales.", tipo: "DECIMAL", minimo: "0.000001", maximo: "10", dependeDe: "EXTRALEGAL_BONUS_ENABLED", valor: "1.1" },
  { ...integracion, grupo: "Avisos por correo", clave: "CLOSING_NOTICE_ENABLED", nombre: "Avisar el cierre de las transferencias", descripcion: "Envía un correo cuando se cierra el archivo de transferencias.", tipo: "FLAG", dependeDe: null, valor: "true" },
  { ...integracion, grupo: "Avisos por correo", clave: "CLOSING_NOTICE_EMAILS", nombre: "Correos del cierre de transferencias", descripcion: "Separados por comas.", tipo: "EMAILS", maximo: "500", dependeDe: "CLOSING_NOTICE_ENABLED", valor: "tesoreria@empresa.co" },
  { ...integracion, grupo: "Siesa", clave: "SIESA_ENABLED", nombre: "Enviar la contabilidad a Siesa", descripcion: "Carga los documentos contables en la base de datos de Siesa.", tipo: "FLAG", dependeDe: null, valor: "false" },
  { ...integracion, grupo: "Siesa", clave: "SIESA_HOST", nombre: "Servidor", descripcion: "Nombre o dirección IP del servidor de base de datos.", tipo: "HOST", maximo: "200", dependeDe: "SIESA_ENABLED", valor: null },
];
const mesValido = (mes: string) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new ServerApiError({ message: "Seleccione un mes válido.", status: 400 });
};

/** Reglas de nómina propias de la empresa, con vigencia por mes. */
export const reglaEmpresaRepository = {
  async consultar(mes: string): Promise<IReglasEmpresa> {
    mesValido(mes);
    if (!modoDemo()) return reglaEmpresaPerseo.consultar(mes);
    return { mes, primerMesAbierto: null, faltan: [], faltanSalidas: [], reglas: demo };
  },
  async guardar(mes: string, valores: Record<string, string>): Promise<IReglasEmpresa> {
    mesValido(mes);
    if (!modoDemo()) return reglaEmpresaPerseo.guardar(mes, valores);
    demo = demo.map((r) => (valores[r.clave] === undefined ? r : { ...r, valor: valores[r.clave]!, desde: `${mes}-01` }));
    return { mes, primerMesAbierto: null, faltan: [], faltanSalidas: [], reglas: demo };
  },
};
