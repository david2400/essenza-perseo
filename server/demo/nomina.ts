/** @format */

import "server-only";
import { ACTIVOS, azar, elegir, entre, redondear } from "./base";
import type {
  ICreditoEstudio,
  ICuotaCredito,
  IConceptoNomina,
  IIncapacidad,
  INovedad,
  IPeriodo,
  EstadoPeriodo,
} from "@/server/domains/nomina/types";

const pad = (n: number) => String(n).padStart(2, "0");
const ultimoDia = (a: number, m: number) => new Date(Date.UTC(a, m, 0)).getUTCDate();

/** Periodos quincenales de 2026 (enero a diciembre Q2). */
export const PERIODOS: IPeriodo[] = (() => {
  const r = azar(2026);
  const out: IPeriodo[] = [];
  let id = 1;
  for (let m = 1; m <= 12; m++) {
    for (const q of [1, 2] as const) {
      const actual = m === 12 && q === 2;
      const previo = m === 12 && q === 1;
      const estado: EstadoPeriodo = actual ? "Calculado" : previo ? "Pagado" : m === 3 && q === 1 ? "Anulado" : "Cerrado";
      const empleados = entre(r, 104, 112);
      const devengado = redondear(empleados * entre(r, 1_850_000, 2_150_000), 1000) * (m === 6 || m === 12 ? (q === 2 ? 1.45 : 1) : 1);
      const deducido = redondear(devengado * 0.142, 1000);
      out.push({
        id: id++,
        anio: 2026,
        mes: m,
        quincena: q,
        nombre: `2026-${pad(m)} Q${q}`,
        frecuencia: "Quincenal",
        fechaInicio: `2026-${pad(m)}-${q === 1 ? "01" : "16"}`,
        fechaFin: `2026-${pad(m)}-${q === 1 ? "15" : pad(ultimoDia(2026, m))}`,
        empleados,
        devengado: Math.round(devengado),
        deducido,
        neto: Math.round(devengado) - deducido,
        estado,
      });
    }
  }
  return out.reverse();
})();

export const CONCEPTOS_NOVEDAD: IConceptoNomina[] = [
  { id: "010", abreviado: "HED", nombre: "Hora extra diurna", tipo: "Devengo", clase: "horas" },
  { id: "011", abreviado: "HEN", nombre: "Hora extra nocturna", tipo: "Devengo", clase: "horas" },
  { id: "012", abreviado: "RN", nombre: "Recargo nocturno", tipo: "Devengo", clase: "horas" },
  { id: "013", abreviado: "HEFD", nombre: "Hora extra festiva diurna", tipo: "Devengo", clase: "horas" },
  { id: "015", abreviado: "BONIF", nombre: "Bonificación extralegal", tipo: "Devengo", clase: "valor" },
  { id: "020", abreviado: "INCEG", nombre: "Incapacidad enfermedad general", tipo: "Devengo", clase: "incapacidad" },
  { id: "021", abreviado: "INCLAB", nombre: "Incapacidad laboral", tipo: "Devengo", clase: "incapacidad" },
  { id: "022", abreviado: "LICMAT", nombre: "Licencia de maternidad", tipo: "Devengo", clase: "incapacidad" },
  { id: "025", abreviado: "LNR", nombre: "Licencia no remunerada", tipo: "Deducción", clase: "general" },
  { id: "030", abreviado: "VACDIS", nombre: "Vacaciones disfrutadas", tipo: "Devengo", clase: "vacaciones" },
  { id: "120", abreviado: "EMBARGO", nombre: "Embargo judicial", tipo: "Deducción", clase: "embargo" },
  { id: "130", abreviado: "LIBRANZA", nombre: "Libranza", tipo: "Deducción", clase: "valor" },
  { id: "131", abreviado: "FONDOEMP", nombre: "Fondo de empleados", tipo: "Deducción", clase: "valor" },
  { id: "132", abreviado: "PUNTOVTA", nombre: "Crédito en puntos de venta", tipo: "Deducción", clase: "valor" },
  { id: "135", abreviado: "SANCION", nombre: "Suspensión / sanción", tipo: "Deducción", clase: "general" },
];

export const NOVEDADES: INovedad[] = (() => {
  const r = azar(777);
  return Array.from({ length: 64 }, (_, i) => {
    const e = ACTIVOS[(i * 7) % ACTIVOS.length]!;
    const c = elegir(r, CONCEPTOS_NOVEDAD);
    const dia = entre(r, 1, 15);
    const cantidad = c.clase === "horas" ? entre(r, 2, 16) : c.clase === "incapacidad" || c.clase === "vacaciones" ? entre(r, 2, 15) : 1;
    const valor = c.clase === "horas" ? Math.round((e.salario / 230) * cantidad * 1.25) : c.clase === "valor" || c.clase === "embargo" ? redondear(entre(r, 80_000, 650_000), 1000) : Math.round((e.salario / 30) * cantidad);
    return {
      id: 5000 + i,
      empleadoId: e.id,
      cedula: e.cedula,
      nombre: e.nombre,
      concepto: `${c.id} · ${c.nombre}`,
      tipo: c.tipo,
      fechaInicial: `2026-12-${pad(dia + 15 > 31 ? dia : dia + (i % 2 ? 15 : 0))}`,
      fechaFinal: c.clase === "incapacidad" || c.clase === "vacaciones" ? `2026-12-${pad(Math.min(31, dia + cantidad))}` : null,
      cantidad,
      valor,
      documento: c.clase === "incapacidad" ? `IC-${entre(r, 10000, 99999)}` : "",
      observacion: "",
      usuario: elegir(r, ["dlopez", "mgiraldo", "atoro"]),
      estado: i % 9 === 0 ? "Aplicada" : i % 17 === 0 ? "Anulada" : "Pendiente",
    };
  });
})();

