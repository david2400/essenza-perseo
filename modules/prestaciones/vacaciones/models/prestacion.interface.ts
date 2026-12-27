export type {
  ICandidatoReintegro,
  IFilaProgramacionJefe,
  IFilaReporteAsentadas,
  IFilaReporteVacaciones,
  IPendienteVacaciones,
  IProgramacionJefe,
  IVacacionSinDisfrutar,
  OperadorPeriodos,
} from "@/server/domains/prestaciones/types";

export interface IEmpleadoVacaciones {
  id: number;
  cedula: string;
  nombre: string;
}
