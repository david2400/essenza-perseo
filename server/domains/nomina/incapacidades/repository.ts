import "server-only";

import { ACTIVOS, ARL, EPS, azar, elegir, entre, redondear } from "@/server/demo/base";
import { INCAPACIDADES } from "@/server/demo/nomina";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { carteraIcPerseo as api } from "./perseo";
import type {
  IAdministradora,
  IConfirmacionIc,
  IConfirmarIc,
  IFiltroGestionIc,
  IFilaReporteIc,
  IGestionIc,
  IIcPendiente,
  IIncapacidad,
  IKpiCarteraIc,
  IPagoGestionIc,
  IPagoIc,
  IPagoManualIc,
  IReporteCarteraIc,
  IResultadoConfirmacionIc,
  IResultadoPagoIc,
  IVerificacionArchivoIc,
  TipoIc,
} from "./types";

/* ---------------------------------------------------------------- datos de ejemplo */

const invalido = (message: string) => new ServerApiError({ message, status: 400 });
const ADMINISTRADORAS: IAdministradora[] = [...EPS.map((nombre, i) => ({ id: i + 1, tipo: "EPS", nombre })), ...ARL.map((nombre, i) => ({ id: 101 + i, tipo: "ARL", nombre }))];
const CLASE: Record<TipoIc, string> = { 1: "Enfermedad", 2: "Profesional", 3: "Licencia", 4: "Empresa" };

