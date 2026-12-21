export type {
  BaseSalarioRetro,
  CondicionRetro,
  IConceptoEmpleadoRetro,
  IConceptoRetro,
  IEmpleadoRetro,
  IEquivalenciaRetro,
  IResultadoRetro,
  IResumenConceptoRetro,
  ISimulacionRetro,
  ISolicitudRetro,
  TipoAumentoRetro,
} from "@/server/domains/nomina/types";

export interface IEmpleadoFiltroRetro {
  id: number;
  cedula: string;
  nombre: string;
  unidad: string;
}
