import "server-only";

import { VINCULACIONES } from "@/server/demo/gestion-humana";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { vinculacionPerseo } from "./perseo";
import type { INuevaVinculacion, IVinculacion } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

let vinculaciones: IVinculacion[] = [...VINCULACIONES];
const invalido = (message: string) => new ServerApiError({ message, status: 400 });

/** Obligatorios del PHP (los mismos que valida perseo_java). */
function validar(v: INuevaVinculacion) {
  const faltan = [
    [v.motivo.trim(), "el motivo"],
    [v.unidadId, "la unidad"],
    [v.areaId, "el área"],
    [v.cargoId, "el cargo"],
    [v.tipoVacante, "el tipo de vacante"],
    [v.nombre1.trim(), "el primer nombre"],
    [v.apellido1.trim(), "el primer apellido"],
    [v.celular.trim(), "el celular"],
    [v.tipoContratoId, "el tipo de contrato"],
    [v.fechaInicio, "la fecha de inicio"],
    [v.duracion.trim(), "la duración del contrato"],
  ].filter(([x]) => !x);
  if (faltan.length) throw invalido(`Falta ${faltan.map(([, t]) => t).join(", ")}.`);
  if (!/^\d{3,15}$/.test(v.cedula.trim())) throw invalido("La cédula debe tener de 3 a 15 dígitos.");
  if (!(v.salario > 0)) throw invalido("El salario debe ser mayor que cero.");
  if (v.tipoVacante !== "CN" && !v.reemplazadoId) throw invalido("Seleccione el empleado reemplazado.");
}

/** Solicitudes de vinculación de personal. PERSEO_DEMO=true: en memoria; si no, perseo.ts. */
export const vinculacionRepository = {
  async list(propias = true): Promise<IVinculacion[]> {
    if (!modoDemo()) return vinculacionPerseo.list(propias);
    return [...vinculaciones].sort((a, b) => (a.estado === b.estado ? b.fecha.localeCompare(a.fecha) : a.estado === "En espera" ? -1 : 1));
  },
  async crear(v: INuevaVinculacion): Promise<IVinculacion> {
    validar(v);
    if (!modoDemo()) return vinculacionPerseo.crear(v);
    const nuevo: IVinculacion = {
      id: Math.max(0, ...vinculaciones.map((x) => x.id)) + 1,
      fecha: hoyColombia(),
      estado: "En espera",
      fechaContratacion: null,
      solicitanteId: null,
      solicitanteCedula: "demo",
      motivo: v.motivo,
      tipoVacante: v.tipoVacante,
      reemplazadoId: v.reemplazadoId,
      reemplazadoCedula: "",
      cedula: v.cedula.trim(),
      candidato: [v.nombre1, v.nombre2, v.apellido1, v.apellido2].map((x) => x.trim()).filter(Boolean).join(" "),
      celular: v.celular,
      unidadId: v.unidadId,
      unidad: "",
      areaId: v.areaId,
      area: "",
      cargoId: v.cargoId,
      cargo: "",
      tipoContratoId: v.tipoContratoId,
      tipoContrato: "",
      actividad: v.actividad,
      salario: Math.round(v.salario),
      fechaInicio: v.fechaInicio,
      duracion: v.duracion,
      programadorId: v.programadorId,
      observacion: v.observacion,
      vobo: v.vobo,
    };
    vinculaciones = [nuevo, ...vinculaciones];
    return nuevo;
  },
};
