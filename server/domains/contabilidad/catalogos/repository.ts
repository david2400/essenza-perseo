import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { catalogoContablePerseo } from "./perseo";
import { TIPOS_DISTRIBUCION, type ICentroContable, type IConceptoContable, type IDistribucion, type IFilaPlan, type IGrupoConceptos, type IGrupoConceptosDetalle, type ILineaPlan, type INuevaDistribucion, type IPlanCuentas, type IPlanCuentasDetalle, type IPlanCuentasForm } from "./types";

const mal = (m: string, status = 400) => new ServerApiError({ message: m, status });

const CONCEPTOS_DEMO: IConceptoContable[] = [
  ["001", "Sueldo básico"], ["010", "Hora extra diurna"], ["012", "Recargo nocturno"], ["030", "Prima de servicios"], ["031", "Vacaciones"], ["032", "Cesantías"], ["100", "Aporte salud"], ["101", "Aporte pensión"],
].map(([codigo, nombre], i) => ({ id: i + 1, codigo: codigo!, nombre: nombre! }));
const CENTROS_DEMO: ICentroContable[] = [
  { codigo: "010", nombre: "IPS Comfenalco", subcentros: [{ codigo: "1001", nombre: "Urgencias" }, { codigo: "1002", nombre: "Consulta externa" }] },
  { codigo: "020", nombre: "Administración", subcentros: [{ codigo: "2001", nombre: "Gestión humana" }, { codigo: "2002", nombre: "Contabilidad" }] },
];
let gruposDemo: IGrupoConceptosDetalle[] = ["Total devengado", "Total deducido", "Base seguridad social", "Base prestaciones", "Base retención"].map((nombre, i) => ({
  codigo: i + 1, nombre, activo: true, conceptos: CONCEPTOS_DEMO.slice(i, i + 3).map((c) => ({ conceptoId: c.id, codigo: Number(c.codigo), nombre: c.nombre })),
}));
let distribucionesDemo: IDistribucion[] = ACTIVOS.slice(0, 6).map((e, i) => ({
  id: i + 1, tipo: i % 2 ? "ET" : "EC", empleadoId: e.id, cedula: e.cedula, conceptoId: i % 2 ? null : 1, conceptoCodigo: i % 2 ? null : 1, conceptoNombre: i % 2 ? "" : "Sueldo básico",
  centro: "", subcentro: "", frecuencia: "I", anio: null, mes: null,
  detalle: i % 3 === 0 ? [{ centro: "010", subcentro: "1001", porcentaje: 60, plan: null }, { centro: "010", subcentro: "1002", porcentaje: 40, plan: null }] : [{ centro: "020", subcentro: "2001", porcentaje: 100, plan: null }],
}));

const FILAS_DEMO: IFilaPlan[] = [
  ...gruposDemo.map((g) => ({ grupoId: g.codigo, abreviado: "", nombre: g.nombre })),
  { grupoId: 101, abreviado: "SAL", nombre: "Aporte salud empleado" },
];
let planesDemo: IPlanCuentasDetalle[] = [
  { codigo: 1, nombre: "Administración", lineas: [{ grupoId: 1, abreviado: "", cuenta: "510506", naturaleza: "D", centro: "010", subcentro: "1001", contrapartida: "250505", centroContrapartida: "", subcentroContrapartida: "" }] },
];

/** Reglas de AccountingPlanService (perseo) que se pueden avisar antes de enviar. Las filas sin cuenta no se guardan. */
function planValido(d: IPlanCuentasForm): IPlanCuentasForm {
  const nombre = d.nombre.trim();
  if (!nombre || nombre.length > 50) throw mal("El nombre del plan es obligatorio y de máximo 50 caracteres");
  const t = (v: string) => v.trim();
  const lineas = d.lineas
    .map((l): ILineaPlan => ({
      ...l,
      cuenta: t(l.cuenta), centro: t(l.centro), subcentro: t(l.subcentro), contrapartida: t(l.contrapartida),
      centroContrapartida: t(l.centroContrapartida), subcentroContrapartida: t(l.subcentroContrapartida),
    }))
    .filter((l) => l.cuenta);
  for (const l of lineas) {
    for (const v of [l.centroContrapartida, l.subcentroContrapartida])
      if (v && !/^\d{1,9}$/.test(v)) throw mal(`Cuenta ${l.cuenta}: el centro y el subcentro de la contrapartida deben ser números`);
  }
  return { nombre, lineas };
}

