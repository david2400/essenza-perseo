import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type {
  IDetalleViatico,
  IJerarquiaViatico,
  IParametroViatico,
  IResumenViatico,
  ISolicitudViatico,
  ISolicitudViaticoForm,
  IUbicacion,
  IVoBosViatico,
  NecesidadViatico,
  TipoGastoViatico,
  TipoVoBoViatico,
} from "./types";

/**
 * Viáticos contra `/api/payroll/travel-requests` (SolicitudViaticos y ParametrosViaticos del PHP).
 * Departamentos y municipios: `/catalogs/states` y `/catalogs/states/{id}/cities` (DIVIPOLA vía parametros_java).
 * El id del municipio son sus 3 dígitos dentro del departamento (63 + 1 = Armenia). Si el catálogo
 * no responde (404/503) la pantalla deja digitar los códigos.
 */
const P = "/payroll/travel-requests";
const n = (v: unknown) => Number(v ?? 0);
const id = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const hora = (v: unknown) => txt(v).slice(0, 5);

const aVobos = (d: Dto): IVoBosViatico => ({
  jefeArea: txt(d.area_head_approval) || null,
  jefeUnidad: txt(d.unit_head_approval) || null,
  nomina: txt(d.payroll_approval) || null,
});

function aParametro(p: Dto): IParametroViatico {
  return {
    id: id(p.id),
    jerarquia: n(p.hierarchy),
    alojamiento: n(p.lodging),
    representacion: n(p.representation),
    transporteTerminal: n(p.terminal_transport),
    transporteAereo: n(p.air_transport),
    recorridoPromedio: n(p.average_route),
    desayuno: n(p.breakfast),
    almuerzo: n(p.lunch),
    cena: n(p.dinner),
    tarifasRuta: ((p.route_rates ?? []) as Dto[]).map((r) => ({ departamento: txt(r.state_code), ciudad: txt(r.city_code), valor: n(r.amount) })),
  };
}
const aDtoParametro = (p: IParametroViatico) => ({
  id: p.id,
  hierarchy: p.jerarquia,
  lodging: p.alojamiento,
  representation: p.representacion,
  terminal_transport: p.transporteTerminal,
  air_transport: p.transporteAereo,
  average_route: p.recorridoPromedio,
  breakfast: p.desayuno,
  lunch: p.almuerzo,
  dinner: p.cena,
  route_rates: p.tarifasRuta.map((r) => ({ state_code: r.departamento, city_code: r.ciudad, amount: r.valor })),
});

const aDetalle = (d: Dto): IDetalleViatico => ({
  tipo: txt(d.type) as TipoGastoViatico,
  origenDepartamento: id(d.origin_state),
  origenCiudad: id(d.origin_city),
  destinoDepartamento: id(d.destination_state),
  destinoCiudad: id(d.destination_city),
  origen: txt(d.origin),
  destino: txt(d.destination),
  dias: id(d.days),
  noches: id(d.nights),
  valor: n(d.amount),
});
const aDtoDetalle = (d: IDetalleViatico) => ({
  type: d.tipo,
  origin_state: d.origenDepartamento,
  origin_city: d.origenCiudad,
  destination_state: d.destinoDepartamento,
  destination_city: d.destinoCiudad,
  origin: d.origen || null,
  destination: d.destino || null,
  days: d.dias,
  nights: d.noches,
  amount: d.valor,
});

const aDtoSolicitud = (f: ISolicitudViaticoForm) => ({
  employee_id: f.empleadoId,
  reason: f.motivo,
  observations: f.observaciones || null,
  departure_date: f.fechaSalida,
  departure_time: f.horaSalida,
  return_date: f.fechaRegreso,
  return_time: f.horaRegreso,
  destination_state: f.destinoDepartamento,
  destination_city: f.destinoCiudad,
  needs: f.necesidades,
  breakfasts: f.desayunos,
  lunches: f.almuerzos,
  dinners: f.cenas,
  transport1: f.transporte1,
  transport2: f.transporte2,
  details: f.detalles.map(aDtoDetalle),
});

async function aSolicitud(d: Dto): Promise<ISolicitudViatico> {
  const ident = await identidadEmpleados();
  const empleadoId = n(d.employee_id);
  return {
    id: n(d.id),
    empleadoId,
    cedula: txt(d.document_number).trim(),
    nombre: ident.get(empleadoId)?.nombre ?? "",
    jerarquia: n(d.hierarchy),
    jefeAreaId: id(d.area_head_employee_id),
    jefeUnidadId: id(d.unit_head_employee_id),
    motivo: txt(d.reason),
    observaciones: txt(d.observations),
    fechaSalida: txt(d.departure_date),
    horaSalida: hora(d.departure_time),
    fechaRegreso: txt(d.return_date),
    horaRegreso: hora(d.return_time),
    destinoDepartamento: id(d.destination_state),
    destinoCiudad: id(d.destination_city),
    necesidades: ((d.needs ?? []) as string[]) as NecesidadViatico[],
    desayunos: n(d.breakfasts),
    almuerzos: n(d.lunches),
    cenas: n(d.dinners),
    transporte1: (txt(d.transport1).trim() || null) as ISolicitudViaticoForm["transporte1"],
    transporte2: (txt(d.transport2).trim() || null) as ISolicitudViaticoForm["transporte2"],
    detalles: ((d.details ?? []) as Dto[]).map(aDetalle),
    valorTransporte1: n(d.transport1_value),
    valorTransporte2: n(d.transport2_value),
    valorDesayunos: n(d.breakfast_value),
    valorAlmuerzos: n(d.lunch_value),
    valorCenas: n(d.dinner_value),
    imprevistos: n(d.contingencies),
    valorImprevistos: n(d.contingency_value),
    totalNomina: n(d.payroll_total),
    total: n(d.total),
    estado: txt(d.status).trim(),
    vobos: aVobos(d),
    creadoPor: txt(d.created_by),
  };
}

