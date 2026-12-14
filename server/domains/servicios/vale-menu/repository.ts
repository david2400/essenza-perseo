import "server-only";

import { empleadoPorId } from "@/server/demo/base";
import { AUTORIZADOS_MENU, DIAS_MENU, ENTREGAS_MENU } from "@/server/demo/servicios";
import { ServerApiError } from "@/server/lib/types";
import type { IAutorizadoMenu, IEntregaMenu, IValeMenu } from "./types";

let dias = [...DIAS_MENU];
const autorizados = [...AUTORIZADOS_MENU];
const entregas = [...ENTREGAS_MENU];

/** Vale menú del restaurante: días habilitados, funcionarios autorizados, entregas y novedades. */
export const valeMenuRepository = {
  async obtener(): Promise<IValeMenu> {
    return { diasHabilitados: dias, autorizados, entregas: [...entregas].sort((a, b) => b.fecEntrega.localeCompare(a.fecEntrega) || b.id - a.id) };
  },
  async guardarDias(nuevos: string[]): Promise<string[]> {
    dias = [...nuevos].sort();
    return dias;
  },
  async autorizar(empleadoId: number, vlrEmpleado: number): Promise<IAutorizadoMenu> {
    const e = empleadoPorId(empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    if (autorizados.some((a) => a.empleadoId === empleadoId)) throw new ServerApiError({ message: `${e.nombre} ya está autorizado.`, status: 409 });
    const a = { id: Math.max(0, ...autorizados.map((x) => x.id)) + 1, empleadoId, cedula: e.cedula, nombre: e.nombre, centro: e.centro, subcentro: e.subcentro, vlrEmpleado };
    autorizados.push(a);
    return a;
  },
  async eliminarAutorizado(id: number): Promise<void> {
    const i = autorizados.findIndex((a) => a.id === id);
    if (i < 0) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    autorizados.splice(i, 1);
  },
  async entregar(cedula: string, fecha: string): Promise<IEntregaMenu> {
    const a = autorizados.find((x) => x.cedula === cedula.trim());
    if (!a) throw new ServerApiError({ message: "El funcionario no está autorizado para vale menú.", status: 404 });
    if (!dias.includes(fecha)) throw new ServerApiError({ message: "El día no está habilitado para menú.", status: 400 });
    if (entregas.some((x) => x.cedula === a.cedula && x.fecEntrega === fecha)) throw new ServerApiError({ message: `${a.nombre} ya recibió el menú de este día.`, status: 409 });
    const en: IEntregaMenu = { id: Math.max(0, ...entregas.map((x) => x.id)) + 1, cedula: a.cedula, nombre: a.nombre, centro: a.centro, fecEntrega: fecha, usrEntrega: "usuario.actual", vlrEmpleado: a.vlrEmpleado, estado: "Entregado" };
    entregas.push(en);
    return en;
  },
  async grabarNovedades(desde: string, hasta: string): Promise<number> {
    const sel = entregas.filter((e) => e.estado === "Entregado" && e.fecEntrega >= desde && e.fecEntrega <= hasta);
    if (!sel.length) throw new ServerApiError({ message: "No hay entregas pendientes en el rango.", status: 404 });
    sel.forEach((e) => (e.estado = "Novedad grabada"));
    return sel.length;
  },
};
