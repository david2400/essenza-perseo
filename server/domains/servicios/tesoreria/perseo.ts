import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type { IPagoTesoreria, IPagoTesoreriaForm } from "./types";

/**
 * Pagos por tesorería contra `/api/payroll/outputs/treasury/payments`.
 * perseo_java guarda documento, año, mes, quincena, valor, observación y estado (A/I); no tiene
 * "valor de ajuste", tipo de liquidación ni usuario/fecha de creación en la respuesta.
 */
const R = "/payroll/outputs/treasury/payments";

async function aPago(p: Dto, ident: Map<number, { nombre: string; cedula: string }>): Promise<IPagoTesoreria> {
  const quien = ident.get(p.employee_id as number);
  return {
    id: p.id as number,
    empleadoId: p.employee_id as number,
    cedula: txt(p.document_number) || quien?.cedula || "",
    nombre: quien?.nombre ?? "",
    anio: Number(p.year),
    mes: Number(p.month),
    periodo: p.period ? `Q${txt(p.period)}` : "",
    liquidacion: "Nómina",
    valorTesoreria: Number(p.amount ?? 0),
    valorAjuste: 0,
    observacion: txt(p.observation),
    estado: p.status === "I" ? "I" : "A",
    usrCrea: "",
    fecCrea: "",
  };
}

async function delAnio(anio: number): Promise<Dto[]> {
  const hasta = anio === new Date().getFullYear() ? new Date().getMonth() + 1 : 12;
  return (await Promise.all(Array.from({ length: hasta }, (_, i) => perseoFetch.get<Dto[]>(`${R}/${anio}/${i + 1}`)))).flat();
}

export const pagoTesoreriaPerseo = {
  async list(): Promise<IPagoTesoreria[]> {
    const [pagos, ident] = await Promise.all([delAnio(new Date().getFullYear()), identidadEmpleados()]);
    return (await Promise.all(pagos.map((p) => aPago(p, ident)))).sort((a, b) => b.id - a.id);
  },
  async guardar(f: IPagoTesoreriaForm): Promise<IPagoTesoreria> {
    const ident = await identidadEmpleados();
    const quien = ident.get(f.empleadoId);
    if (!quien) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    if (f.valorTesoreria <= 0) throw new ServerApiError({ message: "El valor de tesorería debe ser mayor que cero.", status: 400 });
    const cuerpo = { document_number: quien.cedula, year: f.anio, month: f.mes, period: Number(f.periodo.replace(/\D/g, "")) || null, amount: f.valorTesoreria, observation: f.observacion || null, status: "A" };
    const r = f.id ? await perseoFetch.put<Dto>(`${R}/${f.id}`, cuerpo) : await perseoFetch.post<Dto>(R, cuerpo);
    return aPago(r, ident);
  },
  async cambiarEstado(id: number, estado: "A" | "I"): Promise<void> {
    const p = (await delAnio(new Date().getFullYear())).find((x) => x.id === id);
    if (!p) throw new ServerApiError({ message: "El pago no existe.", status: 404 });
    await perseoFetch.put(`${R}/${id}`, { document_number: p.document_number, year: p.year, month: p.month, period: p.period, amount: p.amount, observation: p.observation, status: estado });
  },
};