const nombreGrupo = (nombre: string) => {
  const t = nombre.trim();
  if (!t || t.length > 80) throw mal("El nombre es obligatorio y de máximo 80 caracteres");
  return t;
};

/** Reglas de la pantalla Distribucion del PHP (las mismas que valida Perseo), para avisar antes de enviar. */
function validarDistribucion(d: INuevaDistribucion) {
  const t = TIPOS_DISTRIBUCION.find((x) => x.valor === d.tipo);
  if (!t) throw mal("El tipo debe ser EC, ET, CCS o CST");
  if (t.empleado && !d.empleadoId) throw mal("El empleado es obligatorio");
  if (!t.empleado && (!d.centro || !d.subcentro)) throw mal("El centro y el subcentro son obligatorios");
  if (t.conceptos && !d.conceptoIds.length) throw mal("Seleccione al menos un concepto");
  if (d.frecuencia !== "I" && d.frecuencia !== "U") throw mal("La frecuencia debe ser I (indefinida) o U (única)");
  if (d.frecuencia === "U" && (!d.anio || !d.mes || d.mes < 1 || d.mes > 12)) throw mal("La frecuencia única exige año y mes válidos");
  if (!d.detalle.length) throw mal("Debe enviar el detalle de la distribución");
  d.detalle.forEach((l, i) => {
    const fila = `Fila ${i + 1}: `;
    if (!l.centro || !l.subcentro) throw mal(`${fila}el centro y el subcentro son obligatorios`);
    if (!(l.porcentaje > 0) || Math.round(l.porcentaje * 100) !== l.porcentaje * 100) throw mal(`${fila}el porcentaje es obligatorio, mayor que cero y con máximo 2 decimales`);
  });
  const total = Math.round(d.detalle.reduce((s, l) => s + l.porcentaje * 100, 0)) / 100;
  if (total !== 100) throw mal(`El detalle debe sumar 100% (suma ${total})`);
}

