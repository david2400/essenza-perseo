import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { creditoPerseo } from "./perseo";
import type {
  IAbonoCredito,
  ICreditoActivo,
  IDetalleCreditoEstudio,
  IEstadoCreditoEmpleado,
  INuevoCreditoEstudio,
  IParametrosPlanCredito,
  IPlanCredito,
  IResultadoCredito,
  ITipoCreditoEstudio,
} from "./types";

/**
 * Créditos de estudio por empleado: estado y capacidad de pago, plan de cuotas (salario, prima o mixto),
 * creación, abonos por tesorería y cancelación. PERSEO_DEMO=true: plan simplificado en memoria; si no, perseo.ts.
 */
const SMLV = 1_750_905;
const TIPOS: ITipoCreditoEstudio[] = [
  { codigo: "1", descripcion: "Pregrado" },
  { codigo: "2", descripcion: "Posgrado" },
  { codigo: "3", descripcion: "Educación básica y media" },
];
const PROXIMA = "2026-12-30";
const sumarMeses = (iso: string, m: number) => {
  const [a, mm] = iso.split("-").map(Number) as [number, number];
  const t = a * 12 + (mm - 1) + m;
  const mes = (t % 12) + 1;
  return `${Math.floor(t / 12)}-${String(mes).padStart(2, "0")}-${mes === 2 ? "28" : "30"}`;
};
const primasDesde = (iso: string, n: number) => {
  const out: string[] = [];
  let [a, m] = iso.split("-").map(Number) as [number, number];
  while (out.length < n) {
    if (m <= 6) out.push(`${a}-06-30`);
    if (out.length < n) out.push(`${a}-12-30`);
    a += 1;
    m = 1;
  }
  return out.slice(0, n);
};

function planDemo(p: IParametrosPlanCredito, desde = PROXIMA): IPlanCredito {
  if (p.valor <= 0) throw new ServerApiError({ message: "El valor debe ser mayor a cero.", status: 400 });
  if (p.tipoCuota === "V") {
    const total = p.cuotasManuales.reduce((s, c) => s + c.valor, 0);
    if (total !== p.valor) throw new ServerApiError({ message: `Las cuotas suman ${total} y el crédito es de ${p.valor}.`, status: 400 });
    let saldo = p.valor;
    return { ultimaNomina: "2026-12-15", proximaNomina: desde, valor: p.valor, abonoCapital: 0, abonoInteres: 0, cuotas: p.cuotasManuales.map((c, i) => ((saldo -= c.valor), { numero: i + 1, clase: c.clase, fecha: c.fecha, valor: c.valor, interes: 0, saldo })) };
  }
  const primas = p.modalidad === "S" ? [] : [p.prima1, p.prima2].slice(0, p.cuotasPrima);
  const totalPrimas = p.modalidad === "P" ? p.valor : primas.reduce((s, x) => s + x, 0);
  const cuotasS = p.modalidad === "P" ? 0 : p.cuotasSalario;
  if (p.modalidad !== "P" && cuotasS <= 0) throw new ServerApiError({ message: "Indique las cuotas de salario.", status: 400 });
  if (p.modalidad === "P" && p.cuotasPrima <= 0) throw new ServerApiError({ message: "Indique las cuotas de prima.", status: 400 });
  const resto = p.valor - (p.modalidad === "P" ? 0 : totalPrimas);
  const cuota = cuotasS ? Math.round(resto / cuotasS) : 0;
  let saldo = p.valor;
  const cuotas = [
    ...Array.from({ length: cuotasS }, (_, i) => ({ clase: "Salario", fecha: sumarMeses(desde, i), valor: i === cuotasS - 1 ? resto - cuota * (cuotasS - 1) : cuota })),
    ...primasDesde(desde, p.modalidad === "P" ? p.cuotasPrima : primas.length).map((fecha, i) => ({ clase: "Prima", fecha, valor: p.modalidad === "P" ? Math.round(p.valor / p.cuotasPrima) : primas[i]! })),
  ]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((c, i) => ((saldo -= c.valor), { numero: i + 1, ...c, interes: 0, saldo: Math.max(0, saldo) }));
  return { ultimaNomina: "2026-12-15", proximaNomina: desde, valor: p.valor, abonoCapital: 0, abonoInteres: 0, cuotas };
}

