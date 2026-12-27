"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineXMark } from "react-icons/hi2";
import { Boton, Entrada, Pill, Tarjeta, notificar } from "@/components/perseo";
import { guardarProfesionesServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";

/**
 * Profesiones del empleado (códigos CUOC). Se reemplaza la lista completa con PUT
 * `/payroll/employees/{id}/professions`; el catálogo para buscarlas vive en el servicio de parámetros.
 */
export function ProfesionesEmpleado({ empleadoId, iniciales }: { empleadoId: number; iniciales: string[] }) {
  const [codigos, setCodigos] = React.useState(iniciales);
  const [editando, setEditando] = React.useState(false);
  const [borrador, setBorrador] = React.useState<string[]>([]);
  const [nuevo, setNuevo] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);

  const agregar = () => {
    const c = nuevo.trim();
    if (!c) return;
    if (c.length > 5) return notificar("El codigo de profesion admite maximo 5 caracteres", "error");
    if (borrador.includes(c)) return setNuevo("");
    if (borrador.length >= 50) return notificar("Se permiten maximo 50 profesiones por empleado", "error");
    setBorrador((b) => [...b, c]);
    setNuevo("");
  };
  const guardar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarProfesionesServerAction(empleadoId, borrador), "Profesiones actualizadas.");
    setOcupado(false);
    if (r) {
      setCodigos(r);
      setEditando(false);
    }
  };

  return (
    <Tarjeta
      titulo='Profesiones'
      descripcion='Códigos CUOC de la profesión u ocupación.'
      acciones={
        editando ? null : (
          <Boton
            tamano='sm'
            icono={HiOutlinePencilSquare}
            onClick={() => {
              setBorrador(codigos);
              setEditando(true);
            }}>
            Editar
          </Boton>
        )
      }>
      {editando ? (
        <div className='space-y-3'>
          <div className='flex flex-wrap gap-2'>
            {borrador.map((c) => (
              <span key={c} className='inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium'>
                {c}
                <button type='button' aria-label={`Quitar ${c}`} className='rounded-full p-0.5 hover:bg-background' onClick={() => setBorrador((b) => b.filter((x) => x !== c))}>
                  <HiOutlineXMark className='h-3.5 w-3.5' aria-hidden='true' />
                </button>
              </span>
            ))}
            {!borrador.length ? <span className='text-sm text-muted-foreground'>Sin profesiones.</span> : null}
          </div>
          <div className='flex gap-2'>
            <Entrada
              aria-label='Código de profesión'
              placeholder='Código CUOC'
              maxLength={5}
              className='w-40'
              value={nuevo}
              onChange={(e) => setNuevo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  agregar();
                }
              }}
            />
            <Boton icono={HiOutlinePlus} onClick={agregar}>
              Agregar
            </Boton>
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
          {codigos.map((p) => (
            <Pill key={p} tono='primario' punto={false}>
              {p}
            </Pill>
          ))}
          {!codigos.length ? <span className='text-sm text-muted-foreground'>Sin profesiones registradas.</span> : null}
        </div>
      )}
    </Tarjeta>
  );
}
