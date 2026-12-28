export type { IFechaCierre } from "../types";

/** Ventana de cierre (FechasCierres del PHP, schedule_closing_window en Perseo) por jornada y periodo. */
export interface IVentanaCierre {
  id: number;
  jornadaId: number | null;
  jornada: string;
  anio: number;
  mes: number;
  periodo: number;
  inicio: string;
  fin: string;
}
export interface IFiltroCierre {
  jornadaId: number | null;
  anio: number | null;
  /** getFechaCierre del PHP: la fecha o el último día de su mes cae en la ventana. */
  fecha: string | null;
}

/** Jornada con su ciclo de cierre: quincenal (BIWEEKLY) exige quincena 1 o 2 en cada fila. */
export interface IJornadaCierre {
  id: number;
  nombre: string;
  quincenal: boolean;
}
/** Fila del formulario de FechasCierres_controller::crear. */
export interface INuevaVentana {
  mes: number;
  periodo: number | null;
  inicio: string;
  fin: string;
}
