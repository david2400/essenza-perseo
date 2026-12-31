/** @format */

/** Servicio de la organización (ServiciosClinica del PHP, organization_service en Perseo). */
export interface IServicioOrganizacion {
  id: number;
  nombre: string;
  activo: boolean;
}

/** Asignación activa de un empleado a un servicio (EmpleadosServicios). Un empleado tiene un solo servicio. */
export interface IAsignacionServicio {
  id: number;
  empleadoId: number;
  cedula: string;
  servicioId: number;
  servicio: string;
}