let secuencia = 300;
const creditos = new Map<number, IDetalleCreditoEstudio>();
for (const [k, e] of ACTIVOS.slice(10, 16).entries()) {
  const plan = planDemo({ modalidad: k % 3 === 0 ? "M" : "S", valor: [3_800_000, 5_200_000, 2_400_000][k % 3]!, cuotasSalario: 12, cuotasPrima: k % 3 === 0 ? 2 : 0, prima1: 400_000, prima2: 400_000, tipoCuota: "F", cuotasManuales: [] }, "2026-06-30");
  const id = ++secuencia;
  creditos.set(id, {
    creditoId: id, empleadoId: e.id, tipo: String((k % 3) + 1), beneficiario: "F", modalidad: k % 3 === 0 ? "M" : "S", valor: plan.valor, cuotasSalario: 12, cuotasPrima: k % 3 === 0 ? 2 : 0, fechaSolicitud: "2026-06-10", estado: "A",
    cuotas: plan.cuotas.map((c, i) => ({ novedadId: id * 100 + i, concepto: 56, aplicaEn: c.clase === "Prima" ? "PR" : "NO", fecha: c.fecha, valor: c.valor, saldo: c.fecha <= "2026-12-15" ? 0 : c.valor, estado: c.fecha <= "2026-12-15" ? "L" : "P" })),
    abonos: [], saldoPendiente: 0,
  });
}
const saldo = (d: IDetalleCreditoEstudio) => d.cuotas.filter((c) => c.estado === "P").reduce((s, c) => s + c.saldo, 0);

