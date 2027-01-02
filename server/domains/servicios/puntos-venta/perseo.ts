import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type { ICreditoPuntoVenta, IPuntoVenta, IPuntoVentaForm } from "./types";

/**
 * Puntos de venta (droguerías del PHP) contra `/api/payroll/pharmacy`.
 * - Enlaces: GET/POST `/links` (perseo_java no tiene edición ni inactivación de enlaces).
 * - Créditos: GET `/credits?from&to`; estados A = pendiente, I = registrado como novedad, R = rechazado.
 * - Registrar / rechazar: POST `/credits/approve|reject` con `credit_ids`.
 * La clave no viaja: el backend lee la contraseña de la variable de entorno `password_env_key`.
 */
const ESTADO_CREDITO: Record<string, ICreditoPuntoVenta["estado"]> = { A: "Pendiente", I: "Registrado", R: "Rechazado" };
const MEDIA_HORA = 30 * 60 * 1000;

function aPunto(l: Dto): IPuntoVenta {
  const ping = l.last_ping_at ? txt(l.last_ping_at) : null;
  return {
    id: l.id as number,
    nombre: txt(l.name),
    caja: txt(l.remote_file),
    ip: txt(l.host),
    usuario: txt(l.username),
    estado: l.status === "I" ? "I" : "A",
    ultimoPing: ping,
    enLinea: !!ping && Date.now() - new Date(ping).getTime() < MEDIA_HORA,
    ultimoCredito: l.last_credit_at ? txt(l.last_credit_at) : null,
    cntCreditos: Number(l.last_credit_count ?? 0),
    vlrCreditos: Number(l.last_credit_amount ?? 0),
  };
}

export const puntoVentaPerseo = {
  async list(): Promise<IPuntoVenta[]> {
    return (await perseoFetch.get<Dto[]>("/payroll/pharmacy/links")).map(aPunto);
  },
  async guardar(f: IPuntoVentaForm): Promise<IPuntoVenta> {
    if (f.id) throw new ServerApiError({ message: "perseo_java aún no permite modificar un punto de venta.", status: 409 });
    return aPunto(await perseoFetch.post<Dto>("/payroll/pharmacy/links", { name: f.nombre, host: f.ip, username: f.usuario, remote_file: f.caja, password_env_key: f.variableClave?.trim() || null }));
  },
  async cambiarEstado(): Promise<void> {
    throw new ServerApiError({ message: "perseo_java aún no permite activar o inactivar puntos de venta.", status: 409 });
  },
  async creditos(desde: string, hasta: string): Promise<ICreditoPuntoVenta[]> {
    const [lista, ident, puntos] = await Promise.all([
      perseoFetch.get<Dto[]>("/payroll/pharmacy/credits", { params: { from: desde, to: hasta } }),
      identidadEmpleados(),
      perseoFetch.get<Dto[]>("/payroll/pharmacy/links"),
    ]);
    const porCedula = new Map([...ident.values()].map((v) => [v.cedula, v.nombre]));
    return lista
      .filter((c) => c.status === "A")
      .map((c) => ({
        id: c.id as number,
        puntoVenta: txt(puntos.find((p) => txt(p.id) === txt(c.pharmacy_code))?.name) || txt(c.pharmacy_code),
        nroCredito: txt(c.credit_number),
        nroFactura: txt(c.invoice_number),
        cedula: txt(c.document_number),
        nombre: porCedula.get(txt(c.document_number)) ?? "",
        fecha: txt(c.credit_date).slice(0, 10),
        valor: Number(c.amount ?? 0),
        estado: ESTADO_CREDITO[txt(c.status)] ?? "Pendiente",
      }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  },
  async registrar(ids: number[]): Promise<number> {
    if (!ids.length) throw new ServerApiError({ message: "No hay créditos pendientes seleccionados.", status: 400 });
    return (await perseoFetch.post<Dto>("/payroll/pharmacy/credits/approve", { credit_ids: ids })).processed as number;
  },
  async rechazar(id: number): Promise<void> {
    await perseoFetch.post("/payroll/pharmacy/credits/reject", { credit_ids: [id] });
  },
};
