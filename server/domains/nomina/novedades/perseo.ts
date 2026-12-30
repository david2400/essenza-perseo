import "server-only";

import { cache } from "react";
import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import { periodoPerseo } from "@/server/domains/nomina/periodos/perseo";
import { VACACIONES_APARTE, type IConceptoNomina, type INovedad, type INovedadForm, type IPlanoDdnFila } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Novedades contra `/api/payroll/novelties`. Cada novedad pertenece a un contrato y a un periodo;
 * el BFF resuelve el contrato activo del empleado y el periodo abierto que contiene la fecha.
 * Anular = rechazar (POST /{id}/reject): perseo_java no tiene otra forma de retirar una novedad pendiente.
 */
const ESTADO: Record<string, INovedad["estado"]> = { PENDIENTE: "Pendiente", APROBADA: "Aprobada", RECHAZADA: "Rechazada", APLICADA: "Aplicada", ANULADA: "Anulada" };

/** Clase de formulario según la categoría y el tipo de cálculo del concepto. */
function clase(c: Dto): IConceptoNomina["clase"] {
  if (c.category === "INCAPACIDAD" || c.category === "LICENCIA") return "incapacidad";
  if (c.category === "VACACIONES") return "vacaciones";
  if (c.category === "EMBARGO") return "embargo";
  if (c.category === "HORA_EXTRA" || c.category === "RECARGO" || c.calculation_type === "FORMULA_HORAS") return "horas";
  if (c.calculation_type === "FIJO" || c.calculation_type === "MANUAL_DESDE_NOVEDAD") return "valor";
  return "general";
}

const conceptosCrudos = cache(async () => (await listaCruda("/payroll/concepts")).filter((c) => c.active !== false));
const contratos = cache(() => perseoFetch.get<Dto[]>("/payroll/contracts"));

async function aNovedad(n: Dto): Promise<INovedad> {
  const [conceptos, cs, ident] = await Promise.all([conceptosCrudos(), contratos(), identidadEmpleados()]);
  const c = conceptos.find((x) => x.id === n.concept_id);
  const empleadoId = cs.find((x) => x.id === n.contract_id)?.employee_id as number;
  const quien = ident.get(empleadoId);
  return {
    id: n.id as number,
    empleadoId,
    cedula: quien?.cedula ?? "",
    nombre: quien?.nombre ?? "",
    concepto: c ? `${txt(c.code)} · ${txt(c.name)}` : txt(n.concept_id),
    tipo: c?.type === "DEDUCCION" ? "Deducción" : "Devengo",
    fechaInicial: txt(n.start_date).slice(0, 10),
    fechaFinal: n.end_date ? txt(n.end_date).slice(0, 10) : null,
    cantidad: Number(n.quantity ?? 0),
    valor: Number(n.value ?? 0),
    documento: "",
    observacion: txt(n.observation),
    usuario: n.approved_by ? `Usuario ${txt(n.approved_by)}` : "",
    estado: ESTADO[txt(n.status)] ?? "Pendiente",
  };
}

/** Periodo abierto que contiene la fecha; si no hay, el periodo en curso. */
async function periodoPara(fecha: string): Promise<number> {
  const ps = await periodoPerseo.list();
  const p = ps.find((x) => x.estado === "Abierto" && x.fechaInicio <= fecha && fecha <= x.fechaFin) ?? ps.find((x) => x.estado === "Abierto");
  if (!p) throw new ServerApiError({ message: "No hay un periodo de nómina abierto para registrar la novedad.", status: 409 });
  return p.id;
}

async function crear(f: INovedadForm, origen: "MANUAL" | "IMPORTADA"): Promise<INovedad> {
  if (!f.fechaInicial) throw new ServerApiError({ message: "La fecha inicial es obligatoria.", status: 400 });
  const concepto = (await conceptosCrudos()).find((c) => txt(c.code) === f.conceptoId);
  if (!concepto) throw new ServerApiError({ message: "Seleccione un concepto válido.", status: 400 });
  if (clase(concepto) === "vacaciones") throw new ServerApiError({ message: VACACIONES_APARTE, status: 409 });
  const contrato = await perseoFetch.get<Dto>(`/payroll/contracts/employee/${f.empleadoId}/active`, { params: { onDate: f.fechaInicial } });
  const r = await perseoFetch.post<Dto>("/payroll/novelties", {
    contract_id: contrato.id,
    payroll_period_id: await periodoPara(f.fechaInicial),
    concept_id: concepto.id,
    start_date: f.fechaInicial,
    end_date: f.fechaFinal || f.fechaInicial,
    quantity: f.cantidad ?? null,
    value: f.valor ?? null,
    source: origen,
    observation: [f.documento ? `Doc. ${f.documento}` : "", f.observacion ?? ""].filter(Boolean).join(" · ") || null,
  });
  return aNovedad(r);
}

export const novedadPerseo = {
  async list(): Promise<INovedad[]> {
    return Promise.all((await perseoFetch.get<Dto[]>("/payroll/novelties")).map(aNovedad));
  },
  async conceptos(): Promise<IConceptoNomina[]> {
    return (await conceptosCrudos())
      .filter((c) => c.type === "DEVENGADO" || c.type === "DEDUCCION")
      .map((c) => ({ id: txt(c.code), abreviado: txt(c.code), nombre: txt(c.name), tipo: c.type === "DEDUCCION" ? "Deducción" : "Devengo", clase: clase(c) }));
  },
  guardar: (f: INovedadForm) => crear(f, "MANUAL"),
  async anular(id: number): Promise<INovedad> {
    return aNovedad(await perseoFetch.post<Dto>(`/payroll/novelties/${id}/reject`, { reason: "Anulada por el usuario" }));
  },
  async validarPlano(contenido: string, separador: string): Promise<IPlanoDdnFila[]> {
    const [ident, conceptos] = [await identidadEmpleados(), await conceptosCrudos()];
    const porCedula = new Map([...ident.entries()].map(([id, v]) => [v.cedula, { id, ...v }]));
    return contenido
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l, i) => {
        const [cedula = "", concepto = "", valor = "", cuotas = "1"] = l.split(separador).map((x) => x.trim());
        const e = porCedula.get(cedula);
        const v = Number(valor);
        const resultado = !e ? "Error: cédula no existe" : !conceptos.some((c) => txt(c.code) === concepto && clase(c) !== "vacaciones") ? "Error: concepto no existe o no se permite" : !(v > 0) ? "Error: valor inválido" : "OK";
        return { fila: i + 1, cedula, nombre: e?.nombre ?? "—", concepto, valor: v || 0, cuotas: Number(cuotas) || 1, resultado };
      });
  },
  async cargarPlano(filas: IPlanoDdnFila[]): Promise<number> {
    const porCedula = new Map([...(await identidadEmpleados()).entries()].map(([id, v]) => [v.cedula, id]));
    const hoy = hoyColombia();
    const validas = filas.filter((f) => f.resultado === "OK");
    for (const f of validas) {
      await crear({ empleadoId: porCedula.get(f.cedula)!, conceptoId: f.concepto, fechaInicial: hoy, valor: f.valor, cantidad: f.cuotas, observacion: "Plano DDN" }, "IMPORTADA");
    }
    return validas.length;
  },
};
