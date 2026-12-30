"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlinePencilSquare, HiOutlineXMark } from "react-icons/hi2";
import { Boton, Entrada, Pill, Tarjeta, notificar } from "@/components/perseo";
import { buscarProfesionesServerAction, guardarProfesionesServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IProfesion } from "../models/empleado.interface";

const MAXIMO = 50;
const etiqueta = (p: IProfesion) => (p.nombre ? `${p.codigo} · ${p.nombre}` : p.codigo);

/**
 * Profesiones del empleado. Se eligen del catálogo CUOC de parametros y se reemplaza la lista completa con PUT
 * `/payroll/employees/{id}/professions` (solo se guarda el código).
 */
export function ProfesionesEmpleado({ empleadoId, iniciales }: { empleadoId: number; iniciales: IProfesion[] }) {
  const [profesiones, setProfesiones] = React.useState(iniciales);
  const [editando, setEditando] = React.useState(false);
  const [borrador, setBorrador] = React.useState<IProfesion[]>([]);
  const [texto, setTexto] = React.useState("");
  /** null = sin buscar todavía. */
  const [resultados, setResultados] = React.useState<IProfesion[] | null>(null);
  const [fallo, setFallo] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);

  React.useEffect(() => {
    setResultados(null);
    setFallo("");
    if (texto.trim().length < 2) return;
    let vivo = true;
    const espera = setTimeout(async () => {
      const r = await buscarProfesionesServerAction(texto).catch(() => null);
      if (!vivo) return;
      if (r?.success) setResultados(r.data);
      else setFallo("No se pudo consultar el catálogo de profesiones. Intente de nuevo en unos minutos.");
    }, 300);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [texto]);

  const elegida = (p: IProfesion) => borrador.some((x) => x.codigo === p.codigo);
  const agregar = (p: IProfesion) => {
    if (borrador.length >= MAXIMO) return notificar(`Se permiten máximo ${MAXIMO} profesiones por empleado.`, "error");
    if (!elegida(p)) setBorrador((b) => [...b, p]);
    setTexto("");
  };
  const guardar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarProfesionesServerAction(empleadoId, borrador.map((p) => p.codigo)), "Profesiones actualizadas.");
    setOcupado(false);
    if (r) {
      setProfesiones(borrador);
      setEditando(false);
    }
  };

  return (
    <Tarjeta
      titulo='Profesiones'
      descripcion='Catálogo CUOC (Clasificación Única de Ocupaciones para Colombia).'
      acciones={
        editando ? null : (
          <Boton
            tamano='sm'
            icono={HiOutlinePencilSquare}
            onClick={() => {
              setBorrador(profesiones);
              setTexto("");
              setEditando(true);
            }}>
            Editar
          </Boton>
        )
      }>
      {editando ? (
        <div className='space-y-3'>
          <div className='flex flex-wrap gap-2'>
            {borrador.map((p) => (
              <span key={p.codigo} className='inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium'>
                {etiqueta(p)}
                <button type='button' aria-label={`Quitar ${etiqueta(p)}`} className='rounded-full p-0.5 hover:bg-background' onClick={() => setBorrador((b) => b.filter((x) => x.codigo !== p.codigo))}>
                  <HiOutlineXMark className='h-3.5 w-3.5' aria-hidden='true' />
                </button>
              </span>
            ))}
            {!borrador.length ? <span className='text-sm text-muted-foreground'>Sin profesiones.</span> : null}
          </div>
          <div className='max-w-xl'>
            <Entrada
              aria-label='Buscar profesión'
              placeholder='Buscar por nombre o código CUOC'
              autoComplete='off'
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (resultados?.length === 1) agregar(resultados[0]!);
              }}
            />
            <div aria-live='polite'>
              {fallo ? <p className='mt-1 text-xs text-destructive'>{fallo}</p> : null}
              {resultados && !resultados.length ? <p className='mt-1 text-xs text-muted-foreground'>Sin coincidencias en el catálogo.</p> : null}
            </div>
            {resultados?.length ? (
              <ul aria-label='Profesiones encontradas' className='mt-1 max-h-60 overflow-y-auto rounded-md border border-border'>
                {resultados.map((p) => (
                  <li key={p.codigo}>
                    <button
                      type='button'
                      disabled={elegida(p)}
                      className='focus-ring w-full px-3 py-2 text-left text-sm hover:bg-muted disabled:text-muted-foreground pointer-coarse:min-h-11'
                      onClick={() => agregar(p)}>
                      {etiqueta(p)}
                      {elegida(p) ? " (ya agregada)" : ""}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className='flex justify-end gap-2'>
            <Boton onClick={() => setEditando(false)} disabled={ocupado}>
              Cancelar
            </Boton>
            <Boton variante='primario' icono={HiOutlineCheck} onClick={guardar} disabled={ocupado}>
              Guardar
            </Boton>
          </div>
        </div>
      ) : (
        <div className='flex flex-wrap gap-2'>
          {profesiones.map((p) => (
            <Pill key={p.codigo} tono='primario' punto={false}>
              {etiqueta(p)}
            </Pill>
          ))}
          {!profesiones.length ? <span className='text-sm text-muted-foreground'>Sin profesiones registradas.</span> : null}
        </div>
      )}
    </Tarjeta>
  );
}
