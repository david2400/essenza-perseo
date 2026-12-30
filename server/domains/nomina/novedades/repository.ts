import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { CONCEPTOS_NOVEDAD, NOVEDADES } from "@/server/demo/nomina";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { novedadPerseo } from "./perseo";
import { VACACIONES_APARTE, type IConceptoNomina, type INovedad, type INovedadForm, type IPlanoDdnFila } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/** Novedades de nómina. PERSEO_DEMO=true: datos de ejemplo; si no, perseo.ts (/api/payroll/novelties). */
let novedades: INovedad[] = [...NOVEDADES];

export const novedadRepository = {
  async list(): Promise<INovedad[]> {
    if (!modoDemo()) return novedadPerseo.list();
    return novedades;
  },
  /** Conceptos del formulario. Como en el PHP, las vacaciones no se ofrecen: se registran en su módulo, que valida cruces. */
  async conceptos(): Promise<IConceptoNomina[]> {
    const todos = modoDemo() ? CONCEPTOS_NOVEDAD : await novedadPerseo.conceptos();
    return todos.filter((c) => c.clase !== "vacaciones");
  },
  async guardar(f: INovedadForm): Promise<INovedad> {
    if (!modoDemo()) return novedadPerseo.guardar(f);
    const e = ACTIVOS.find((x) => x.id === f.empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no tiene contrato activo.", status: 409 });
    const c = CONCEPTOS_NOVEDAD.find((x) => x.id === f.conceptoId);
    if (!c) throw new ServerApiError({ message: "Seleccione un concepto válido.", status: 400 });
    if (c.clase === "vacaciones") throw new ServerApiError({ message: VACACIONES_APARTE, status: 409 });
    if (!f.fechaInicial) throw new ServerApiError({ message: "La fecha inicial es obligatoria.", status: 400 });
    if (f.fechaFinal && f.fechaFinal < f.fechaInicial) throw new ServerApiError({ message: "La fecha final no puede ser menor que la inicial.", status: 400 });
    const cantidad = Number(f.cantidad ?? 1);
    const valor = f.valor ?? (c.clase === "horas" ? Math.round((e.salario / 230) * cantidad) : Math.round((e.salario / 30) * cantidad));
    const n: INovedad = {
      id: Math.max(0, ...novedades.map((x) => x.id)) + 1,
      empleadoId: e.id,
      cedula: e.cedula,
      nombre: e.nombre,
      concepto: `${c.id} · ${c.nombre}`,
      tipo: c.tipo,
      fechaInicial: f.fechaInicial,
      fechaFinal: f.fechaFinal ?? null,
      cantidad,
      valor,
      documento: f.documento ?? "",
      observacion: f.observacion ?? "",
      usuario: "Usuario actual",
      estado: "Pendiente",
    };
    novedades = [n, ...novedades];
    return n;
  },
  async anular(id: number): Promise<INovedad> {
    if (!modoDemo()) return novedadPerseo.anular(id);
    const n = novedades.find((x) => x.id === id);
    if (!n) throw new ServerApiError({ message: "La novedad no existe.", status: 404 });
    if (n.estado === "Aplicada") throw new ServerApiError({ message: "La novedad ya fue aplicada en una nómina y no se puede anular.", status: 409 });
    const nueva = { ...n, estado: "Anulada" as const };
    novedades = novedades.map((x) => (x.id === id ? nueva : x));
    return nueva;
  },
  /** Valida un plano de descuentos (cédula;concepto;valor;cuotas). */
  async validarPlano(contenido: string, separador: string): Promise<IPlanoDdnFila[]> {
    if (!modoDemo()) return novedadPerseo.validarPlano(contenido, separador);
    return contenido
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l, i) => {
        const [cedula = "", concepto = "", valor = "", cuotas = "1"] = l.split(separador).map((x) => x.trim());
        const e = ACTIVOS.find((x) => x.cedula === cedula);
        const v = Number(valor);
        const resultado = !e ? "Error: cédula no existe o sin contrato activo" : !CONCEPTOS_NOVEDAD.some((c) => c.abreviado === concepto || c.id === concepto && c.clase !== "vacaciones") ? "Error: concepto no existe o no se permite" : !(v > 0) ? "Error: valor inválido" : "OK";
        return { fila: i + 1, cedula, nombre: e?.nombre ?? "—", concepto, valor: v || 0, cuotas: Number(cuotas) || 1, resultado };
      });
  },
  async cargarPlano(filas: IPlanoDdnFila[]): Promise<number> {
    if (!modoDemo()) return novedadPerseo.cargarPlano(filas);
    const validas = filas.filter((f) => f.resultado === "OK");
    for (const f of validas) {
      const c = CONCEPTOS_NOVEDAD.find((x) => x.abreviado === f.concepto || x.id === f.concepto)!;
      const e = ACTIVOS.find((x) => x.cedula === f.cedula)!;
      await novedadRepository.guardar({ empleadoId: e.id, conceptoId: c.id, fechaInicial: hoyColombia(), valor: f.valor, cantidad: f.cuotas, observacion: "Plano DDN" });
    }
    return validas.length;
  },
};
