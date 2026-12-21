"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Boton, BotonIcono, Selector, Tarjeta, notificar } from "@/components/perseo";
import { guardarEquivalenciasRetroServerAction } from "@/app/[locale]/(protected)/nomina/retroactivo/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IConceptoRetro, IEquivalenciaRetro } from "../models/retroactivo.interface";

type Fila = { clave: number; conceptoId: string; equivalenteId: string };

/**
 * Equivalencias de conceptos (formulario f2 del PHP): a qué concepto se lleva el ajuste de cada concepto pagado.
 * Se guardan todas juntas; sin equivalencias completas no se puede grabar el retroactivo.
 */
export function EquivalenciasRetro({ conceptos, inicial, alGuardar }: { conceptos: IConceptoRetro[]; inicial: IEquivalenciaRetro[]; alGuardar: (e: IEquivalenciaRetro[]) => void }) {
  const sig = React.useRef(inicial.length);
  const [filas, setFilas] = React.useState<Fila[]>(() => inicial.map((e, i) => ({ clave: i, conceptoId: String(e.conceptoId), equivalenteId: String(e.equivalenteId) })));
  const [ocupado, setOcupado] = React.useState(false);
  const opciones = conceptos.map((c) => ({ valor: String(c.conceptoId), texto: `${c.codigo ?? c.conceptoId} - ${c.nombre}` }));
  const cambiar = (clave: number, k: "conceptoId" | "equivalenteId", v: string) => setFilas((fs) => fs.map((f) => (f.clave === clave ? { ...f, [k]: v } : f)));

  const guardar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (filas.some((f) => !f.conceptoId || !f.equivalenteId)) {
      notificar("Cada equivalencia necesita concepto y concepto equivalente", "error");
      return;
    }
    setOcupado(true);
    const r = await ejecutarAccion(
      () => guardarEquivalenciasRetroServerAction(filas.map((f) => ({ conceptoId: Number(f.conceptoId), concepto: "", equivalenteId: Number(f.equivalenteId), equivalente: "" }))),
      "Grabado con exito",
    );
    setOcupado(false);
    if (r) alGuardar(r);
  };

  return (
    <form onSubmit={guardar}>
      <Tarjeta
        titulo='Equivalencias de conceptos'
        descripcion='Concepto pagado y concepto con el que se graba su ajuste retroactivo.'
        acciones={
          <>
            <Boton variante='secundario' icono={HiOutlinePlus} onClick={() => setFilas((fs) => [...fs, { clave: sig.current++, conceptoId: "", equivalenteId: "" }])}>
              Agregar
            </Boton>
            <Boton variante='primario' type='submit' icono={HiOutlineCheck} disabled={ocupado}>
              Guardar
            </Boton>
          </>
        }>
        <div className='space-y-2'>
          <div className='hidden grid-cols-[1fr_1fr_2.5rem] gap-3 text-xs font-medium text-muted-foreground sm:grid'>
            <span>Concepto</span>
            <span>Concepto equivalente</span>
          </div>
          {filas.map((f) => (
            <div key={f.clave} className='grid gap-2 sm:grid-cols-[1fr_1fr_2.5rem] sm:gap-3'>
              <Selector aria-label='Concepto' vacio='' required value={f.conceptoId} onChange={(e) => cambiar(f.clave, "conceptoId", e.target.value)} opciones={opciones} />
              <Selector aria-label='Concepto equivalente' vacio='' required value={f.equivalenteId} onChange={(e) => cambiar(f.clave, "equivalenteId", e.target.value)} opciones={opciones} />
              <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar equivalencia' tono='peligro' onClick={() => setFilas((fs) => fs.filter((x) => x.clave !== f.clave))} />
            </div>
          ))}
          {filas.length === 0 ? <p className='text-sm text-muted-foreground'>No hay equivalencias configuradas.</p> : null}
        </div>
      </Tarjeta>
    </form>
  );
}
