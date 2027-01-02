/** Datos de la empresa en los archivos del banco, PILA, nómina electrónica y contabilidad. */
export interface IPerfilEmpresa {
  nit: string;
  digito: string;
  razonSocial: string;
  primerNombre: string;
  segundoNombre: string;
  banco: string;
  departamento: string;
  municipio: string;
  arl: string;
  prefijoNomina: string;
  centroContable: string;
  documentoContable: string;
}

/** Datos de una unidad de pago en esos archivos. */
export interface IPerfilUnidad {
  /** "U" única o "S" por sucursal. */
  presentacion: string;
  codigoSucursal: string;
  nombreSucursal: string;
  cuentaPagadora: string;
  tipoCuenta: string;
  cuentaContable: string;
  centro: string;
  subcentro: string;
  tercero: string;
  cuentaAnticipos: string;
  /** Id de la unidad de donde salen las cuentas; vacío si usa las suyas. */
  cuentasDe: string;
  aprendices: boolean;
  reparteCentros: boolean;
}

export interface IUnidadSalida {
  id: number;
  nombre: string;
  activa: boolean;
  /** null si la unidad no tiene datos definidos. */
  perfil: IPerfilUnidad | null;
}

export interface IPerfilSalidas {
  /** null si la empresa no ha definido sus datos. */
  empresa: IPerfilEmpresa | null;
  unidades: IUnidadSalida[];
}
