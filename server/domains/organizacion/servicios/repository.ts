import "server-only";

import { ACTIVOS, azar, elegir } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { servicioPerseo } from "./perseo";
import type { IAsignacionServicio, IServicioOrganizacion } from "./types";

const r = azar(3131);
let serviciosDemo: IServicioOrganizacion[] = ["Urgencias", "UCI", "Hospitalización", "Cirugía", "Consulta externa", "Laboratorio", "Imágenes diagnósticas"].map((nombre, i) => ({ id: i + 1, nombre, activo: true }));
let asignacionesDemo: IAsignacionServicio[] = ACTIVOS.filter((e) => e.area === "IPS Comfenalco" || e.unidad === "Salud")
  .slice(0, 40)
  .map((e, i) => {
    const s = elegir(r, serviciosDemo);
    return { id: i + 1, empleadoId: e.id, cedula: e.cedula, servicioId: s.id, servicio: s.nombre };
  });

const nombreValido = (nombre: string) => {
  const t = nombre.trim();
  if (!t) throw new ServerApiError({ message: "Indique el nombre del servicio.", status: 400 });
  return t;
};

/**
 * Servicios de la organización y personal asignado. hvempleado solo los lee; el alta y la edición son nuevas
 * en Perseo. Asignar reemplaza el servicio anterior del empleado.
 */
export const servicioRepository = {
  async servicios(): Promise<IServicioOrganizacion[]> {
    const xs = modoDemo() ? serviciosDemo : await servicioPerseo.servicios();
    return [...xs].sort((a, b) => a.nombre.localeCompare(b.nombre));
  },
  async crear(nombre: string, activo = true): Promise<IServicioOrganizacion> {
    const t = nombreValido(nombre);
    if (!modoDemo()) return servicioPerseo.crear(t, activo);
    if (serviciosDemo.some((s) => s.nombre.toLowerCase() === t.toLowerCase())) throw new ServerApiError({ message: "Ya existe un servicio con ese nombre.", status: 409 });
    const s = { id: Math.max(0, ...serviciosDemo.map((x) => x.id)) + 1, nombre: t, activo };
    serviciosDemo = [...serviciosDemo, s];
    return s;
  },
  async actualizar(id: number, cambios: { nombre?: string; activo?: boolean }): Promise<IServicioOrganizacion> {
    const c = { ...cambios, nombre: cambios.nombre === undefined ? undefined : nombreValido(cambios.nombre) };
    if (!modoDemo()) return servicioPerseo.actualizar(id, c);
    const s = serviciosDemo.find((x) => x.id === id);
    if (!s) throw new ServerApiError({ message: "El servicio no existe.", status: 404 });
    const nuevo = { ...s, nombre: c.nombre ?? s.nombre, activo: c.activo ?? s.activo };
    serviciosDemo = serviciosDemo.map((x) => (x.id === id ? nuevo : x));
    asignacionesDemo = asignacionesDemo.map((a) => (a.servicioId === id ? { ...a, servicio: nuevo.nombre } : a));
    return nuevo;
  },
  async asignaciones(servicioId?: number): Promise<IAsignacionServicio[]> {
    if (!modoDemo()) return servicioPerseo.asignaciones(servicioId);
    return asignacionesDemo.filter((a) => !servicioId || a.servicioId === servicioId);
  },
  async asignar(empleadoId: number, servicioId: number): Promise<IAsignacionServicio[]> {
    if (!empleadoId) throw new ServerApiError({ message: "Seleccione un empleado.", status: 400 });
    if (!servicioId) throw new ServerApiError({ message: "Seleccione el servicio.", status: 400 });
    if (modoDemo()) {
      const e = ACTIVOS.find((x) => x.id === empleadoId);
      // Como el PHP, se puede asignar a un servicio inactivo.
      const s = serviciosDemo.find((x) => x.id === servicioId);
      if (!e) throw new ServerApiError({ message: "El empleado no existe o no está activo.", status: 404 });
      if (!s) throw new ServerApiError({ message: "El servicio no existe.", status: 404 });
      asignacionesDemo = [
        { id: Math.max(0, ...asignacionesDemo.map((a) => a.id)) + 1, empleadoId, cedula: e.cedula, servicioId, servicio: s.nombre },
        ...asignacionesDemo.filter((a) => a.empleadoId !== empleadoId),
      ];
    } else await servicioPerseo.asignar(empleadoId, servicioId);
    return this.asignaciones();
  },
  async quitar(empleadoId: number): Promise<IAsignacionServicio[]> {
    if (modoDemo()) {
      if (!asignacionesDemo.some((a) => a.empleadoId === empleadoId)) throw new ServerApiError({ message: "El empleado no tiene servicio asignado.", status: 404 });
      asignacionesDemo = asignacionesDemo.filter((a) => a.empleadoId !== empleadoId);
    } else await servicioPerseo.quitar(empleadoId);
    return this.asignaciones();
  },
};