const CIE = ["J06.9 Infección aguda vías respiratorias", "M54.5 Lumbago no especificado", "A09 Diarrea y gastroenteritis", "K29.7 Gastritis", "S93.4 Esguince de tobillo", "O80 Parto único espontáneo", "F43.2 Trastorno de adaptación", "R51 Cefalea", "J45.9 Asma", "M75.1 Síndrome del manguito rotador"];

export const INCAPACIDADES: IIncapacidad[] = (() => {
  const r = azar(1186);
  return Array.from({ length: 72 }, (_, i) => {
    const e = ACTIVOS[(i * 5 + 2) % ACTIVOS.length]!;
    const tipo = i % 23 === 4 ? "Licencia de maternidad" : i % 19 === 3 ? "Licencia de paternidad" : i % 7 === 2 ? "Laboral" : "Enfermedad general";
    const dias = tipo === "Licencia de maternidad" ? 126 : tipo === "Licencia de paternidad" ? 14 : entre(r, 2, 21);
    const m = entre(r, 1, 12);
    const d = entre(r, 1, 20);
    const valor = Math.round((e.salario / 30) * dias * (tipo === "Enfermedad general" ? 0.6667 : 1));
    const estado = elegir(r, ["Radicada", "Por radicar", "Pagada", "Pagada", "Negada"] as const);
    const pagado = estado === "Pagada" ? valor : estado === "Radicada" ? Math.round(valor * 0.4) : 0;
    return {
      id: 9000 + i,
      empleadoId: e.id,
      cedula: e.cedula,
      nombre: e.nombre,
      tipo,
      clase: i % 6 === 5 ? "Prórroga" : "Nueva",
      fechaInicial: `2026-${pad(m)}-${pad(d)}`,
      fechaFinal: `2026-${pad(m)}-${pad(Math.min(28, d + Math.min(dias, 8)))}`,
      dias,
      diagnostico: tipo === "Licencia de maternidad" ? "O80 Parto único espontáneo" : elegir(r, CIE),
      entidad: tipo === "Laboral" ? "ARL Sura" : e.eps,
      valor,
      valorNomina: valor,
      pagado,
      saldo: estado === "Negada" ? 0 : valor - pagado,
      estado,
    };
  });
})();

function amortizar(valor: number, tasa: number, plazo: number, inicio: string, pagadas: number): ICuotaCredito[] {
  const i = tasa / 100;
  const cuota = i === 0 ? valor / plazo : (valor * i) / (1 - Math.pow(1 + i, -plazo));
  let saldo = valor;
  const [a, m] = inicio.split("-").map(Number) as [number, number];
  return Array.from({ length: plazo }, (_, n) => {
    const interes = Math.round(saldo * i);
    const capital = Math.round(cuota - interes);
    saldo = Math.max(0, saldo - capital);
    const mes = ((m - 1 + n) % 12) + 1;
    const anio = a + Math.floor((m - 1 + n) / 12);
    return { nro: n + 1, tipo: "Cuota", fecha: `${anio}-${pad(mes)}-30`.replace("-02-30", "-02-28"), cuota: capital, interes, total: capital + interes, saldo, estado: n < pagadas ? "Pagada" : "Pendiente" };
  });
}

export const CREDITOS_ESTUDIO: ICreditoEstudio[] = ACTIVOS.slice(10, 22).map((e, k) => {
  const valor = [3_800_000, 5_200_000, 2_400_000, 7_600_000][k % 4]!;
  const plazo = [12, 18, 24][k % 3]!;
  const fechaInicio = `2026-${pad((k % 9) + 1)}-30`;
  const cuotas = amortizar(valor, 0.9, plazo, fechaInicio, Math.min(plazo, 12 - (k % 9)));
  const saldo = cuotas.filter((c) => c.estado === "Pendiente").reduce((s, c) => s + c.cuota, 0);
  return {
    id: 300 + k,
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    programa: ["Especialización en gerencia en salud", "Tecnología en regencia de farmacia", "Maestría en educación", "Profesional en enfermería"][k % 4]!,
    valor,
    tasa: 0.9,
    plazo,
    fechaInicio,
    frecuencia: "Mensual",
    saldo,
    estado: saldo === 0 ? "Pagado" : "Vigente",
    cuotas,
  };
});

/** Costo total de nómina por mes (devengado de ambas quincenas). */
export const COSTO_MENSUAL = Array.from({ length: 12 }, (_, i) => {
  const m = i + 1;
  const ps = PERIODOS.filter((p) => p.mes === m && p.estado !== "Anulado");
  return { mes: m, devengado: ps.reduce((s, p) => s + p.devengado, 0), deducido: ps.reduce((s, p) => s + p.deducido, 0) };
});