export const viaticoPerseo = {
  async departamentos(): Promise<IUbicacion[]> {
    try {
      return (await perseoFetch.get<Dto[]>("/catalogs/states")).map((x) => ({ id: n(x.id), nombre: txt(x.name) }));
    } catch (e) {
      if (e instanceof ServerApiError && [404, 405, 503].includes(e.status)) return [];
      throw e;
    }
  },
  async municipios(departamento: number): Promise<IUbicacion[]> {
    try {
      return (await perseoFetch.get<Dto[]>(`/catalogs/states/${departamento}/cities`)).map((x) => ({ id: n(x.id), nombre: txt(x.name) }));
    } catch (e) {
      if (e instanceof ServerApiError && [404, 405, 503].includes(e.status)) return [];
      throw e;
    }
  },
  async jerarquia(empleadoId: number): Promise<IJerarquiaViatico> {
    const [h, ident] = await Promise.all([perseoFetch.get<Dto>(`${P}/hierarchy/${empleadoId}`), identidadEmpleados()]);
    const jefeAreaId = id(h.area_head_employee_id);
    const jefeUnidadId = id(h.unit_head_employee_id);
    return {
      empleadoId,
      jerarquia: n(h.hierarchy),
      etiqueta: txt(h.label),
      jefeAreaId,
      jefeArea: jefeAreaId ? (ident.get(jefeAreaId)?.nombre ?? `Empleado ${jefeAreaId}`) : "",
      jefeUnidadId,
      jefeUnidad: jefeUnidadId ? (ident.get(jefeUnidadId)?.nombre ?? `Empleado ${jefeUnidadId}`) : "",
      parametros: h.parameters ? aParametro(h.parameters as Dto) : null,
    };
  },
  async listar(estado: "P" | "A" | "T", desde: string | null): Promise<IResumenViatico[]> {
    const [filas, ident] = await Promise.all([perseoFetch.get<Dto[]>(P, { params: { status: estado, from: desde } }), identidadEmpleados()]);
    return filas.map((d) => ({
      id: n(d.id),
      empleadoId: n(d.employee_id),
      cedula: txt(d.document_number).trim(),
      nombre: ident.get(n(d.employee_id))?.nombre ?? "",
      destinoDepartamento: id(d.destination_state),
      destinoCiudad: id(d.destination_city),
      fechaSalida: txt(d.departure_date),
      fechaRegreso: txt(d.return_date),
      aereo: n(d.air),
      intermunicipal: n(d.intercity),
      municipal: n(d.city),
      recorrido: n(d.route),
      alojamiento: n(d.lodging),
      otros: n(d.other),
      transporteLocal: n(d.local_transport),
      alimentacion: n(d.meals),
      imprevistos: n(d.contingencies),
      total: n(d.total),
      totalNomina: n(d.payroll_total),
      estado: txt(d.status).trim(),
      vobos: aVobos(d),
      jefeAreaId: id(d.area_head_employee_id),
      jefeUnidadId: id(d.unit_head_employee_id),
    }));
  },
  async obtener(solicitudId: number): Promise<ISolicitudViatico> {
    return aSolicitud(await perseoFetch.get<Dto>(`${P}/${solicitudId}`));
  },
  async crear(f: ISolicitudViaticoForm): Promise<ISolicitudViatico> {
    return aSolicitud(await perseoFetch.post<Dto>(P, aDtoSolicitud(f)));
  },
  async actualizar(solicitudId: number, f: ISolicitudViaticoForm): Promise<ISolicitudViatico> {
    return aSolicitud(await perseoFetch.put<Dto>(`${P}/${solicitudId}`, aDtoSolicitud(f)));
  },
  async vobo(solicitudId: number, tipo: TipoVoBoViatico, dar: boolean): Promise<ISolicitudViatico> {
    const ruta = `${P}/${solicitudId}/approvals/${tipo}`;
    return aSolicitud(dar ? await perseoFetch.post<Dto>(ruta) : await perseoFetch.delete<Dto>(ruta));
  },
  async parametros(): Promise<IParametroViatico[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/parameters`)).map(aParametro);
  },
  async guardarParametro(p: IParametroViatico): Promise<IParametroViatico> {
    return aParametro(await perseoFetch.put<Dto>(`${P}/parameters`, aDtoParametro(p)));
  },
};
