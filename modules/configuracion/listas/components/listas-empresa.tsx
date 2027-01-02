"use client";

import * as React from "react";
import { Boton, Casilla, Entrada, PanelLateral, Pill, Tarjeta } from "@/components/perseo";
import { guardarListaServerAction } from "@/app/[locale]/(protected)/configuracion/listas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IListaEmpresa, IListasEmpresa } from "../models/listas.interface";

/** Con más opciones que estas se muestra el buscador y no se pintan todas a la vez. */
const SIN_BUSCADOR = 12;
const VISIBLES = 100;
const plano = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Listas de la empresa con su editor. Cada una se guarda por separado. */
export function ListasEmpresa({ datos, listas, vacio, alGuardar }: { datos: IListasEmpresa; listas: IListaEmpresa[]; vacio: string; alGuardar: (d: IListasEmpresa) => void }) {
  const [lista, setLista] = React.useState<IListaEmpresa | null>(null);
  const [abierto, setAbierto] = React.useState(false);
  const [elegidos, setElegidos] = React.useState<number[]>([]);
  const [filtro, setFiltro] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);

  const opciones = lista ? datos.opciones[lista.catalogo] : [];
  const lleno = !!lista?.maximo && elegidos.length >= lista.maximo;
  const buscado = plano(filtro.trim());
  const coinciden = opciones
    .filter((o) => !buscado || plano(o.nombre).includes(buscado))
    .sort((a, b) => Number(lista?.ids.includes(b.id)) - Number(lista?.ids.includes(a.id)));
  const visibles = coinciden.slice(0, VISIBLES);

  const editar = (l: IListaEmpresa) => {
    setLista(l);
    setElegidos(l.ids);
    setFiltro("");
    setAbierto(true);
  };
  const guardar = async () => {
    if (!lista) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarListaServerAction(lista.clave, elegidos), "Lista guardada.");
    setOcupado(false);
    if (!r) return;
    alGuardar(r);
    setAbierto(false);
  };

  return (
    <>
      <Tarjeta sinPadding>
        <ul className='divide-y divide-border'>
          {listas.map((l) => (
            <li key={l.clave} className='flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between'>
              <div className='min-w-0 space-y-2'>
                <div>
                  <h2 className='text-sm font-semibold text-foreground'>{l.nombre}</h2>
                  {l.descripcion ? <p className='text-sm text-muted-foreground'>{l.descripcion}</p> : null}
                </div>
                <div className='flex flex-wrap gap-1.5'>
                  {l.ids.length ? (
                    l.ids.map((id) => <Pill key={id}>{datos.opciones[l.catalogo].find((o) => o.id === id)?.nombre ?? `Eliminado (${id})`}</Pill>)
                  ) : l.revisada ? (
                    <Pill>Ninguno</Pill>
                  ) : (
                    <Pill tono='advertencia'>Sin revisar</Pill>
                  )}
                </div>
              </div>
              <Boton className='shrink-0 self-start' aria-label={`Editar ${l.nombre}`} disabled={ocupado} onClick={() => editar(l)}>
                Editar
              </Boton>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <PanelLateral
        abierto={abierto}
        alCambiar={setAbierto}
        titulo={lista?.nombre ?? ""}
        descripcion={lista?.descripcion}
        pie={
          <>
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton variante='primario' disabled={ocupado} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {opciones.length > SIN_BUSCADOR ? (
          <div className='mb-3 space-y-1.5'>
            <Entrada type='search' aria-label='Buscar' placeholder='Buscar' value={filtro} onChange={(e) => setFiltro(e.target.value)} />
            <p className='text-xs text-muted-foreground' role='status'>
              {elegidos.length === 1 ? "1 elegido" : `${elegidos.length} elegidos`}
              {coinciden.length > VISIBLES ? `. Se muestran ${VISIBLES} de ${coinciden.length}; escriba para encontrar los demás.` : "."}
            </p>
          </div>
        ) : null}
        {visibles.length ? (
          <fieldset className='space-y-1'>
            <legend className='sr-only'>{lista?.nombre}</legend>
            {visibles.map((o) => {
              const elegido = elegidos.includes(o.id);
              return (
                <Casilla
                  key={o.id}
                  className='flex w-full rounded px-1 py-1 hover:bg-muted'
                  etiqueta={o.activa ? o.nombre : `${o.nombre} (inactivo)`}
                  checked={elegido}
                  disabled={ocupado || (lleno && !elegido)}
                  onChange={() => setElegidos((e) => (elegido ? e.filter((x) => x !== o.id) : [...e, o.id]))}
                />
              );
            })}
          </fieldset>
        ) : (
          <p className='text-sm text-muted-foreground'>{opciones.length ? "Nada coincide con la búsqueda." : vacio}</p>
        )}
        <p className='mt-4 text-sm text-muted-foreground'>
          {lista?.maximo === 1 ? "Solo puede elegir uno; para cambiarlo, quite primero el actual. " : ""}La nómina ya asentada no cambia.
        </p>
      </PanelLateral>
    </>
  );
}
