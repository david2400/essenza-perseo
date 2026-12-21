/** @format */

/** Dotación: inventario (kardex), asignación y entrega, contabilización y tallas de empleados. */

/** Saldo de un artículo por talla (`kardexDotacion`). */
export interface ISaldoArticulo {
  id: string;
  articulo: string;
  tipo: string;
  talla: string;
  entradas: number;
  salidas: number;
  saldo: number;
  valorUnitario: number;
}
export interface IMovimientoKardex {
  id: number;
  fecha: string;
  articulo: string;
  talla: string;
  tipo: "Entrada" | "Salida";
  cantidad: number;
  valorUnitario: number;
  documento: string;
  tercero: string;
}
export interface ILineaIngreso {
  articulo: string;
  talla: string;
  cantidad: number;
  valor: number;
  iva: number;
}
/** Ingreso de inventario por compra a un proveedor (`IngresoInventarioDotacion`). */
export interface IIngresoInventarioForm {
  proveedor: string;
  factura: string;
  fecha: string;
  lineas: ILineaIngreso[];
}

/** Tipo de artículo con su clase de talla (NO-APLICA: no lleva talla). */
export interface ITipoArticuloDotacion {
  id: number;
  nombre: string;
  claseTalla: string;
}

/** Empleado con contrato vigente candidato a dotación (TallasEmpleado: listarColaboradores). */
export interface IEmpleadoDotacion {
  empleadoId: number;
  cedula: string;
  nombre: string;
  unidad: string;
  area: string;
  baseSalarial: string;
  recibeDotacion: boolean;
}

export interface ITallaEmpleado {
  tipoArticuloId: number;
  tipoArticulo: string;
  talla: string;
  claseTalla: string;
}

export interface ITallasEmpleado {
  empleadoId: number;
  recibeDotacion: boolean;
  tallas: ITallaEmpleado[];
}

/** Fila del archivo de cargue (CargueTallasEmpleados): cédula + una talla por tipo de artículo. */
export interface IFilaCargueTallas {
  fila: number;
  cedula: string;
  empleadoId: number | null;
  tallas: { tipoArticuloId: number; talla: string }[];
  error: string | null;
}

export interface IPaqueteDotacion {
  id: number;
  tipoId: number;
  tipo: string;
  nombre: string;
}

/** Artículo del paquete pendiente por entregar al empleado (EntregaDotacion). */
export interface IPendienteDotacion {
  articuloId: number;
  articulo: string;
  tipoArticulo: string;
  porEntregar: number;
  completo: boolean;
}

export interface ILineaEntregaDotacion {
  articuloId: number;
  cantidad: number;
  referenciaVale: string;
}

export interface IResultadoEntregaDotacion {
  entregaId: number;
  unidades: number;
  completa: boolean;
}

export interface IEntregaDotacion {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  paquete: string;
  cantidad: number;
  completa: boolean;
  fecha: string;
}

export interface IItemEntregaDotacion {
  id: number;
  articulo: string;
  talla: string;
  cantidad: number;
  referenciaVale: string;
  proveedor: string;
  valor: number;
  iva: number;
  fecha: string;
}

/** Línea contable de la dotación entregada (ContabilizacionDotacion). */
export interface IAsientoDotacion {
  id: number;
  anio: number;
  mes: number;
  descripcion: string;
  cuenta: string;
  centro: string;
  subcentro: string;
  tercero: string;
  valor: number;
  naturaleza: string;
}

export interface IResultadoContabilizacionDotacion {
  encabezadoId: number | null;
  anio: number;
  mes: number;
  lineasDebito: number;
  lineasCredito: number;
  debito: number;
  credito: number;
  omitidas: number;
}
