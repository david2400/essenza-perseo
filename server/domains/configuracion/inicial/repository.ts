import "server-only";

import { hoyColombia } from "@/components/perseo/formato";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { inicialPerseo } from "./perseo";
import type { ICopiaInicial, IEmpresaOrigen, IEstadoInicial, ISeccionInicial } from "./types";

const EMPRESAS: IEmpresaOrigen[] = [{ id: 2, nombre: "Empresa de ejemplo" }];
let demo: ISeccionInicial[] = [
  { clave: "SETTINGS", nombre: "Reglas de la empresa", obligatoria: true, faltan: ["Horas del mes", "Horas de un día completo"] },
  { clave: "PARAMETERS", nombre: "Parámetros de nómina", obligatoria: true, faltan: ["Salario mínimo", "Auxilio de transporte"] },
  { clave: "LEGAL_VALUES", nombre: "Valores de ley", obligatoria: true, faltan: ["Salario mínimo"] },
  { clave: "HOLIDAYS", nombre: "Festivos", obligatoria: true, faltan: [] },
  { clave: "CONTRACT_TYPES", nombre: "Tipos de contrato", obligatoria: true, faltan: [] },
  { clave: "OUTPUTS", nombre: "Archivos y contabilidad", obligatoria: false, faltan: ["Medio de pago"] },
];
/** Lo que trae la plantilla de ejemplo. */
const COPIABLES = ["SETTINGS", "PARAMETERS"];
const estadoDemo = (): IEstadoInicial => ({ fecha: hoyColombia(), lista: demo.every((s) => !s.obligatoria || !s.faltan.length), secciones: demo });

/** Lo que le falta configurar a la empresa y la copia desde la plantilla o desde otra empresa. */
export const inicialRepository = {
  async consultar(): Promise<IEstadoInicial> {
    return modoDemo() ? estadoDemo() : inicialPerseo.consultar();
  },
  async empresas(): Promise<IEmpresaOrigen[]> {
    return modoDemo() ? EMPRESAS : inicialPerseo.empresas();
  },
  async copiar(empresaId: number | null): Promise<ICopiaInicial> {
    if (empresaId !== null && (!Number.isInteger(empresaId) || empresaId <= 0)) throw new ServerApiError({ message: "Seleccione una empresa válida.", status: 400 });
    if (!modoDemo()) return inicialPerseo.copiar(empresaId);
    const copiado = demo.filter((s) => COPIABLES.includes(s.clave) && s.faltan.length).map((s) => ({ nombre: s.nombre, cantidad: s.faltan.length }));
    demo = demo.map((s) => (COPIABLES.includes(s.clave) ? { ...s, faltan: [] } : s));
    return { copiado, estado: estadoDemo() };
  },
};
