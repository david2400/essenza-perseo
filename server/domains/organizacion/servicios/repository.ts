import "server-only";

import { ACTIVOS, azar, elegir, entre } from "@/server/demo/base";
import { ServerApiError } from "@/server/lib/types";
import type { IAsignacionServicio } from "./types";

const SERVICIOS = ["Urgencias", "UCI", "Hospitalización", "Cirugía", "Consulta externa", "Laboratorio", "Imágenes diagnósticas"];
const r = azar(3131);
let asignaciones: IAsignacionServicio[] = ACTIVOS.filter((e) => e.area === "IPS Comfenalco" || e.unidad === "Salud")
  .slice(0, 40)
  .map((e, i) => ({
    id: i + 1,
    servicio: elegir(r, SERVICIOS),
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    cargo: e.cargo,
    estado: i % 11 === 10 ? "I" : "A",
    fechaAdicion: `2026-${String(entre(r, 1, 11)).padStart(2, "0")}-${String(entre(r, 1, 28)).padStart(2, "0")}`,
    usuario: elegir(r, ["dlopez", "mgiraldo", "atoro"]),
  }));

export const servicioRepository = {
  async list(): Promise<IAsignacionServicio[]> {
    return asignaciones;
  },
  async asignar(servicio: string, empleadoId: number): Promise<IAsignacionServicio> {
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no existe o no está activo.", status: 404 });
    if (asignaciones.some((a) => a.servicio === servicio && a.empleadoId === empleadoId && a.estado === "A"))
      throw new ServerApiError({ message: `${e.nombre} ya está asignado a ${servicio}.`, status: 409 });
    const nueva: IAsignacionServicio = {
      id: Math.max(0, ...asignaciones.map((a) => a.id)) + 1,
      servicio,
      empleadoId,
      cedula: e.cedula,
      nombre: e.nombre,
      cargo: e.cargo,
      estado: "A",
      fechaAdicion: new Date().toISOString().slice(0, 10),
      usuario: "Usuario actual",
    };
    asignaciones = [nueva, ...asignaciones];
    return nueva;
  },
  async cambiarEstado(id: number, estado: "A" | "I"): Promise<IAsignacionServicio> {
    const a = asignaciones.find((x) => x.id === id);
    if (!a) throw new ServerApiError({ message: "La asignación no existe.", status: 404 });
    const nueva = { ...a, estado };
    asignaciones = asignaciones.map((x) => (x.id === id ? nueva : x));
    return nueva;
  },
};
