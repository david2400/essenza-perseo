import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type {
  IAsientoDotacion,
  IEntregaDotacion,
  IItemEntregaDotacion,
  ILineaEntregaDotacion,
  IPaqueteDotacion,
  IPendienteDotacion,
  IResultadoContabilizacionDotacion,
  IResultadoEntregaDotacion,
} from "./types";

/** Entrega de paquetes de dotación y su contabilización contra `/api/payroll/uniforms` (EntregaDotacion / ContabilizacionDotacion). */
const P = "/payroll/uniforms";
const n = (v: unknown) => Number(v ?? 0);

export const entregaPerseo = {
  async paquetes(): Promise<IPaqueteDotacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/packages`)).map((p) => ({ id: n(p.id), tipoId: n(p.type_id), tipo: txt(p.type_name), nombre: txt(p.name) }));
  },
  async inscritos(documento: string): Promise<{ empleadoId: number; cedula: string; nombre: string }[]> {
    const [filas, ident] = await Promise.all([perseoFetch.get<Dto[]>(`${P}/employees/enrolled`, { params: { document: documento } }), identidadEmpleados()]);
    return filas.map((e) => ({ empleadoId: n(e.employee_id), cedula: txt(e.document_number).trim(), nombre: ident.get(n(e.employee_id))?.nombre ?? "" }));
  },
  async pendientes(paqueteId: number, empleadoId: number): Promise<IPendienteDotacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/packages/${paqueteId}/pending`, { params: { employeeId: empleadoId } })).map((x) => ({
      articuloId: n(x.article_id),
      articulo: txt(x.article),
      tipoArticulo: txt(x.article_type),
      porEntregar: n(x.to_deliver),
      completo: txt(x.complete).trim() === "S",
    }));
  },
  async entregar(paqueteId: number, empleadoId: number, lineas: ILineaEntregaDotacion[]): Promise<IResultadoEntregaDotacion> {
    const r = await perseoFetch.post<Dto>(`${P}/deliveries`, {
      package_id: paqueteId,
      employee_id: empleadoId,
      lines: lineas.map((l) => ({ article_id: l.articuloId, quantity: l.cantidad, voucher_reference: l.referenciaVale || null })),
    });
    return { entregaId: n(r.delivery_id), unidades: n(r.units), completa: r.complete === true };
  },
  async entregas(): Promise<IEntregaDotacion[]> {
    const [filas, ident] = await Promise.all([perseoFetch.get<Dto[]>(`${P}/deliveries`), identidadEmpleados()]);
    return filas.map((d) => ({
      id: n(d.id),
      empleadoId: n(d.employee_id),
      cedula: txt(d.document_number).trim(),
      nombre: ident.get(n(d.employee_id))?.nombre ?? "",
      paquete: txt(d.package_name),
      cantidad: n(d.quantity),
      completa: txt(d.complete).trim() === "S",
      fecha: txt(d.delivery_date),
    }));
  },
  async items(entregaId: number): Promise<IItemEntregaDotacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/deliveries/${entregaId}/items`)).map((i) => ({
      id: n(i.id),
      articulo: txt(i.article),
      talla: txt(i.size).trim(),
      cantidad: n(i.quantity),
      referenciaVale: txt(i.voucher_reference),
      proveedor: txt(i.supplier),
      valor: n(i.amount),
      iva: n(i.vat),
      fecha: txt(i.date),
    }));
  },
  async asientos(mes: number | null): Promise<IAsientoDotacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/accounting`, { params: { month: mes } })).map((a) => ({
      id: n(a.id),
      anio: n(a.year),
      mes: n(a.month),
      descripcion: txt(a.description),
      cuenta: txt(a.account).trim(),
      centro: txt(a.center).trim(),
      subcentro: txt(a.sub_center).trim(),
      tercero: txt(a.third_party).trim(),
      valor: n(a.value),
      naturaleza: txt(a.nature).trim(),
    }));
  },
  async contabilizar(): Promise<IResultadoContabilizacionDotacion> {
    const r = await perseoFetch.post<Dto>(`${P}/accounting`);
    return {
      encabezadoId: (r.header_id as number | null) ?? null,
      anio: n(r.year),
      mes: n(r.month),
      lineasDebito: n(r.debit_lines),
      lineasCredito: n(r.credit_lines),
      debito: n(r.debit),
      credito: n(r.credit),
      omitidas: n(r.skipped_rows),
    };
  },
  async enviarSiesa(): Promise<string> {
    const r = await perseoFetch.post<Record<string, string>>(`${P}/accounting/siesa`);
    return Object.entries(r ?? {}).map(([k, v]) => `${k}: ${v}`).join(" · ") || "Enviado";
  },
};
