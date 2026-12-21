"use client";

import * as React from "react";
import { HiOutlineCalculator, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineNoSymbol } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Datos, Entrada, Estado, PanelLateral, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import { causarMenuServerAction, externosMenuServerAction, guardarParametroMenuServerAction, inactivarParametroMenuServerAction } from "@/app/[locale]/(protected)/servicios/vale-menu/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICentroMenu, IParametroContableMenu, IResultadoCausacionMenu } from "../models/vale-menu.interface";

const VACIO: IParametroContableMenu = { id: null, cuenta: "", contrapartida: "", centro: "", subcentro: "", descripcion: "", activo: true };

/** Cuentas por centro (ParamCtaContablesCausacion) y causación de vales entregados (CausacionMenu / MovimientoContable). */
export function ContabilizacionMenu({ inicial, centros }: { inicial: IParametroContableMenu[]; centros: ICentroMenu[] }) {
  const [parametros, setParametros] = React.useState(inicial);
  const [edicion, setEdicion] = React.useState<IParametroContableMenu | null>(null);
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [resultado, setResultado] = React.useState<{ tipo: string; r: IResultadoCausacionMenu } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const guardar = async () => {
    if (!edicion) return;
    const r = await ejecutarAccion(() => guardarParametroMenuServerAction(edicion), "Parámetro guardado.");
    if (r) (setParametros(r), setEdicion(null));
  };
  const inactivar = async (p: IParametroContableMenu) => {
    const r = await ejecutarAccion(() => inactivarParametroMenuServerAction(p.id!), "Parámetro inactivado.");
    if (r) setParametros(r);
  };
  const ejecutar = async (tipo: "Causación" | "Externos") => {
    setOcupado(true);
    const r = await ejecutarAccion(() => (tipo === "Causación" ? causarMenuServerAction(desde, hasta) : externosMenuServerAction(desde, hasta)), `${tipo} ejecutada.`);
    setOcupado(false);
    if (r) setResultado({ tipo, r });
  };

  const columnas: Columna<IParametroContableMenu>[] = [
    { id: "cen", titulo: "Centro", valor: (p) => p.centro || "0" },
    { id: "sub", titulo: "Subcentro", valor: (p) => p.subcentro || "—" },
    { id: "cta", titulo: "Cuenta", valor: (p) => p.cuenta },
    { id: "con", titulo: "Contrapartida", valor: (p) => p.contrapartida || "—" },
    { id: "des", titulo: "Descripción", valor: (p) => p.descripcion },
    { id: "est", titulo: "Estado", celda: (p) => <Estado valor={p.activo ? "Activo" : "Inactivo"} />, valor: (p) => (p.activo ? "Activo" : "Inactivo") },
    {
      id: "acc",
      titulo: "",
      alinear: "der",
      celda: (p) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlinePencilSquare} etiqueta='Editar' onClick={() => setEdicion({ ...p })} />
          {p.activo && <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Inactivar' tono='peligro' onClick={() => void inactivar(p)} />}
        </div>
      ),
    },
  ];
  const set = (k: keyof IParametroContableMenu, v: string) => setEdicion((e) => (e ? { ...e, [k]: v } : e));
  const subcentros = centros.find((c) => c.codigo === edicion?.centro)?.subcentros ?? [];

  return (
    <div className='flex flex-col gap-4'>
      <Tarjeta titulo='Causar vales entregados'>
        <div className='flex flex-wrap items-end gap-3'>
          <Campo etiqueta='Desde' htmlFor='vm-desde'>
            <Entrada id='vm-desde' type='date' value={desde} onChange={(e) => setDesde(e.target.value)} />
          </Campo>
          <Campo etiqueta='Hasta' htmlFor='vm-hasta'>
            <Entrada id='vm-hasta' type='date' value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineCalculator} disabled={!desde || !hasta || ocupado} onClick={() => void ejecutar("Causación")}>
            Causar y enviar a Siesa
          </Boton>
          <Boton disabled={!desde || !hasta || ocupado} onClick={() => void ejecutar("Externos")}>
            Registrar externos
          </Boton>
        </div>
        {resultado && (
          <div className='mt-4'>
            <Datos
              columnas={3}
              items={[
                { etiqueta: "Proceso", valor: resultado.tipo },
                { etiqueta: "Vales", valor: num(resultado.r.vales) },
                { etiqueta: "Sin equivalencia de centro", valor: num(resultado.r.sinEquivalencia) },
                { etiqueta: "Débito", valor: cop(resultado.r.debito) },
                { etiqueta: "Crédito", valor: cop(resultado.r.credito) },
                { etiqueta: "Respuesta Siesa", valor: resultado.r.resultadoSiesa || "—" },
              ]}
            />
            {resultado.r.sinEquivalencia > 0 && (
              <Aviso tono='advertencia' className='mt-3'>
                Hay vales cuyo centro y subcentro no tienen equivalencia en Siesa; no se incluyeron en el movimiento.
              </Aviso>
            )}
          </div>
        )}
      </Tarjeta>
      <Tarjeta
        titulo='Cuentas contables por centro'
        acciones={
          <Boton icono={HiOutlinePlus} onClick={() => setEdicion({ ...VACIO })}>
            Nuevo parámetro
          </Boton>
        }>
        <Tabla columnas={columnas} filas={parametros} clave={(p) => p.id ?? `${p.centro}-${p.cuenta}`} buscar densa vacio='Sin parámetros contables.' />
      </Tarjeta>
      <PanelLateral
        abierto={!!edicion}
        alCambiar={(v) => !v && setEdicion(null)}
        titulo={edicion?.id == null ? "Nuevo parámetro contable" : "Editar parámetro contable"}
        pie={
          <>
            <Boton onClick={() => setEdicion(null)}>Cancelar</Boton>
            <Boton variante='primario' disabled={!edicion?.cuenta.trim()} onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {edicion && (
          <div className='flex flex-col gap-3'>
            <Campo etiqueta='Centro' ayuda='Vacío aplica a todos los centros (centro 0).'>
              <Selector value={edicion.centro} onChange={(e) => (set("centro", e.target.value), set("subcentro", ""))} opciones={[{ valor: "", texto: "Todos (0)" }, ...centros.map((c) => ({ valor: c.codigo, texto: `${c.codigo} · ${c.nombre}` }))]} />
            </Campo>
            <Campo etiqueta='Subcentro'>
              <Selector value={edicion.subcentro} onChange={(e) => set("subcentro", e.target.value)} opciones={[{ valor: "", texto: "—" }, ...subcentros.map((s) => ({ valor: s.codigo, texto: `${s.codigo} · ${s.nombre}` }))]} />
            </Campo>
            <Campo etiqueta='Cuenta' requerido htmlFor='pc-cta'>
              <Entrada id='pc-cta' value={edicion.cuenta} onChange={(e) => set("cuenta", e.target.value)} />
            </Campo>
            <Campo etiqueta='Contrapartida' htmlFor='pc-con'>
              <Entrada id='pc-con' value={edicion.contrapartida} onChange={(e) => set("contrapartida", e.target.value)} />
            </Campo>
            <Campo etiqueta='Descripción' htmlFor='pc-des'>
              <Entrada id='pc-des' value={edicion.descripcion} onChange={(e) => set("descripcion", e.target.value)} />
            </Campo>
          </div>
        )}
      </PanelLateral>
    </div>
  );
}
