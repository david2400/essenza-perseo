import "server-only";

import { fechasDe } from "@/server/demo/configuracion";
import { JORNADAS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { fechaCierrePerseo } from "./perseo";
import type { IFiltroCierre, IJornadaCierre, INuevaVentana, IVentanaCierre } from "./types";

const ultimoDia = (iso: string) => {
  const [a, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(a!, m!, 0)).toISOString().slice(0, 10);
};
const diaSiguiente = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
const jornadasDemo: IJornadaCierre[] = JORNADAS.slice(0, 3).map((nombre, i) => ({ id: i + 1, nombre, quincenal: i === 0 }));
let demo: IVentanaCierre[] = [2026, 2025].flatMap((anio) =>
  jornadasDemo.slice(0, 2).flatMap((j) =>
    fechasDe(anio, 0)
      .filter((f) => j.quincenal || f.quincena === 2)
      .map((f, i) => ({ id: anio * 1000 + j.id * 100 + i, jornadaId: j.id, jornada: j.nombre, anio, mes: f.mes, periodo: j.quincenal ? f.quincena : 0, inicio: j.quincenal ? f.inicioCorte : `${anio}-${String(f.mes).padStart(2, "0")}-01`, fin: f.finCorte })),
  ),
);
const ordenar = (xs: IVentanaCierre[]) => [...xs].sort((a, b) => b.anio - a.anio || a.mes - b.mes || a.periodo - b.periodo || a.jornada.localeCompare(b.jornada));

/** Mismas reglas que FechasCierres_controller::crear y Perseo, para avisar antes de enviar. */
function validar(anio: number, filas: INuevaVentana[], quincenal: boolean) {
  const mal = (m: string) => new ServerApiError({ message: m, status: 400 });
  if (!Number.isInteger(anio) || anio < 1900 || anio > 9999) throw mal("Año inválido");
  if (!filas.length) throw mal("Debe enviar las fechas de cierre");
  filas.forEach((r, i) => {
    const n = i + 1;
    if (!r.inicio || !r.fin) throw mal(`Revisar fila nro ${n}: fechas obligatorias`);
    if (!(r.fin > r.inicio)) throw mal(`Revisar fila nro ${n} inconsistencia en fechas inicio ${r.inicio} fin ${r.fin}`);
    if (!Number.isInteger(r.mes) || r.mes < 1 || r.mes > 12) throw mal(`Revisar fila nro ${n}: mes inválido`);
    if (quincenal && r.periodo !== 1 && r.periodo !== 2) throw mal(`Revisar fila nro ${n}: la quincena debe ser 1 o 2`);
  });
}

/** Fechas de cierre por jornada. Crear reemplaza todas las del año de la jornada, como el PHP. */
export const fechaCierreRepository = {
  async list(f: IFiltroCierre): Promise<IVentanaCierre[]> {
    const xs = modoDemo()
      ? demo.filter(
          (x) =>
            (!f.jornadaId || x.jornadaId === f.jornadaId) &&
            (!f.anio || x.anio === f.anio) &&
            (!f.fecha || (x.inicio <= f.fecha && x.fin >= f.fecha) || (x.inicio <= ultimoDia(f.fecha) && x.fin >= ultimoDia(f.fecha))),
        )
      : await fechaCierrePerseo.list(f);
    return ordenar(xs);
  },
  async jornadas(): Promise<IJornadaCierre[]> {
    const xs = modoDemo() ? jornadasDemo : await fechaCierrePerseo.jornadas();
    return [...xs].sort((a, b) => a.nombre.localeCompare(b.nombre));
  },
  async siguienteInicio(jornadaId: number, anio: number): Promise<string | null> {
    if (!jornadaId) throw new ServerApiError({ message: "Seleccione la jornada.", status: 400 });
    if (!modoDemo()) return fechaCierrePerseo.siguienteInicio(jornadaId, anio);
    const fin = demo.filter((x) => x.jornadaId === jornadaId && x.anio === anio - 1).map((x) => x.fin).sort().at(-1);
    return fin ? diaSiguiente(fin) : null;
  },
  async reemplazar(jornadaId: number, anio: number, filas: INuevaVentana[]): Promise<IVentanaCierre[]> {
    if (!jornadaId) throw new ServerApiError({ message: "La jornada es obligatoria", status: 400 });
    const j = (await this.jornadas()).find((x) => x.id === jornadaId);
    if (!j) throw new ServerApiError({ message: "Jornada no encontrada", status: 404 });
    validar(anio, filas, j.quincenal);
    const limpias = filas.map((f) => ({ ...f, periodo: j.quincenal ? f.periodo : null }));
    if (!modoDemo()) return ordenar(await fechaCierrePerseo.reemplazar(jornadaId, anio, limpias));
    const base = Date.now() % 100_000;
    const nuevas = limpias.map((f, i) => ({ id: base * 100 + i, jornadaId, jornada: j.nombre, anio, mes: f.mes, periodo: f.periodo ?? 0, inicio: f.inicio, fin: f.fin }));
    demo = [...demo.filter((x) => !(x.jornadaId === jornadaId && x.anio === anio)), ...nuevas];
    return ordenar(nuevas);
  },
};