export const creditoRepository = {
  async tipos(): Promise<ITipoCreditoEstudio[]> {
    if (!modoDemo()) return creditoPerseo.tipos();
    return TIPOS;
  },
  async estado(empleadoId: number): Promise<IEstadoCreditoEmpleado> {
    if (!modoDemo()) return creditoPerseo.estado(empleadoId);
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    if (!e) throw new ServerApiError({ message: "Personal no activo en nómina", status: 404 });
    const activos: ICreditoActivo[] = [...creditos.values()].filter((c) => c.empleadoId === empleadoId && c.estado === "A").map((c) => {
      const pagadas = c.cuotas.filter((x) => x.estado !== "P");
      return {
        creditoId: c.creditoId, tipo: c.tipo, beneficiario: c.beneficiario, modalidad: c.modalidad, cuotasSalario: c.cuotasSalario, saldo: saldo(c), cuotasPrima: c.cuotasPrima, fechaSolicitud: c.fechaSolicitud,
        tipoCuota: "F", prima1: 400_000, prima2: 400_000, descontadoNomina: pagadas.reduce((s, x) => s + x.valor, 0), abonosTesoreria: c.abonos.reduce((s, a) => s + a.valor, 0),
        cuotasSalarioPagadas: pagadas.filter((x) => x.aplicaEn === "NO").length, ultimoPago: pagadas.at(-1)?.fecha ?? "", cancelable: saldo(c) > 0,
      };
    });
    return {
      empleadoId, cedula: e.cedula, nombre: e.nombre, tipoContrato: e.tipoContrato, jornada: "Tiempo completo", inicioContrato: e.fechaIngreso, finContrato: "", salario: e.salario,
      capacidadPago: Math.max(0, Math.round(e.salario * 0.5 - activos.reduce((s, c) => s + (c.cuotasSalario ? c.saldo / c.cuotasSalario : 0), 0))), salarioMinimo: SMLV, frecuenciaPago: 2,
      ultimaNomina: "2026-12-15", proximaNomina: PROXIMA, creditos: activos,
    };
  },
  async plan(empleadoId: number, p: IParametrosPlanCredito): Promise<IPlanCredito> {
    if (!modoDemo()) return creditoPerseo.plan(empleadoId, p);
    return planDemo(p);
  },
  async crear(c: INuevoCreditoEstudio): Promise<IResultadoCredito> {
    if (!modoDemo()) return creditoPerseo.crear(c);
    const plan = planDemo(c.plan);
    const id = ++secuencia;
    creditos.set(id, {
      creditoId: id, empleadoId: c.empleadoId, tipo: c.tipo, beneficiario: c.beneficiario, modalidad: c.plan.modalidad, valor: c.plan.valor, cuotasSalario: c.plan.cuotasSalario, cuotasPrima: c.plan.cuotasPrima, fechaSolicitud: c.fechaSolicitud, estado: "A",
      cuotas: plan.cuotas.map((x, i) => ({ novedadId: id * 100 + i, concepto: 56, aplicaEn: x.clase === "Prima" ? "PR" : "NO", fecha: x.fecha, valor: x.valor, saldo: x.valor, estado: "P" })), abonos: [], saldoPendiente: 0,
    });
    return { creditoId: id, plan, novedades: plan.cuotas.length, mensaje: "Crédito Guardado Correctamente" };
  },
  async detalle(creditoId: number): Promise<IDetalleCreditoEstudio> {
    if (!modoDemo()) return creditoPerseo.detalle(creditoId);
    const d = creditos.get(creditoId);
    if (!d) throw new ServerApiError({ message: "El crédito no existe.", status: 404 });
    return { ...d, saldoPendiente: saldo(d) };
  },
  async planAbono(creditoId: number, a: IAbonoCredito): Promise<IPlanCredito> {
    if (!modoDemo()) return creditoPerseo.planAbono(creditoId, a);
    const d = await this.detalle(creditoId);
    if (a.valor > d.saldoPendiente) throw new ServerApiError({ message: "El abono supera el saldo del crédito.", status: 400 });
    const plan = planDemo({ modalidad: a.modalidad, valor: d.saldoPendiente - a.valor || 1, cuotasSalario: a.cuotasSalario, cuotasPrima: d.cuotasPrima ?? 0, prima1: 0, prima2: 0, tipoCuota: a.tipoCuota, cuotasManuales: a.cuotasManuales });
    return { ...plan, abonoCapital: a.valor };
  },
  async abonar(creditoId: number, a: IAbonoCredito): Promise<IResultadoCredito> {
    if (!modoDemo()) return creditoPerseo.abonar(creditoId, a);
    const plan = await this.planAbono(creditoId, a);
    const d = creditos.get(creditoId)!;
    const restante = d.saldoPendiente - a.valor;
    d.abonos.push({ fecha: a.fecha, valor: a.valor, interes: 0, total: a.valor });
    d.cuotas = [...d.cuotas.filter((c) => c.estado !== "P"), ...(restante > 0 ? plan.cuotas.map((x, i) => ({ novedadId: creditoId * 1000 + i, concepto: 56, aplicaEn: x.clase === "Prima" ? "PR" : "NO", fecha: x.fecha, valor: x.valor, saldo: x.valor, estado: "P" })) : [])];
    if (restante <= 0) d.estado = "C";
    return { creditoId, plan, novedades: plan.cuotas.length, mensaje: "Abono registrado" };
  },
  async cancelar(creditoId: number): Promise<string> {
    if (!modoDemo()) return creditoPerseo.cancelar(creditoId);
    const d = creditos.get(creditoId);
    if (!d) throw new ServerApiError({ message: "El crédito no existe.", status: 404 });
    d.estado = "C";
    d.cuotas = d.cuotas.map((c) => (c.estado === "P" ? { ...c, estado: "C" } : c));
    return "Crédito cancelado.";
  },
};
