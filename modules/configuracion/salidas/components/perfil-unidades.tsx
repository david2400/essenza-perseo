"use client";

import * as React from "react";
import { Boton, Campo, Casilla, Entrada, Formulario, PanelLateral, Pill, Seccion, Selector, Tarjeta } from "@/components/perseo";
import { guardarPerfilUnidadServerAction } from "@/app/[locale]/(protected)/configuracion/salidas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPerfilSalidas, IPerfilUnidad, IUnidadSalida } from "../models/salidas.interface";

const VACIO: IPerfilUnidad = {
  presentacion: "U",
  codigoSucursal: "",
  nombreSucursal: "",
  cuentaPagadora: "",
  tipoCuenta: "",
  cuentaContable: "",
  centro: "",
  subcentro: "",
  tercero: "",
  cuentaAnticipos: "",
  cuentasDe: "",
  aprendices: false,
  reparteCentros: true,
};
type Texto = Exclude<keyof IPerfilUnidad, "aprendices" | "reparteCentros">;

export function PerfilUnidades({ unidades, alGuardar }: { unidades: IUnidadSalida[]; alGuardar: (p: IPerfilSalidas) => void }) {
  const [unidad, setUnidad] = React.useState<IUnidadSalida | null>(null);
  const [abierto, setAbierto] = React.useState(false);
  const [p, setP] = React.useState(VACIO);
  const [ocupado, setOcupado] = React.useState(false);
  const formulario = React.useId();

  const nombreDe = (id: string) => unidades.find((u) => String(u.id) === id)?.nombre ?? id;
  const resumen = (x: IPerfilUnidad) =>
    [
      x.presentacion === "S" ? `PILA por sucursal ${x.nombreSucursal}` : "PILA única",
      x.cuentasDe ? `Usa las cuentas de ${nombreDe(x.cuentasDe)}` : x.cuentaPagadora ? `Cuenta pagadora ${x.cuentaPagadora}` : "Sin cuenta pagadora",
      x.cuentaContable ? `Cuenta contable ${x.cuentaContable}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
  const editar = (u: IUnidadSalida) => {
    setUnidad(u);
    setP(u.perfil ?? VACIO);
    setAbierto(true);
  };
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unidad) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarPerfilUnidadServerAction(unidad.id, p), "Unidad guardada.");
    setOcupado(false);
    if (!r) return;
    alGuardar(r);
    setAbierto(false);
  };
  const texto = (clave: Texto, etiqueta: string, largo: number, ayuda?: string, requerido = false) => (
    <Campo etiqueta={etiqueta} ayuda={ayuda} requerido={requerido}>
      <Entrada required={requerido} maxLength={largo} disabled={ocupado} value={p[clave]} onChange={(e) => setP((x) => ({ ...x, [clave]: e.target.value }))} />
    </Campo>
  );

  if (!unidades.length) return <p className='text-sm text-muted-foreground'>La empresa no tiene unidades creadas.</p>;
  return (
    <>
      <Tarjeta sinPadding>
        <ul className='divide-y divide-border'>
          {unidades.map((u) => (
            <li key={u.id} className='flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between'>
              <div className='min-w-0 space-y-2'>
                <h2 className='text-sm font-semibold text-foreground'>{u.activa ? u.nombre : `${u.nombre} (inactiva)`}</h2>
                {u.perfil ? <p className='break-words text-sm text-muted-foreground'>{resumen(u.perfil)}</p> : <Pill tono='advertencia'>Sin datos</Pill>}
              </div>
              <Boton className='shrink-0 self-start' aria-label={`Editar ${u.nombre}`} disabled={ocupado} onClick={() => editar(u)}>
                Editar
              </Boton>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <PanelLateral
        abierto={abierto}
        alCambiar={setAbierto}
        titulo={unidad?.nombre ?? ""}
        descripcion='Datos de esta unidad en los archivos y la contabilidad.'
        pie={
          <>
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton type='submit' form={formulario} variante='primario' disabled={ocupado}>
              Guardar
            </Boton>
          </>
        }>
        <form id={formulario} onSubmit={guardar} className='space-y-6'>
          <Seccion titulo='PILA'>
            <Formulario columnas={2}>
              <Campo etiqueta='Forma de presentación' requerido>
                <Selector
                  disabled={ocupado}
                  value={p.presentacion}
                  opciones={[
                    { valor: "U", texto: "Única" },
                    { valor: "S", texto: "Por sucursal" },
                  ]}
                  onChange={(e) => setP((x) => ({ ...x, presentacion: e.target.value }))}
                />
              </Campo>
              {texto("codigoSucursal", "Código de la sucursal", 10, undefined, p.presentacion === "S")}
              {texto("nombreSucursal", "Nombre de la sucursal", 40, undefined, p.presentacion === "S")}
            </Formulario>
          </Seccion>
          <Seccion titulo='Banco y contabilidad'>
            <Formulario columnas={2}>
              <Campo etiqueta='Usa las cuentas de' ayuda='Su cuenta pagadora y su contrapartida salen de la unidad elegida.'>
                <Selector
                  disabled={ocupado}
                  value={p.cuentasDe}
                  vacio='Sus propias cuentas'
                  opciones={unidades.filter((u) => u.id !== unidad?.id && u.perfil && !u.perfil.cuentasDe).map((u) => ({ valor: String(u.id), texto: u.nombre }))}
                  onChange={(e) => setP((x) => ({ ...x, cuentasDe: e.target.value }))}
                />
              </Campo>
              {texto("cuentaPagadora", "Cuenta pagadora", 50)}
              {texto("tipoCuenta", "Tipo de la cuenta pagadora", 2, "Código del archivo del banco, por ejemplo CC.")}
              {texto("cuentaContable", "Cuenta contable de la nómina", 50)}
              {texto("centro", "Centro de la nómina", 3)}
              {texto("subcentro", "Subcentro de la nómina", 6)}
              {texto("tercero", "Tercero de la nómina", 20)}
              {texto("cuentaAnticipos", "Cuenta de anticipos de cesantías", 50)}
            </Formulario>
            <div className='flex flex-col gap-2'>
              <Casilla etiqueta='Es la unidad de aprendices' disabled={ocupado} checked={p.aprendices} onChange={(e) => setP((x) => ({ ...x, aprendices: e.target.checked }))} />
              <Casilla etiqueta='Reparte la contabilidad por centros' disabled={ocupado} checked={p.reparteCentros} onChange={(e) => setP((x) => ({ ...x, reparteCentros: e.target.checked }))} />
            </div>
          </Seccion>
        </form>
      </PanelLateral>
    </>
  );
}