export const catalogoContableRepository = {
  async planes(): Promise<IPlanCuentas[]> {
    return modoDemo() ? planesDemo.map(({ codigo, nombre }) => ({ codigo, nombre })) : catalogoContablePerseo.planes();
  },
  async filasPlan(): Promise<IFilaPlan[]> {
    return modoDemo() ? FILAS_DEMO : catalogoContablePerseo.filasPlan();
  },
  async plan(codigo: number): Promise<IPlanCuentasDetalle> {
    if (!modoDemo()) return catalogoContablePerseo.plan(codigo);
    const p = planesDemo.find((x) => x.codigo === codigo);
    if (!p) throw mal(`Plan de cuentas ${codigo} no existe`, 404);
    return p;
  },
  async guardarPlan(codigo: number | null, datos: IPlanCuentasForm): Promise<IPlanCuentas> {
    const d = planValido(datos);
    if (!modoDemo()) return catalogoContablePerseo.guardarPlan(codigo, d);
    const id = codigo ?? Math.max(0, ...planesDemo.map((p) => p.codigo)) + 1;
    planesDemo = [...planesDemo.filter((p) => p.codigo !== id), { codigo: id, ...d }];
    return { codigo: id, nombre: d.nombre };
  },
  async inactivarPlan(codigo: number): Promise<IPlanCuentas[]> {
    if (modoDemo()) planesDemo = planesDemo.filter((p) => p.codigo !== codigo);
    else await catalogoContablePerseo.inactivarPlan(codigo);
    return catalogoContableRepository.planes();
  },
  async grupos(): Promise<IGrupoConceptos[]> {
    const xs = modoDemo() ? gruposDemo.map(({ conceptos: _c, ...g }) => g) : await catalogoContablePerseo.grupos();
    return [...xs].sort((a, b) => a.codigo - b.codigo);
  },
  async grupo(codigo: number): Promise<IGrupoConceptosDetalle> {
    if (!modoDemo()) return catalogoContablePerseo.grupo(codigo);
    const g = gruposDemo.find((x) => x.codigo === codigo);
    if (!g) throw mal("Grupo no encontrado", 404);
    return g;
  },
  async crearGrupo(codigo: number, nombre: string): Promise<IGrupoConceptos> {
    if (!Number.isInteger(codigo) || codigo <= 0) throw mal("El código del grupo es obligatorio y mayor que cero");
    const t = nombreGrupo(nombre);
    if (!modoDemo()) return catalogoContablePerseo.crearGrupo(codigo, t);
    if (gruposDemo.some((g) => g.codigo === codigo)) throw mal("El Codigo ya existe, por favor asigne otro", 409);
    const g = { codigo, nombre: t, activo: true, conceptos: [] };
    gruposDemo = [...gruposDemo, g];
    return { codigo, nombre: t, activo: true };
  },
  async actualizarGrupo(codigo: number, nombre: string, activo: boolean): Promise<IGrupoConceptos> {
    const t = nombreGrupo(nombre);
    if (!modoDemo()) return catalogoContablePerseo.actualizarGrupo(codigo, t, activo);
    if (!gruposDemo.some((g) => g.codigo === codigo)) throw mal("Grupo no encontrado", 404);
    gruposDemo = gruposDemo.map((g) => (g.codigo === codigo ? { ...g, nombre: t, activo } : g));
    return { codigo, nombre: t, activo };
  },
  async distribuciones(): Promise<IDistribucion[]> {
    return modoDemo() ? distribucionesDemo : catalogoContablePerseo.distribuciones();
  },
  async crearDistribucion(d: INuevaDistribucion): Promise<IDistribucion[]> {
    const t = TIPOS_DISTRIBUCION.find((x) => x.valor === d.tipo);
    const limpia: INuevaDistribucion = {
      ...d,
      empleadoId: t?.empleado ? d.empleadoId : null,
      centro: t?.empleado ? "" : d.centro,
      subcentro: t?.empleado ? "" : d.subcentro,
      conceptoIds: t?.conceptos ? d.conceptoIds : [],
      anio: d.frecuencia === "U" ? d.anio : null,
      mes: d.frecuencia === "U" ? d.mes : null,
    };
    validarDistribucion(limpia);
    if (!modoDemo()) {
      await catalogoContablePerseo.crearDistribucion(limpia);
      return catalogoContablePerseo.distribuciones();
    }
    const e = ACTIVOS.find((x) => x.id === limpia.empleadoId);
    const conceptos = limpia.conceptoIds.length ? limpia.conceptoIds.map((id) => CONCEPTOS_DEMO.find((c) => c.id === id) ?? null) : [null];
    let id = Math.max(0, ...distribucionesDemo.map((x) => x.id));
    distribucionesDemo = [
      ...conceptos.map((c) => ({
        id: ++id, tipo: limpia.tipo, empleadoId: limpia.empleadoId, cedula: e?.cedula ?? "", conceptoId: c?.id ?? null, conceptoCodigo: c ? Number(c.codigo) : null, conceptoNombre: c?.nombre ?? "",
        centro: limpia.centro, subcentro: limpia.subcentro, frecuencia: limpia.frecuencia, anio: limpia.anio, mes: limpia.mes, detalle: limpia.detalle,
      })),
      ...distribucionesDemo,
    ];
    return distribucionesDemo;
  },
  async inactivarDistribucion(id: number): Promise<IDistribucion[]> {
    if (!modoDemo()) {
      await catalogoContablePerseo.inactivarDistribucion(id);
      return catalogoContablePerseo.distribuciones();
    }
    if (!distribucionesDemo.some((x) => x.id === id)) throw mal("Distribución no encontrada", 404);
    distribucionesDemo = distribucionesDemo.filter((x) => x.id !== id);
    return distribucionesDemo;
  },
  async conceptos(): Promise<IConceptoContable[]> {
    return modoDemo() ? CONCEPTOS_DEMO : catalogoContablePerseo.conceptos();
  },
  async centros(): Promise<ICentroContable[]> {
    return modoDemo() ? CENTROS_DEMO : catalogoContablePerseo.centros();
  },
};
