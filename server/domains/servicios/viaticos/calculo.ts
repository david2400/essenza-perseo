import type { IDetalleViatico, IParametroViatico, ISolicitudViaticoForm } from "../types";

/**
 * Cálculo de la solicitud, igual al de perseo_java (TravelCalculator, port de SolicitudViaticos_controller.guardar).
 * En pantalla es solo una vista previa: el valor oficial lo devuelve el backend al guardar.
 * Aéreo y alojamiento suman al total pero no al total de nómina.
 */
export interface ICalculoViatico {
  dias: number;
  valorImprevistos: number;
  valorDesayunos: number;
  valorAlmuerzos: number;
  valorCenas: number;
  valorTransporte1: number;
  valorTransporte2: number;
  detalles: IDetalleViatico[];
  total: number;
  totalNomina: number;
}

const pesos = (v: number) => Math.round(v || 0);

export function calcularViatico(f: ISolicitudViaticoForm, p: IParametroViatico): ICalculoViatico {
  const dias = f.fechaSalida && f.fechaRegreso ? Math.round((Date.parse(f.fechaRegreso) - Date.parse(f.fechaSalida)) / 86_400_000) + 1 : 0;
  const valorImprevistos = pesos(p.representacion * Math.max(dias, 0));
  let total = valorImprevistos;
  let totalNomina = valorImprevistos;
  let valorDesayunos = 0;
  let valorAlmuerzos = 0;
  let valorCenas = 0;
  if (f.necesidades.includes("alimentacion")) {
    valorDesayunos = f.desayunos > 0 ? pesos(p.desayuno * f.desayunos) : 0;
    valorAlmuerzos = f.almuerzos > 0 ? pesos(p.almuerzo * f.almuerzos) : 0;
    valorCenas = f.cenas > 0 ? pesos(p.cena * f.cenas) : 0;
    total += valorDesayunos + valorAlmuerzos + valorCenas;
    totalNomina += valorDesayunos + valorAlmuerzos + valorCenas;
  }
  const detalles = f.detalles.filter((d) => f.necesidades.includes(d.tipo)).map((d) => ({ ...d, valor: pesos(d.valor) }));
  for (const d of detalles) {
    total += d.valor;
    if (d.tipo !== "aereo" && d.tipo !== "alojamiento") totalNomina += d.valor;
  }
  const valorTransporte1 = f.transporte1 ? pesos(f.transporte1 === "c-a" ? p.transporteAereo : p.transporteTerminal) : 0;
  const valorTransporte2 = f.transporte2 ? pesos(f.transporte2 === "a-c" ? p.transporteAereo : p.transporteTerminal) : 0;
  total += valorTransporte1 + valorTransporte2;
  totalNomina += valorTransporte1 + valorTransporte2;
  return { dias, valorImprevistos, valorDesayunos, valorAlmuerzos, valorCenas, valorTransporte1, valorTransporte2, detalles, total, totalNomina };
}
