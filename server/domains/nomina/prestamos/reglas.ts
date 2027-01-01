import type { INovedadDatos, INovedadNomina } from "../novedades/types";
import type { INuevoPrestamo, IPrestamo } from "./types";

/** Descuento con total, cuota y número de cuotas. Los de porcentaje y los indefinidos (-999) no tienen saldo por pagar. */
export function esPrestamo(n: INovedadNomina): boolean {
  return n.clase === "DDN" && (n.valor ?? 0) > 0 && !(n.porcentaje ?? 0) && (n.cuotas ?? 0) > 0 && n.estado !== "Anulada";
}

export function aPrestamo(n: INovedadNomina): IPrestamo {
  const saldo = n.saldo ?? 0;
  return {
    id: n.id,
    conceptoId: n.conceptoId,
    concepto: n.concepto,
    total: n.valor ?? 0,
    cuota: n.cuota ?? 0,
    cuotas: n.cuotas ?? 0,
    saldo,
    estado: n.estado === "Pendiente" ? "Pendiente" : n.estado === "Activa" ? "Activo" : saldo > 0 ? "Terminado" : "Saldado",
    inicio: n.fechaInicial,
    documento: n.documento,
    observacion: n.observacion,
    anulable: n.anulable,
    terminable: n.terminable,
  };
}

/** `calcularCuota` de Novedades.js. */
export const numeroCuotas = (total: number, cuota: number) => (total > 0 && cuota > 0 ? Math.ceil(total / cuota) : 0);

/** El préstamo como lo graba el formulario "Descuentos a la Nómina" del PHP. */
export function aNovedad(p: INuevoPrestamo): INovedadDatos {
  return {
    empleadoId: p.empleadoId,
    conceptoId: p.conceptoId,
    fechaInicial: p.inicio,
    valor: p.total,
    cuota: p.cuota,
    cuotas: numeroCuotas(p.total, p.cuota),
    formaDescuento: "T",
    afectaEn: p.afectaEn,
    documento: p.documento.trim(),
    observacion: p.observacion.trim(),
  };
}
