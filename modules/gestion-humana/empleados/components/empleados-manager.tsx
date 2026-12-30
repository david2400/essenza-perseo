"use client";

import * as React from "react";
import { HiOutlineDocumentText, HiOutlineEye, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineUserGroup, HiOutlineUserPlus, HiOutlineUserMinus, HiOutlineClock } from "react-icons/hi2";
import { Link, useRouter } from "@/shared/i18n/routing";
import { Pagina, Tabla, Persona, Estado, Selector, Kpi, GrillaKpi, BotonIcono, clasesBoton, cambiarParametros, fecha, type Columna } from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import type { IEmpleado } from "../models/empleado.interface";

const FILTROS_INICIALES = { estado: "Activo", unidad: "", area: "", centro: "", tipo: "" };
type Filtros = typeof FILTROS_INICIALES;
/** En la dirección, "todos los estados" (valor vacío) se escribe así, para no confundirlo con el filtro inicial. */
const TODOS = "todos";

/** Primer día del mes subsiguiente: "por vencer" son los contratos que terminan este mes o el próximo (`hoy`: yyyy-mm-dd). */
const limitePorVencer = (hoy: string) => {
  const [anio = 0, mes = 1] = hoy.split("-").map(Number);
  return new Date(Date.UTC(anio, mes + 1, 1)).toISOString().slice(0, 10);
};

/** Listado de empleados con filtros (Empleados_controller::listar del PHP). */
export function EmpleadosManager({ demo = true, initialData, catalogos, filtros, hoy }: { demo?: boolean; initialData: IEmpleado[]; catalogos: ICatalogos; filtros?: Partial<Filtros>; hoy: string }) {
  const EMPLEADOS = initialData;
  const router = useRouter();
  const [f, setF] = React.useState<Filtros>({ ...FILTROS_INICIALES, ...filtros, ...(filtros?.estado === TODOS ? { estado: "" } : {}) });
  const filas = React.useMemo(
    () =>
      EMPLEADOS.filter(
        (e) =>
          (!f.estado || e.estado === f.estado) &&
          (!f.unidad || e.unidad === f.unidad) &&
          (!f.area || e.area === f.area) &&
          (!f.centro || e.centro.startsWith(f.centro)) &&
          (!f.tipo || e.tipoEmpleado === f.tipo),
      ),
    [f, EMPLEADOS],
  );

  const activos = EMPLEADOS.filter((e) => e.estado === "Activo").length;
  const limite = limitePorVencer(hoy);
  const porVencer = EMPLEADOS.filter((e) => e.estado === "Activo" && e.fechaFinContrato && e.fechaFinContrato < limite).length;

  const columnas: Columna<IEmpleado>[] = [
    {
      id: "nombre",
      titulo: "Empleado",
      valor: (e) => `${e.nombre} ${e.cedula}`,
      celda: (e) => <Persona nombre={e.nombre} detalle={e.correo} />,
      fija: true,
    },
    { id: "cedula", titulo: "Identificación", valor: (e) => e.cedula, celda: (e) => <span className='tabular-nums'>{`${e.tipoDocumento} ${Number(e.cedula).toLocaleString("es-CO")}`}</span> },
    { id: "codigo", titulo: "Código", valor: (e) => e.id, celda: (e) => <span className='font-mono text-xs text-muted-foreground'>{e.id}</span> },
    { id: "cargo", titulo: "Cargo", valor: (e) => e.cargo },
    { id: "unidad", titulo: "Unidad", valor: (e) => e.unidad },
    { id: "centro", titulo: "Centro", valor: (e) => e.centro, celda: (e) => <span className='text-muted-foreground'>{e.centro}</span> },
    { id: "tipo", titulo: "Tipo", valor: (e) => e.tipoEmpleado },
    { id: "ingreso", titulo: "Ingreso", valor: (e) => e.fechaIngreso, celda: (e) => fecha(e.fechaIngreso) },
    { id: "estado", titulo: "Estado", valor: (e) => e.estado, celda: (e) => <Estado valor={e.estado} /> },
    {
      id: "acciones",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (e) => (
        <span className='inline-flex gap-0.5' onClick={(ev) => ev.stopPropagation()}>
          <BotonIcono icono={HiOutlineEye} etiqueta='Ver hoja de vida' onClick={() => router.push(`/empleados/${e.id}`)} />
          <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={() => router.push(`/empleados/${e.id}/editar`)} />
          <BotonIcono icono={HiOutlineDocumentText} etiqueta='Contratos' onClick={() => router.push(`/empleados/${e.id}?tab=contratos`)} />
        </span>
      ),
    },
  ];

  const set = (k: keyof typeof f) => (ev: React.ChangeEvent<HTMLSelectElement>) => {
    const v = ev.target.value;
    setF((x) => ({ ...x, [k]: v }));
    cambiarParametros({ [k]: v === FILTROS_INICIALES[k] ? null : v || TODOS });
  };

  return (
    <Pagina
      eyebrow='Gestión humana'
      titulo='Empleados'
      descripcion='Hoja de vida de los funcionarios: datos personales, vinculación, contratos y afiliaciones.'
      demo={demo}
      acciones={
        <Link href='/empleados/nuevo' className={clasesBoton("primario")}>
          <HiOutlinePlus className='h-4 w-4' aria-hidden='true' />
          Nuevo empleado
        </Link>
      }>
      <GrillaKpi>
        <Kpi etiqueta='Empleados activos' valor={activos.toLocaleString("es-CO")} icono={HiOutlineUserGroup} />
        <Kpi etiqueta='Ingresos del mes' valor={EMPLEADOS.filter((e) => e.fechaIngreso.startsWith(hoy.slice(0, 7))).length} icono={HiOutlineUserPlus} tono='exito' />
        <Kpi etiqueta='Retirados' valor={EMPLEADOS.filter((e) => e.estado === "Retirado").length} icono={HiOutlineUserMinus} tono='peligro' />
        <Kpi etiqueta='Contratos por vencer' valor={porVencer} detalle={`Antes del ${fecha(limite)}`} icono={HiOutlineClock} tono='advertencia' />
      </GrillaKpi>

      <div className='rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-xs)] sm:p-5'>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(e) => e.id}
          buscar='Buscar por cédula, nombre o código'
          exportar='empleados'
          porPagina={12}
          alSeleccionar={(e) => router.push(`/empleados/${e.id}`)}
          barra={
            <>
              <Selector aria-label='Estado' className='w-36' value={f.estado} onChange={set("estado")} opciones={["Activo", "Retirado", "Inactivo"]} vacio='Todos los estados' />
              <Selector aria-label='Unidad' className='w-44' value={f.unidad} onChange={set("unidad")} opciones={catalogos.unidades} vacio='Todas las unidades' />
              <Selector aria-label='Área' className='w-44' value={f.area} onChange={set("area")} opciones={catalogos.areas} vacio='Todas las áreas' />
              <Selector
                aria-label='Centro de costo'
                className='w-48'
                value={f.centro}
                onChange={set("centro")}
                opciones={catalogos.centros.map((c) => ({ valor: c.codigo, texto: `${c.codigo} · ${c.nombre}` }))}
                vacio='Todos los centros'
              />
              <Selector aria-label='Tipo de empleado' className='w-36' value={f.tipo} onChange={set("tipo")} opciones={["Planta", "Externo", "Aprendiz"]} vacio='Todos los tipos' />
            </>
          }
        />
      </div>
    </Pagina>
  );
}
