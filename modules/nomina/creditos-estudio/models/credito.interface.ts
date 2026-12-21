export type {
  BeneficiarioCredito,
  IAbonoCredito,
  ICreditoActivo,
  ICuotaManual,
  ICuotaPlan,
  IDetalleCreditoEstudio,
  IEstadoCreditoEmpleado,
  INuevoCreditoEstudio,
  IParametrosPlanCredito,
  IPlanCredito,
  IResultadoCredito,
  ITipoCreditoEstudio,
  ModalidadCredito,
  TipoCuotaCredito,
} from "@/server/domains/nomina/types";

export interface IEmpleadoCredito {
  id: number;
  cedula: string;
  nombre: string;
}
