"use client";

import * as React from "react";
import { HiOutlineArrowUpTray, HiOutlineDocumentArrowDown, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Confirmar, Entrada, Formulario, Pagina, PanelLateral, Persona, Pill, Selector, Tabla, Tarjeta, fecha, notificar, type Columna } from "@/components/perseo";
import {
  cargarInhabilidadServerAction,
  eliminarInhabilidadServerAction,
  listarInhabilidadesServerAction,
  urlInhabilidadServerAction,
} from "@/app/[locale]/(protected)/gestion-humana/inhabilidades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IInhabilidad } from "../models/inhabilidad.interface";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const OPC_MESES = MESES.map((m, i) => ({ valor: String(i + 1), texto: m }));

/**
 * Consulta mensual de inhabilidades y delitos sexuales (Inhabilidades / ReporteInhabilidades del PHP):
 * por empleado y mes se adjunta el certificado. "Ingreso" (mes 0) es la consulta al vincularse.
 */
export function InhabilidadesManager({ demo = true, initialData, anio: anioInicial, mes: mesInicial }: { demo?: boolean; initialData: IInhabilidad[]; anio: number; mes: number }) {
  const [filas, setFilas] = React.useState(initialData);
  const [anio, setAnio] = React.useState(anioInicial);
  const [mes, setMes] = React.useState(mesInicial);
  const [abierto, setAbierto] = React.useState(false);
  const [guardando, setGuardando] = React.useState(false);
  const [eliminar, setEliminar] = React.useState<IInhabilidad | null>(null);
  const [ingreso, setIngreso] = React.useState(false);

  const consultar = async (a: number, m: number) => {
    setAnio(a);
    setMes(m);
    const r = await ejecutarAccion(() => listarInhabilidadesServerAction({ anio: a, mes: m }));
    if (r) setFilas(r);
  };

  const cargar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    if (ingreso) datos.set("mes", "0");
    setGuardando(true);
    const r = await ejecutarAccion(() => cargarInhabilidadServerAction(datos), "Certificado cargado.");
    setGuardando(false);
    if (r) {
      if (r.anio === anio && (!mes || r.mes === mes)) setFilas((fs) => [r, ...fs]);
      setAbierto(false);
    }
  };

  const descargar = async (r: IInhabilidad) => {
    const url = await ejecutarAccion(() => urlInhabilidadServerAction(r));
    if (url) window.open(url, "_blank", "noopener");
    else if (url === null && demo) notificar("Los datos de ejemplo no tienen archivo adjunto.");
  };

  const confirmarEliminar = async () => {
    if (!eliminar) return;
    const ok = await ejecutarAccion(() => eliminarInhabilidadServerAction(eliminar), "Certificado eliminado.");
    if (ok) setFilas((fs) => fs.filter((x) => x.id !== eliminar.id));
    setEliminar(null);
  };

  const columnas: Columna<IInhabilidad>[] = [
    { id: "n", titulo: "Empleado", valor: (r) => `${r.nombre} ${r.cedula}`, celda: (r) => <Persona nombre={r.nombre} detalle={`Doc. ${r.cedula}`} />, fija: true },
    { id: "p", titulo: "Periodo", valor: (r) => r.anio * 100 + r.mes, celda: (r) => (r.mes ? `${MESES[r.mes - 1]} ${r.anio}` : `Ingreso ${r.anio}`) },
    {
      id: "t",
      titulo: "Tipo",
      valor: (r) => (r.fechaIngreso ? "Ingreso" : "Mensual"),
      celda: (r) => (r.fechaIngreso ? <Pill tono='info'>Ingreso · {fecha(r.fechaIngreso)}</Pill> : <Pill tono='neutro'>Mensual</Pill>),
    },
    { id: "a", titulo: "Certificado", valor: (r) => r.archivo },
    {
      id: "x",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (r) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlineDocumentArrowDown} etiqueta='Descargar certificado' onClick={() => descargar(r)} />
          <BotonIcono icono={HiOutlineTrash} etiqueta='Eliminar certificado' tono='peligro' onClick={() => setEliminar(r)} />
        </div>
      ),
    },
  ];

  return (
    <Pagina
      eyebrow='Gestión humana'
      titulo='Consultas de inhabilidades y delitos sexuales'
      descripcion='Certificado mensual de la consulta de antecedentes de cada empleado, y la consulta de ingreso.'
      demo={demo}
      acciones={
        <Boton variante='primario' icono={HiOutlineArrowUpTray} onClick={() => setAbierto(true)}>
          Cargar certificado
        </Boton>
      }>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(r) => r.id}
          buscar='Buscar por cédula o nombre'
          exportar='inhabilidades'
          barra={
            <>
              <Entrada type='number' aria-label='Año' className='w-28' value={anio} min={2000} max={2999} onChange={(e) => consultar(Number(e.target.value), mes)} />
              <Selector aria-label='Mes' className='w-40' value={String(mes || "")} onChange={(e) => consultar(anio, Number(e.target.value))} opciones={OPC_MESES} vacio='Todos los meses' />
            </>
          }
        />
      </Tarjeta>
      <PanelLateral abierto={abierto} alCambiar={setAbierto} titulo='Cargar certificado' descripcion='PDF de la consulta de inhabilidades del empleado.'>
        <form id='form-inhabilidad' onSubmit={cargar}>
          <Formulario columnas={1}>
            <Campo etiqueta='Identificación del empleado' requerido>
              <Entrada name='cedula' inputMode='numeric' required />
            </Campo>
            <Campo etiqueta='Consulta de ingreso' ayuda='Marque si es la consulta hecha al vincular al empleado.'>
              <Selector value={ingreso ? "Sí" : "No"} onChange={(e) => setIngreso(e.target.value === "Sí")} opciones={["No", "Sí"]} />
            </Campo>
            {ingreso ? (
              <Campo etiqueta='Fecha de ingreso' requerido>
                <Entrada name='fechaIngreso' type='date' required />
              </Campo>
            ) : (
              <Campo etiqueta='Mes' requerido>
                <Selector name='mes' opciones={OPC_MESES} defaultValue={String(mes || new Date().getMonth() + 1)} required />
              </Campo>
            )}
            <Campo etiqueta='Año' requerido>
              <Entrada name='anio' type='number' defaultValue={anio} min={2000} max={2999} required />
            </Campo>
            <Campo etiqueta='Certificado' requerido>
              <Entrada name='archivo' type='file' accept='application/pdf,image/*' required />
            </Campo>
          </Formulario>
          <div className='mt-5 flex justify-end gap-2'>
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton type='submit' variante='primario' disabled={guardando}>
              Cargar
            </Boton>
          </div>
        </form>
      </PanelLateral>
      <Confirmar
        abierto={eliminar !== null}
        alCambiar={(v) => !v && setEliminar(null)}
        titulo='Eliminar certificado'
        mensaje={eliminar ? `Se eliminará el certificado de ${eliminar.nombre} (${eliminar.mes ? MESES[eliminar.mes - 1] : "ingreso"} ${eliminar.anio}).` : ""}
        textoAccion='Eliminar'
        variante='peligro'
        alConfirmar={confirmarEliminar}
      />
    </Pagina>
  );
}
