/** @format */

/** Dotación: inventario (kardex), asignación y entrega, contabilización y tallas de empleados. */

export const PRENDAS = [
  { clave: "camisa", texto: "Camisa / blusa" },
  { clave: "pantalon", texto: "Pantalón" },
  { clave: "calzado", texto: "Calzado" },
  { clave: "bata", texto: "Bata / uniforme antifluido" },
  { clave: "chaqueta", texto: "Chaqueta" },
] as const;
export type ClavePrenda = (typeof PRENDAS)[number]["clave"];
export type Tallas = Record<ClavePrenda, string>;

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

/** Dotación asignada a un empleado y su entrega (`EntregaDotacion`). */
export interface IEntregaDotacion {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  area: string;
  dotacion: string;
  cantidad: number;
  entregado: number;
  fechaEntrega: string | null;
  estado: "Pendiente" | "Parcial" | "Entregada";
}

/** Línea contable de la dotación entregada en el mes (`ContabilizacionDotacion`). */
export interface IAsientoDotacion {
  id: number;
  cedula: string;
  nombre: string;
  centro: string;
  subcentro: string;
  cuenta: string;
  descripcion: string;
  valor: number;
  fuente: string;
}
export interface IContabilizacionDotacion {
  anio: number;
  mes: number;
  estado: "Sin contabilizar" | "Contabilizado" | "Enviado a Siesa";
  lineas: IAsientoDotacion[];
}

/** Tallas y dotación de un empleado (`TallasEmpleado`). */
export interface ITallasEmpleado {
  empleadoId: number;
  cedula: string;
  nombre: string;
  area: string;
  unidad: string;
  tipoContrato: string;
  recibeDotacion: boolean;
  dotacion: string;
  tallas: Tallas;
}
export type ITallasEmpleadoForm = Pick<ITallasEmpleado, "empleadoId" | "recibeDotacion" | "dotacion" | "tallas">;

/** Fila del archivo de cargue de tallas (`CargueTallasEmpleados`). */
export interface IFilaCargueTallas {
  fila: number;
  cedula: string;
  nombre: string | null;
  tallas: Tallas;
  error: string | null;
}
