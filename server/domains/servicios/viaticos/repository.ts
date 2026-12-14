import "server-only";

import { empleadoPorId } from "@/server/demo/base";
import { PARAMETROS_VIATICOS, SOLICITUDES_VIATICOS, tipoFuncionarioDe } from "@/server/demo/servicios";
import { ServerApiError } from "@/server/lib/types";
import type { EstadoViatico, IParametroViatico, ISolicitudViatico, ISolicitudViaticoForm } from "./types";

const solicitudes = [...SOLICITUDES_VIATICOS];
const parametros = [...PARAMETROS_VIATICOS];

/** Solicitudes de viáticos, su autorización y las tarifas por tipo de funcionario y ciudad. */
export const viaticoRepository = {
  async list(estado?: EstadoViatico): Promise<ISolicitudViatico[]> {
    return solicitudes.filter((s) => !estado || s.estado === estado).sort((a, b) => b.id - a.id);
  },
  async parametros(): Promise<IParametroViatico[]> {
    return parametros;
  },
  async guardarParametro(p: IParametroViatico): Promise<IParametroViatico> {
    const dup = parametros.find((x) => x.id !== p.id && x.tipoFuncionario === p.tipoFuncionario && x.ciudad === p.ciudad);
    if (dup) throw new ServerApiError({ message: `Ya existen tarifas para ${p.tipoFuncionario} en ${p.ciudad}.`, status: 409 });
    const i = parametros.findIndex((x) => x.id === p.id);
    const nuevo = { ...p, id: i >= 0 ? p.id : Math.max(0, ...parametros.map((x) => x.id)) + 1 };
    if (i >= 0) parametros[i] = nuevo;
    else parametros.push(nuevo);
    return nuevo;
  },
  async solicitar(f: ISolicitudViaticoForm): Promise<ISolicitudViatico> {
    const e = empleadoPorId(f.empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    if (f.fecIngreso < f.fecSalida) throw new ServerApiError({ message: "La fecha de regreso es anterior a la de salida.", status: 400 });
    const total = Object.values(f.conceptos).reduce((s, v) => s + (Number(v) || 0), 0);
    if (total <= 0) throw new ServerApiError({ message: "La solicitud no tiene valores.", status: 400 });
    const s: ISolicitudViatico = {
      ...f,
      id: Math.max(...solicitudes.map((x) => x.id)) + 1,
      cedula: e.cedula,
      nombre: e.nombre,
      cargo: e.cargo,
      tipoFuncionario: tipoFuncionarioDe(e.cargo),
      total,
      estado: "Pendiente",
      fechaSolicitud: new Date().toISOString().slice(0, 10),
      aprobo: null,
      fechaAutorizacion: null,
    };
    solicitudes.push(s);
    return s;
  },
  async resolver(id: number, estado: "Confirmada" | "Rechazada", usuario: string): Promise<ISolicitudViatico> {
    const s = solicitudes.find((x) => x.id === id);
    if (!s) throw new ServerApiError({ message: "La solicitud no existe.", status: 404 });
    if (s.estado !== "Pendiente") throw new ServerApiError({ message: `La solicitud ya fue ${s.estado.toLowerCase()}.`, status: 409 });
    Object.assign(s, { estado, aprobo: usuario, fechaAutorizacion: new Date().toISOString().slice(0, 10) });
    return s;
  },
};
