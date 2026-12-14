/** @format */

export interface ITransferenciaBanco {
  banco: string;
  cantidad: number;
  valor: number;
  estado: "Borrador" | "Generado" | "Enviado" | "Aplicado";
  archivo: string | null;
}
export interface IDiscrepancia {
  cedula: string;
  nombre: string;
  campo: string;
  volante: string;
  transferencia: string;
}
export interface IMonitorTransferencias {
  periodo: string;
  coincidencia: number;
  bancos: ITransferenciaBanco[];
  discrepancias: IDiscrepancia[];
}

export interface IEmbargoPlano {
  id: number;
  juzgado: string;
  proceso: string;
  demandante: string;
  cedula: string;
  nombre: string;
  cuentaJudicial: string;
  valor: number;
  periodo: string;
}

export interface IDocumentoNel {
  empleadoId: number;
  cedula: string;
  nombre: string;
  devengadosNel: number;
  devengadosNomina: number;
  deducidosNel: number;
  deducidosNomina: number;
  cune: string | null;
  estado: "Aceptado" | "Rechazado" | "Con inconsistencias" | "Pendiente";
  mensaje: string;
}

export interface IAccionContable {
  id: string;
  titulo: string;
  descripcion: string;
  ultimaEjecucion: string | null;
  estado: "Sin ejecutar" | "Ejecutado" | "Con errores";
}
export interface ILogContable {
  id: number;
  fecha: string;
  accion: string;
  mensaje: string;
  estado: "OK" | "Error" | "Info";
}
