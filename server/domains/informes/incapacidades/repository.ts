import "server-only";

import { ACTIVOS, azar, elegir, entre, redondear } from "@/server/demo/base";
import { INFORME_INCAPACIDADES } from "@/server/demo/informes";
import { modoDemo } from "@/server/lib/fuente-datos";
import { informeIcPerseo as api } from "./perseo";
import type { AlcanceIc, IDetalleIc, IInformeIc, IInformeIncapacidades, IPoblacionIc } from "./types";

/* Datos de ejemplo: los últimos 12 meses hasta diciembre de 2026. */
const MESES_DEMO = Array.from({ length: 12 }, (_, i) => ({ anio: i === 0 ? 2025 : 2026, mes: i === 0 ? 12 : i }));
const DETALLE: IDetalleIc[] = (() => {
  const r = azar(9312);
  return Array.from({ length: 90 }, (_, i) => {
    const e = ACTIVOS[(i * 11 + 5) % ACTIVOS.length]!;
    const { anio, mes } = MESES_DEMO[i % 12]!;
    const prof = r() < 0.15;
    const dias = r() < 0.4 ? entre(r, 1, 2) : entre(r, 3, 20);
    const ini = `${anio}-${String(mes).padStart(2, "0")}-${String(entre(r, 1, 25)).padStart(2, "0")}`;
    const f = new Date(`${ini}T00:00:00`);
    f.setDate(f.getDate() + dias - 1);
    return {
      empleadoId: e.id,
      cedula: e.cedula,
      area: e.area,
      cargo: e.cargo,
      inicio: ini,
      fin: f.toISOString().slice(0, 10),
      dias,
      tipoProfesional: prof ? "Profesional" : "Común",
      clase: prof ? "Profesional" : dias <= 2 ? "Empresa" : "Enfermedad",
      diagnostico: elegir(r, ["J069 Infección respiratoria", "M545 Lumbago", "A09X Diarrea", "S934 Esguince de tobillo", "K297 Gastritis"]),
      anio,
      mes,
      creadoEn: `${ini}T09:00:00`,
      creadoPor: "demo",
    };
  });
})();

function informeDemo(alcance: AlcanceIc): IInformeIc {
  const mensual = MESES_DEMO.flatMap(({ anio, mes }) =>
    ["Profesional", "Empresa", "Enfermedad"].map((clase) => {
      const xs = DETALLE.filter((d) => d.anio === anio && d.mes === mes && d.clase === clase);
      return { anio, mes, clase, cantidad: xs.length, valor: redondear(xs.reduce((s, d) => s + d.dias * 62_000, 0), 1000) };
    }),
  );
  const poblacionMes = MESES_DEMO.flatMap(({ anio, mes }) =>
    [1, 2].map((tipoIc) => ({ anio, mes, tipoIc, cantidad: new Set(DETALLE.filter((d) => d.anio === anio && d.mes === mes && (tipoIc === 2) === (d.clase === "Profesional")).map((d) => d.empleadoId)).size })),
  );
  return { alcance, mensual, poblacionMes, detalle: DETALLE };
}

/** Indicadores de incapacidades del último año, por el alcance (interfaz) pedido. */
export const informeIncapacidadesRepository = {
  async obtener(): Promise<IInformeIncapacidades> {
    return INFORME_INCAPACIDADES;
  },
  async informe(alcance: AlcanceIc): Promise<IInformeIc> {
    if (modoDemo()) return informeDemo(alcance);
    const [mensual, poblacionMes, detalle] = await Promise.all([api.mensual(alcance), api.poblacionMes(alcance), api.detalle(alcance)]);
    return { alcance, mensual, poblacionMes, detalle };
  },
  async poblacion(alcance: AlcanceIc, anio: number, mes: number): Promise<IPoblacionIc[]> {
    if (!modoDemo()) return api.poblacion(alcance, anio, mes);
    const xs = DETALLE.filter((d) => d.anio === anio && d.mes === mes);
    const clases = ["Enfermedad", "Profesional"];
    return clases.map((clase) => ({ clase, cantidad: new Set(xs.filter((d) => (clase === "Profesional") === (d.clase === "Profesional")).map((d) => d.empleadoId)).size }));
  },
};
