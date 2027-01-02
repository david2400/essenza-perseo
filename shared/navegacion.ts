/** @format */

import type { IconType } from "react-icons";
import { BiHome } from "react-icons/bi";
import {
  HiOutlineUserGroup,
  HiOutlineBuildingOffice2,
  HiOutlineCalendarDays,
  HiOutlineBanknotes,
  HiOutlineGift,
  HiOutlineShieldCheck,
  HiOutlineReceiptPercent,
  HiOutlineDocumentArrowDown,
  HiOutlineCalculator,
  HiOutlineCog6Tooth,
  HiOutlineTableCells,
  HiOutlineBriefcase,
  HiOutlineShoppingBag,
  HiOutlineChartBar,
} from "react-icons/hi2";

/**
 * Menú principal de essenza-perseo: una sola definición para la barra lateral, las migas de pan
 * y la página de inicio. Los `href` NO llevan prefijo de idioma (el `Link` de next-intl lo agrega).
 * Agrupa las vistas del PHP `hvempleado` por proceso de negocio. Más adelante se puede
 * filtrar con el menú que devuelva access_control según los permisos del usuario.
 */
export type NavLeaf = { label: string; href: string };
export type NavItem = {
  label: string;
  icon: IconType;
  /** Frase corta para la tarjeta de la página de inicio. */
  descripcion?: string;
  href?: string;
  options?: NavLeaf[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Inicio", href: "/", icon: BiHome },
  {
    label: "Gestión humana",
    icon: HiOutlineUserGroup,
    descripcion: "Hoja de vida, contratos, vinculación y retiros.",
    options: [
      { label: "Empleados", href: "/empleados" },
      { label: "Contratos", href: "/gestion-humana/contratos" },
      { label: "Vinculación", href: "/gestion-humana/vinculacion" },
      { label: "Aspirantes", href: "/gestion-humana/aspirantes" },
      { label: "Actualización de datos", href: "/gestion-humana/actualizacion-datos" },
      { label: "Retiros", href: "/gestion-humana/retiros" },
      { label: "Inhabilidades", href: "/gestion-humana/inhabilidades" },
      { label: "Periodos de aprendices", href: "/gestion-humana/aprendices" },
    ],
  },
  {
    label: "Organización",
    icon: HiOutlineBuildingOffice2,
    descripcion: "Estructura, tipos de contrato, jornadas y servicios.",
    options: [
      { label: "Estructura organizacional", href: "/organizacion/estructura" },
      { label: "Tipos de contrato", href: "/organizacion/tipos-contrato" },
      { label: "Jornadas", href: "/organizacion/jornadas" },
      { label: "Servicios de la organización", href: "/organizacion/servicios-clinica" },
    ],
  },
  {
    label: "Programación de turnos",
    icon: HiOutlineCalendarDays,
    descripcion: "Horarios, visto bueno y programado vs. ejecutado.",
    options: [
      { label: "Programación de horario", href: "/programacion/horario" },
      { label: "Visto bueno", href: "/programacion/visto-bueno" },
      { label: "Programado vs. ejecutado", href: "/programacion/ejecucion" },
      { label: "Bloqueos y programadores", href: "/programacion/bloqueos" },
    ],
  },
  {
    label: "Movimientos de nómina",
    icon: HiOutlineBanknotes,
    descripcion: "Novedades, prenómina, periodos y liquidaciones.",
    options: [
      { label: "Novedades", href: "/nomina/novedades" },
      { label: "Prenómina", href: "/nomina/prenomina" },
      { label: "Periodos de nómina", href: "/nomina/periodos" },
      { label: "Liquidación", href: "/nomina/liquidacion" },
      { label: "Simulador de liquidación", href: "/nomina/simulador" },
      { label: "Créditos de estudio", href: "/nomina/creditos-estudio" },
      { label: "Préstamos", href: "/nomina/prestamos" },
      { label: "Cartera de incapacidades", href: "/nomina/incapacidades" },
      { label: "Ajuste y retroactivo", href: "/nomina/retroactivo" },
      { label: "Equivalencias de retroactivo", href: "/nomina/equivalencias" },
    ],
  },
  {
    label: "Prestaciones",
    icon: HiOutlineGift,
    descripcion: "Cesantías, primas, quinquenios y vacaciones.",
    options: [
      { label: "Cesantías", href: "/prestaciones/cesantias" },
      { label: "Anticipos de cesantías", href: "/prestaciones/anticipos" },
      { label: "Primas y quinquenios", href: "/prestaciones/primas" },
      { label: "Programación de vacaciones", href: "/prestaciones/vacaciones" },
      { label: "Saldos de prestaciones", href: "/prestaciones/saldos" },
    ],
  },
  {
    label: "Seguridad social",
    icon: HiOutlineShieldCheck,
    descripcion: "Aportes PILA, ajustes y visto bueno.",
    options: [
      { label: "Aportes PILA", href: "/seguridad-social/pila" },
      { label: "Ajustes y visto bueno", href: "/seguridad-social/visto-bueno" },
    ],
  },
  {
    label: "Retención en la fuente",
    icon: HiOutlineReceiptPercent,
    descripcion: "Parámetros y deducciones por funcionario.",
    options: [
      { label: "Parámetros de retención", href: "/retencion/parametros" },
      { label: "Deducciones por funcionario", href: "/retencion/deducciones" },
    ],
  },
  {
    label: "Archivos planos",
    icon: HiOutlineDocumentArrowDown,
    descripcion: "Transferencias, embargos, nómina electrónica y Siesa.",
    options: [
      { label: "Transferencias bancarias", href: "/archivos/transferencias" },
      { label: "Plano de embargos", href: "/archivos/embargos" },
      { label: "Nómina electrónica", href: "/archivos/nomina-electronica" },
      { label: "Archivos contables (Siesa)", href: "/archivos/contables" },
    ],
  },
  {
    label: "Contabilidad",
    icon: HiOutlineCalculator,
    descripcion: "Plan de cuentas, distribución y centros por usuario.",
    options: [
      { label: "Configuración contable", href: "/contabilidad/configuracion" },
      { label: "Centros contables por usuario", href: "/contabilidad/centros-usuario" },
    ],
  },
  {
    label: "Bienestar y servicios",
    icon: HiOutlineBriefcase,
    descripcion: "Viáticos, tesorería, vale menú y puntos de venta.",
    options: [
      { label: "Solicitud de viáticos", href: "/servicios/viaticos" },
      { label: "Autorización de viáticos", href: "/servicios/viaticos/autorizacion" },
      { label: "Pagos por tesorería", href: "/servicios/tesoreria" },
      { label: "Vale menú", href: "/servicios/vale-menu" },
      { label: "Puntos de venta", href: "/servicios/puntos-venta" },
    ],
  },
  {
    label: "Dotación",
    icon: HiOutlineShoppingBag,
    descripcion: "Configuración, inventario, tallas y entregas.",
    options: [
      { label: "Configurar dotación", href: "/dotacion/configurar" },
      { label: "Ingreso de inventario", href: "/dotacion/inventario" },
      { label: "Asignar y entregar", href: "/dotacion/entrega" },
      { label: "Cargue de tallas", href: "/dotacion/tallas" },
    ],
  },
  {
    label: "Informes",
    icon: HiOutlineChartBar,
    descripcion: "Novedades, nómina, funcionarios, incapacidades y retención.",
    options: [
      { label: "Novedades", href: "/informes/novedades" },
      { label: "Nómina", href: "/informes/nomina" },
      { label: "Funcionarios (005A)", href: "/informes/funcionarios" },
      { label: "Suplementarios", href: "/informes/suplementarios" },
      { label: "Programación vs. ejecución de horas", href: "/informes/horas-ejecucion" },
      { label: "Incapacidades", href: "/informes/incapacidades" },
      { label: "Vacaciones por funcionario", href: "/informes/vacaciones" },
      { label: "Certificado de ingresos y retenciones", href: "/informes/retencion" },
    ],
  },
  {
    label: "Configuración",
    icon: HiOutlineCog6Tooth,
    descripcion: "Conceptos, parámetros de nómina y fechas de cierre.",
    options: [
      { label: "Configuración inicial", href: "/configuracion/inicial" },
      { label: "Conceptos de nómina", href: "/configuracion/conceptos" },
      { label: "Parámetros de nómina", href: "/configuracion/parametros" },
      { label: "Valores de ley", href: "/configuracion/valores-ley" },
      { label: "Reglas de la empresa", href: "/configuracion/reglas" },
      { label: "Unidades y contratos", href: "/configuracion/listas" },
      { label: "Archivos y contabilidad", href: "/configuracion/salidas" },
      { label: "Procesos e integraciones", href: "/configuracion/integraciones" },
      { label: "Fechas de cierre", href: "/configuracion/fechas-cierre" },
    ],
  },
  {
    label: "Tablas",
    icon: HiOutlineTableCells,
    descripcion: "Catálogos de apoyo del sistema.",
    options: [
      { label: "Administradoras", href: "/tablas/administradoras" },
      { label: "Tablas básicas", href: "/tablas/basicas" },
      { label: "Frecuencias, periodos y motivos de retiro", href: "/tablas/frecuencias" },
      { label: "Ciudades y centros de trabajo", href: "/tablas/ciudades" },
      { label: "Centros de operación y costo", href: "/tablas/centros" },
    ],
  },
];