interface IcDemo extends IIcPendiente {
  tipo: TipoIc;
  epsId: number;
  arlId: number;
  total: number;
}
const ICS: IcDemo[] = (() => {
  const r = azar(4471);
  return Array.from({ length: 40 }, (_, i) => {
    const e = ACTIVOS[(i * 7 + 3) % ACTIVOS.length]!;
    const tipo = elegir(r, [1, 1, 1, 2, 3, 4] as const);
    const mes = entre(r, 1, 11);
    const dia = entre(r, 1, 20);
    const dias = tipo === 3 ? 126 : entre(r, 3, 15);
    const inicio = `2026-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    const f = new Date(`${inicio}T00:00:00`);
    f.setDate(f.getDate() + dias - 1);
    const pagado = redondear((e.salario / 30) * dias * (tipo === 1 ? 0.6667 : 1), 100);
    const abonado = i % 3 === 0 ? pagado : i % 3 === 1 ? redondear(pagado * 0.5) : 0;
    return {
      raizId: 9000 + i,
      empleadoId: e.id,
      inicio,
      fin: f.toISOString().slice(0, 10),
      dias,
      pagado,
      total: pagado,
      saldo: pagado - abonado,
      estadoIc: pagado - abonado <= 0 ? "PA" : "AB",
      observacion: "",
      diagnostico: elegir(r, ["J069 Infección respiratoria", "M545 Lumbago", "A09X Diarrea", "S934 Esguince de tobillo", "O800 Parto único espontáneo"]),
      tipo,
      epsId: 1 + EPS.indexOf(e.eps as (typeof EPS)[number]),
      arlId: 101,
    };
  });
})();
let sig = 700;
let PAGOS: IPagoIc[] = ICS.filter((ic) => ic.pagado !== ic.saldo).map((ic, i) => nuevoPago(ic.tipo === 2 ? ic.arlId : ic.epsId, ic.tipo, ic.empleadoId, ic.inicio, ic.pagado - ic.saldo, "", i % 2 ? "C" : "CC", ic));

function nuevoPago(administradoraId: number, tipo: number, empleadoId: number, inicioIc: string, valor: number, observacion: string, estado: string, ic?: IcDemo): IPagoIc {
  const e = ACTIVOS.find((x) => x.id === empleadoId);
  return {
    id: ++sig,
    administradoraId,
    administradora: ADMINISTRADORAS.find((a) => a.id === administradoraId)?.nombre ?? "",
    tipo,
    empleadoId,
    cedula: e?.cedula ?? "",
    inicioIc,
    dias: ic?.dias ?? null,
    raizId: ic?.raizId ?? null,
    valor,
    saldo: ic ? ic.saldo : null,
    observacion,
    pagadoEn: "",
    estado,
    novedadCruceId: null,
    creadoPor: "demo",
    creadoEn: "2026-12-15T09:00:00",
  };
}
const pendientesDemo = (empleadoId: number, inicio: string, tipo: TipoIc) => ICS.filter((ic) => ic.empleadoId === empleadoId && ic.inicio === inicio && ic.tipo === tipo);
function cruzarDemo(p: IPagoIc, ic: IcDemo): IResultadoPagoIc {
  ic.saldo -= p.valor;
  ic.estadoIc = ic.saldo <= 0 ? "PA" : "AB";
  Object.assign(p, { estado: "C", raizId: ic.raizId, dias: ic.dias, saldo: ic.saldo });
  return { carteraId: p.id, empleadoId: p.empleadoId, estado: "C", raizId: ic.raizId, saldo: ic.saldo, estadoIc: ic.estadoIc };
}
function aplicarDemo(empleadoId: number, inicio: string, tipo: TipoIc, administradoraId: number, valor: number, observacion: string): IResultadoPagoIc {
  const p = nuevoPago(administradoraId, tipo, empleadoId, inicio, valor, observacion, "G");
  PAGOS = [...PAGOS, p];
  const ics = pendientesDemo(empleadoId, inicio, tipo);
  if (ics.length > 1) throw invalido("Se debe revisar esta IC porque hay inconsistencia");
  if (!ics.length) return { carteraId: p.id, empleadoId, estado: "G", raizId: null, saldo: null, estadoIc: null };
  return cruzarDemo(p, ics[0]!);
}
interface LineaArchivo {
  numero: number;
  cruda: string;
  cedula: string;
  administradoraId: number;
  tipo: TipoIc;
  inicio: string;
  valor: number;
  observacion: string;
}
function leerArchivo(separador: string, contenido: string): LineaArchivo[] {
  const lineas = contenido.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return lineas.map((cruda, i) => {
    const f = cruda.split(separador);
    if (f.length !== 6) throw invalido(`Error de estructura línea ${i + 1}. Estructura: cedula, IdEPS, TipoIc, FechaInicio (YYYY-mm-dd), valorPago, Observacion`);
    const valor = Number(f[4]!.trim().replace(/,/g, ""));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f[3]!.trim()) || Number.isNaN(valor) || Number.isNaN(Number(f[1])) || Number.isNaN(Number(f[2]))) throw invalido(`Línea ${i + 1}: valores inválidos (${cruda})`);
    return { numero: i + 1, cruda, cedula: f[0]!.trim(), administradoraId: Number(f[1]), tipo: Number(f[2]) as TipoIc, inicio: f[3]!.trim(), valor, observacion: f[5]!.trim() };
  });
}
function gestionDemo(): IGestionIc[] {
  return ICS.map((ic) => {
    const cobrado = PAGOS.filter((p) => p.raizId === ic.raizId && p.estado !== "I").reduce((s, p) => s + p.valor, 0);
    const e = ACTIVOS.find((x) => x.id === ic.empleadoId)!;
    return {
      empleadoId: ic.empleadoId,
      cedula: e.cedula,
      novedadId: ic.raizId,
      novedadPrincipalId: null,
      tipoIc: ic.tipo === 2 ? 2 : 1,
      clase: CLASE[ic.tipo],
      observacion: ic.observacion,
      inicio: ic.inicio,
      fin: ic.fin,
      inicioReal: ic.inicio,
      finReal: ic.fin,
      pagadoNomina: ic.pagado,
      total: ic.total,
      cobrado,
      eps: ADMINISTRADORAS.find((a) => a.id === ic.epsId)?.nombre ?? "",
      arl: ADMINISTRADORAS.find((a) => a.id === ic.arlId)?.nombre ?? "",
      centro: "",
      subcentro: "",
      dias: ic.dias,
    };
  });
}

/* ---------------------------------------------------------------- repositorio */

/** Cartera de incapacidades (cobro a EPS/ARL de lo pagado en nómina). En modo demo trabaja sobre datos en memoria. */
export const incapacidadRepository = {
  async list(): Promise<IIncapacidad[]> {
    return INCAPACIDADES;
  },
  async administradoras(tipo?: "EPS" | "ARL"): Promise<IAdministradora[]> {
    if (!modoDemo()) return api.administradoras(tipo);
    return ADMINISTRADORAS.filter((a) => !tipo || a.tipo === tipo);
  },
  async pendientes(empleadoId: number, inicio: string, tipo: TipoIc): Promise<IIcPendiente[]> {
    if (!modoDemo()) return api.pendientes(empleadoId, inicio, tipo);
    return pendientesDemo(empleadoId, inicio, tipo);
  },
  async registrarPago(p: IPagoManualIc): Promise<IResultadoPagoIc> {
    if (!modoDemo()) return api.registrarPago(p);
    return aplicarDemo(p.empleadoId, p.inicioIc, p.tipo, p.administradoraId, p.valor, p.observacion);
  },
  async verificarArchivo(separador: string, contenido: string): Promise<IVerificacionArchivoIc> {
    if (!modoDemo()) return api.verificarArchivo(separador, contenido);
    const errores: string[] = [];
    const advertencias: string[] = [];
    let total = 0;
    const lineas = leerArchivo(separador, contenido);
    for (const l of lineas) {
      if (l.cedula.length <= 5) {
        errores.push(`${l.cruda} (revisar cedula)`);
        continue;
      }
      const e = ACTIVOS.find((x) => x.cedula === l.cedula);
      if (!e) {
        errores.push(`${l.cruda} (Funcionario no existe)`);
        continue;
      }
      total += l.valor;
      if (!pendientesDemo(e.id, l.inicio, l.tipo).length) advertencias.push(`${l.cruda} (Ic no encontradas)`);
    }
    return { lineas: lineas.length, total, errores: errores.length, lineasError: errores, advertencias };
  },
  async importarArchivo(separador: string, contenido: string): Promise<IResultadoPagoIc[]> {
    if (!modoDemo()) return api.importarArchivo(separador, contenido);
    return leerArchivo(separador, contenido).map((l) => {
      const e = ACTIVOS.find((x) => x.cedula === l.cedula);
      if (!e) throw invalido(`Línea ${l.numero}: el funcionario ${l.cedula} no existe`);
      return aplicarDemo(e.id, l.inicio, l.tipo, l.administradoraId, l.valor, l.observacion);
    });
  },
  async pagos(estado: string, administradoras: number[]): Promise<IPagoIc[]> {
    if (!modoDemo()) return api.pagos(estado, administradoras);
    return PAGOS.filter((p) => p.estado === estado && (!administradoras.length || administradoras.includes(p.administradoraId ?? -1)));
  },
  async previaCruce(raizId: number): Promise<IIcPendiente> {
    if (!modoDemo()) return api.previaCruce(raizId);
    const ic = ICS.find((x) => x.raizId === raizId);
    if (!ic) throw new ServerApiError({ message: `No se encontró la incapacidad ${raizId}`, status: 404 });
    return ic;
  },
  async cruzar(cruces: { carteraId: number; raizId: number }[]): Promise<IResultadoPagoIc[]> {
    if (!cruces.length) throw invalido("Seleccione los pagos a cruzar");
    if (!modoDemo()) return api.cruzar(cruces);
    return cruces.flatMap((c) => {
      const p = PAGOS.find((x) => x.id === c.carteraId);
      if (!p) throw new ServerApiError({ message: `El pago ${c.carteraId} no existe`, status: 404 });
      if (p.estado !== "G") throw new ServerApiError({ message: `El pago ${c.carteraId} ya no está pendiente de cruce`, status: 409 });
      const ic = ICS.find((x) => x.raizId === c.raizId);
      return ic ? [cruzarDemo(p, ic)] : [];
    });
  },
  async confirmaciones(administradoras: number[]): Promise<IConfirmacionIc[]> {
    if (!modoDemo()) return api.confirmaciones(administradoras);
    const cruzados = PAGOS.filter((p) => p.estado === "C" && (!administradoras.length || administradoras.includes(p.administradoraId ?? -1)));
    const raices = [...new Set(cruzados.map((p) => p.raizId!))];
    return raices.map((raiz) => {
      const ic = ICS.find((x) => x.raizId === raiz)!;
      const propios = PAGOS.filter((p) => p.raizId === raiz && p.estado === "C");
      const abonado = propios.reduce((s, p) => s + p.valor, 0);
      return {
        raizId: raiz,
        empleadoId: ic.empleadoId,
        cedula: propios[0]!.cedula,
        clase: CLASE[ic.tipo],
        inicio: ic.inicio,
        fin: ic.fin,
        dias: ic.dias,
        estadoIc: ic.estadoIc,
        pagadoNomina: ic.pagado,
        abonado,
        abonos: propios.length,
        saldo: ic.pagado - abonado,
        fechaSugerida: "2026-12-30",
      };
    });
  },
  async confirmar(items: IConfirmarIc[]): Promise<IResultadoConfirmacionIc[]> {
    if (!items.length) throw invalido("Seleccione las incapacidades a confirmar");
    if (!modoDemo()) return api.confirmar(items);
    const pendientes = await this.confirmaciones([]);
    return items.map((i) => {
      const c = pendientes.find((x) => x.raizId === i.raizId);
      if (!c) throw invalido(`La incapacidad ${i.raizId} no tiene abonos por confirmar`);
      const novedadId = c.saldo !== 0 ? ++sig : null;
      PAGOS = PAGOS.map((p) => (p.raizId === i.raizId && p.estado === "C" ? { ...p, estado: "CC", novedadCruceId: novedadId } : p));
      return { raizId: i.raizId, novedadId, saldo: c.saldo };
    });
  },
  async gestion(f: IFiltroGestionIc): Promise<IGestionIc[]> {
    if (!modoDemo()) return api.gestion(f);
    return gestionDemo().filter((g) => {
      const ic = ICS.find((x) => x.raizId === g.novedadId)!;
      const estado = f.estadoIc === "AB" ? ic.estadoIc !== "PA" : ic.estadoIc === "PA";
      return (
        estado &&
        (f.tipo === null || ic.tipo === f.tipo) &&
        (!f.eps.length || f.eps.includes(ic.epsId)) &&
        (!f.arl.length || f.arl.includes(ic.arlId)) &&
        (!f.desde || g.inicio >= f.desde) &&
        (!f.hasta || (f.desde ? g.inicio <= f.hasta : g.fin <= f.hasta))
      );
    });
  },
  async detalleGestion(novedadId: number, empleadoId: number): Promise<IPagoIc[]> {
    if (!modoDemo()) return api.detalleGestion(novedadId, empleadoId);
    return PAGOS.filter((p) => p.raizId === novedadId && p.empleadoId === empleadoId && p.estado !== "I");
  },
  async pagoGestion(novedadId: number, p: IPagoGestionIc): Promise<IResultadoPagoIc> {
    if (!modoDemo()) return api.pagoGestion(novedadId, p);
    const ic = ICS.find((x) => x.raizId === novedadId && x.empleadoId === p.empleadoId);
    if (!ic) throw invalido("No se puede insertar registro, se encontró mas de una novedad");
    const g = gestionDemo().find((x) => x.novedadId === novedadId)!;
    const debe = g.total - g.cobrado;
    const valor = p.pagadaTotal ? debe : p.valor;
    const pago = nuevoPago(ic.tipo === 2 ? ic.arlId : ic.epsId, ic.tipo, p.empleadoId, ic.inicio, valor, p.observacion, "C", ic);
    ic.saldo = p.pagadaTotal ? 0 : debe - p.valor;
    ic.estadoIc = p.pagadaTotal ? "PA" : "AB";
    PAGOS = [...PAGOS, { ...pago, saldo: ic.saldo, pagadoEn: p.fechaPago }];
    return { carteraId: pago.id, empleadoId: p.empleadoId, estado: "C", raizId: novedadId, saldo: ic.saldo, estadoIc: ic.estadoIc };
  },
  async devolverSinPagar(novedadId: number, empleadoId: number): Promise<number> {
    if (!modoDemo()) return api.devolverSinPagar(novedadId, empleadoId);
    let n = 0;
    PAGOS = PAGOS.map((p) => (p.raizId === novedadId && p.empleadoId === empleadoId && (p.saldo ?? 0) <= 0 && p.estado !== "I" ? (n++, { ...p, estado: "I" }) : p));
    const ic = ICS.find((x) => x.raizId === novedadId);
    if (ic) ic.estadoIc = "AB";
    return n;
  },
  async anularGestion(novedadId: number, carteraId: number): Promise<void> {
    if (!modoDemo()) return api.anularGestion(novedadId, carteraId);
    const propios = PAGOS.filter((p) => p.raizId === novedadId && p.estado !== "I");
    if (propios.at(-1)?.id !== carteraId) throw invalido("No se puede anular, debe de anular las gestiones mas recientes");
    const p = propios.at(-1)!;
    PAGOS = PAGOS.map((x) => (x.id === carteraId ? { ...x, estado: "I" } : x));
    const ic = ICS.find((x) => x.raizId === novedadId);
    if (ic) {
      ic.saldo += p.valor;
      ic.estadoIc = "AB";
    }
  },
  async reporte(desde: string, hasta: string): Promise<IReporteCarteraIc> {
    if (!desde) throw invalido("Debe indicar la fecha inicial");
    if (!hasta) throw invalido("Debe indicar la fecha final");
    if (!modoDemo()) return api.reporte(desde, hasta);
    const enRango = ICS.filter((ic) => ic.inicio >= desde && ic.inicio <= hasta);
    const filas: IFilaReporteIc[] = enRango.map((ic) => {
      const e = ACTIVOS.find((x) => x.id === ic.empleadoId)!;
      return {
        estado: "Activo",
        empleadoId: ic.empleadoId,
        cedula: e.cedula,
        novedadId: ic.raizId,
        novedadPrincipalId: null,
        prorrogaDe: null,
        unidad: e.unidad,
        area: e.area,
        origen: ic.tipo === 2 ? "Laboral" : "Común",
        transito: "No",
        clase: CLASE[ic.tipo],
        inicio: ic.inicio,
        fin: ic.fin,
        dias: ic.dias,
        inicioReal: ic.inicio,
        finReal: ic.fin,
        diagnostico: ic.diagnostico.split(" ")[0]!,
        observacion: ic.observacion,
        documentoIc: "",
        valor: ic.pagado,
        abonado: ic.pagado - ic.saldo,
        saldo: ic.saldo,
        estadoIc: ic.saldo <= 0 ? "Pagado" : ic.saldo < ic.pagado ? "Con Abonos" : "Sin abonos",
        creadoPor: "demo",
        creadoEn: `${ic.inicio}T08:00:00`,
      };
    });
    const pct = (a: number, b: number) => (b ? Math.round((a * 10000) / b) / 100 : null);
    const color = (v: number | null) => (v === null ? null : v <= 19 ? "bg-green" : v <= 49 ? "bg-yellow" : "bg-red");
    const kpis: IKpiCarteraIc[] = [1, 2, 3].map((tipo) => {
      const pend = enRango.filter((ic) => (tipo === 1 ? ic.tipo === 1 || ic.tipo === 4 : ic.tipo === tipo) && ic.saldo > 0);
      const todos = ICS.filter((ic) => (tipo === 1 ? ic.tipo === 1 || ic.tipo === 4 : ic.tipo === tipo));
      const cantidad = pend.length;
      const valor = pend.reduce((s, x) => s + x.saldo, 0);
      const cantidadTotal = todos.length;
      const valorTotal = todos.reduce((s, x) => s + x.pagado, 0);
      const pc = pct(cantidad, cantidadTotal);
      const pv = pct(valor, valorTotal);
      return { tipo, cantidad, valor, cantidadTotal, valorTotal, pctCantidad: pc, pctValor: pv, colorCantidad: color(pc), colorValor: color(pv) };
    });
    return { filas, kpis };
  },
};
