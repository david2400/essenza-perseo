import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { listaEmpresaPerseo } from "./perseo";
import type { IListasEmpresa } from "./types";

let demo: IListasEmpresa = {
  listas: [
    { clave: "CLINIC_BUSINESS_UNIT", catalogo: "UNIT", seccion: null, nombre: "Unidades de la clínica", descripcion: "Separan la clínica del resto de la empresa.", maximo: 0, revisada: true, ids: [1] },
    { clave: "TRAVEL_DIRECTOR_JOB_POSITION", catalogo: "JOB_POSITION", seccion: null, nombre: "Cargos de dirección para viáticos", descripcion: "Tienen el nivel más alto al calcular los viáticos.", maximo: 0, revisada: false, ids: [] },
    { clave: "REFEREE_CONTRACT_TYPE", catalogo: "CONTRACT_TYPE", seccion: null, nombre: "Árbitros", descripcion: "Su base y sus días de aporte dependen de lo que ganan en el mes.", maximo: 0, revisada: true, ids: [] },
    { clave: "SUNDAY_LIMIT_WORK_SCHEDULE", catalogo: "WORK_SCHEDULE", seccion: null, nombre: "Jornadas con tope de horas en domingo", descripcion: "El domingo solo cuentan las horas que la jornada tiene para ese día.", maximo: 0, revisada: true, ids: [] },
    { clave: "BANK_FULL_PAY_CONCEPT", catalogo: "CONCEPT", seccion: "Archivo del banco", nombre: "Pago completo en el anticipo", descripcion: "En el anticipo de la primera quincena se pagan completos.", maximo: 0, revisada: true, ids: [2] },
    { clave: "ELECTRONIC_BONUS_CONCEPT", catalogo: "CONCEPT", seccion: "Nómina electrónica", nombre: "Bonificaciones", descripcion: "Salen en Bonificaciones, separadas en salariales y no salariales.", maximo: 0, revisada: false, ids: [] },
    { clave: "PILA_CCF_EXCLUDED_EMPLOYEE", catalogo: "EMPLOYEE", seccion: "PILA", nombre: "Empleados sin recalcular la base de la caja", descripcion: "Su base de caja no se cambia por la de salud.", maximo: 0, revisada: true, ids: [] },
    { clave: "ACCOUNTING_SEVERANCE_PROVISION_CONCEPT", catalogo: "CONCEPT", seccion: "Contabilidad", nombre: "Provisión de cesantías", descripcion: "Concepto con el que se causa cada mes.", maximo: 1, revisada: true, ids: [1] },
    { clave: "MEAL_VOUCHER_CONCEPT", catalogo: "CONCEPT", seccion: "Procesos", nombre: "Vales de menú", descripcion: "Con él se descuentan los vales consumidos.", maximo: 1, revisada: false, ids: [] },
  ],
  opciones: {
    UNIT: [{ id: 1, nombre: "Clínica", activa: true }, { id: 2, nombre: "Administración", activa: true }],
    JOB_POSITION: [{ id: 1, nombre: "Director", activa: true }],
    CONTRACT_TYPE: [{ id: 1, nombre: "Término indefinido", activa: true }],
    WORK_SCHEDULE: [{ id: 1, nombre: "Turnos de la clínica", activa: true }],
    CONCEPT: [{ id: 1, nombre: "Provisión de cesantías", activa: true }, { id: 2, nombre: "Bonificación", activa: true }],
    CONCEPT_GROUP: [{ id: 1, nombre: "Salud", activa: true }],
    BANK: [{ id: 1, nombre: "Banco demo", activa: true }],
    EMPLOYEE: [],
  },
};

/** Listas propias de la empresa: unidades, cargos, contratos, jornadas y las de cada archivo de salida. */
export const listaEmpresaRepository = {
  async consultar(): Promise<IListasEmpresa> {
    return modoDemo() ? demo : listaEmpresaPerseo.consultar();
  },
  async guardar(clave: string, ids: number[]): Promise<IListasEmpresa> {
    if (!modoDemo()) return listaEmpresaPerseo.guardar(clave, ids);
    demo = { ...demo, listas: demo.listas.map((l) => (l.clave === clave ? { ...l, ids, revisada: true } : l)) };
    return demo;
  },
};
