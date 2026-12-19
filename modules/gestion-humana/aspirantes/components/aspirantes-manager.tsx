"use client";

import * as React from "react";
import { HiOutlineCheckBadge, HiOutlineEye, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash, HiOutlineUserPlus, HiOutlineArrowPath, HiOutlineSparkles, HiOutlineUserGroup } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { Link, useRouter } from "@/shared/i18n/routing";
import {
  AreaTexto,
  Boton,
  BotonIcono,
  Campo,
  Casilla,
  Confirmar,
  Entrada,
  Formulario,
  GrillaKpi,
  Kpi,
  Pagina,
  Persona,
  Pill,
  Selector,
  Tabla,
  Tarjeta,
  clasesBoton,
  fecha,
  notificar,
  type Columna,
  type Tono,
} from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos";
import { cambiarEstadoAspiranteServerAction, eliminarAspiranteServerAction } from "@/app/[locale]/(protected)/gestion-humana/aspirantes/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { EstadoAspirante, IAspirante } from "../models/aspirante.interface";

const TONO: Record<EstadoAspirante, Tono> = { Nuevo: "info", "En proceso": "advertencia", Aprobado: "primario", Contratado: "exito", Rechazado: "peligro" };

export function AspirantesManager({ demo = true, initialData, catalogos }: { demo?: boolean; initialData: IAspirante[]; catalogos: ICatalogos }) {
  const router = useRouter();
  const [filas, setFilas] = React.useState(initialData);
  const [estado, setEstado] = React.useState("");
  const [vacante, setVacante] = React.useState("");
  const [eliminar, setEliminar] = React.useState<IAspirante | null>(null);
  const cuenta = (e: EstadoAspirante) => filas.filter((a) => a.estado === e).length;

  const aprobar = async (a: IAspirante) => {
    const r = await ejecutarAccion(() => cambiarEstadoAspiranteServerAction(a.id, "Aprobado"), `Aspirante ${a.nombre} aprobado. Ya puede precargarse al crear el empleado.`);
    if (r) setFilas((fs) => fs.map((x) => (x.id === a.id ? r : x)));
  };

  const columnas: Columna<IAspirante>[] = [
    { id: "n", titulo: "Aspirante", valor: (a) => `${a.nombre} ${a.cedula}`, celda: (a) => <Persona nombre={a.nombre} detalle={a.correo} />, fija: true },
    { id: "c", titulo: "Identificación", valor: (a) => a.cedula },
    { id: "cel", titulo: "Celular", valor: (a) => a.celular },
    { id: "v", titulo: "Vacante", valor: (a) => a.vacante },
    { id: "fn", titulo: "Nacimiento", valor: (a) => a.fechaNacimiento, celda: (a) => fecha(a.fechaNacimiento) },
    { id: "p", titulo: "Psicólogo", valor: (a) => a.psicologo },
    { id: "e", titulo: "Estado", valor: (a) => a.estado, celda: (a) => <Pill tono={TONO[a.estado]}>{a.estado}</Pill> },
    {
      id: "acc",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      celda: (a) => (
        <span className='inline-flex gap-0.5'>
          <BotonIcono icono={HiOutlineEye} etiqueta='Ver' onClick={() => router.push(`/gestion-humana/aspirantes/${a.id}`)} />
          <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={() => router.push(`/gestion-humana/aspirantes/${a.id}`)} />
          <BotonIcono icono={HiOutlineCheckBadge} etiqueta='Aprobar' disabled={a.estado === "Aprobado" || a.estado === "Contratado"} onClick={() => aprobar(a)} />
          <BotonIcono icono={HiOutlineTrash} etiqueta='Eliminar' tono='peligro' disabled={a.estado === "Contratado"} onClick={() => setEliminar(a)} />
        </span>
      ),
    },
  ];

  return (
    <Pagina
      eyebrow='Gestión humana'
      titulo='Hoja de vida de aspirantes'
      descripcion='Registro y aprobación de aspirantes. Un aspirante aprobado se precarga al crear el empleado y queda como Contratado.'
      demo={demo}
      acciones={
        <Link href='/gestion-humana/aspirantes/nuevo' className={clasesBoton("primario")}>
          <HiOutlinePlus className='h-4 w-4' aria-hidden='true' />
          Registrar aspirante
        </Link>
      }>
      <GrillaKpi>
        <Kpi etiqueta='Nuevos' valor={cuenta("Nuevo")} icono={HiOutlineSparkles} tono='info' />
        <Kpi etiqueta='En proceso' valor={cuenta("En proceso")} icono={HiOutlineArrowPath} tono='advertencia' />
        <Kpi etiqueta='Aprobados' valor={cuenta("Aprobado")} icono={HiOutlineCheckBadge} />
        <Kpi etiqueta='Contratados' valor={cuenta("Contratado")} icono={HiOutlineUserGroup} tono='exito' />
      </GrillaKpi>
      <Tarjeta>
        <Tabla
          columnas={columnas}
          filas={filas.filter((a) => (!estado || a.estado === estado) && (!vacante || a.vacante === vacante))}
          clave={(a) => a.id}
          buscar='Buscar aspirante'
          exportar='aspirantes'
          barra={
            <>
              <Selector aria-label='Vacante' className='w-56' value={vacante} onChange={(e) => setVacante(e.target.value)} opciones={catalogos.cargos} vacio='Todas las vacantes' />
              <Selector aria-label='Estado' className='w-40' value={estado} onChange={(e) => setEstado(e.target.value)} opciones={Object.keys(TONO)} vacio='Todos los estados' />
            </>
          }
        />
      </Tarjeta>
      <Confirmar
        abierto={eliminar !== null}
        alCambiar={(v) => !v && setEliminar(null)}
        titulo='Eliminar aspirante'
        mensaje={`Se eliminará la hoja de vida de ${eliminar?.nombre ?? ""}. Esta acción no se puede deshacer.`}
        textoAccion='Eliminar'
        variante='peligro'
        alConfirmar={async () => {
          if (!eliminar) return;
          const id = eliminar.id;
          const r = await ejecutarAccion(() => eliminarAspiranteServerAction(id), "Aspirante eliminado.");
          if (r !== null) setFilas((fs) => fs.filter((x) => x.id !== id));
        }}
      />
    </Pagina>
  );
}

