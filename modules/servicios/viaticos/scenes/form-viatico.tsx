"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, AreaTexto, BotonIcono, Boton, Campo, Casilla, Datos, Entrada, Selector, cop } from "@/components/perseo";
import { jerarquiaViaticoServerAction } from "@/app/[locale]/(protected)/servicios/viaticos/actions";
import { calcularViatico } from "@/server/domains/servicios/viaticos/calculo";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorUbicacion } from "../components/ubicacion";
import type { IDetalleViatico, IJerarquiaViatico, ISolicitudViaticoForm, IUbicacion, NecesidadViatico, TipoGastoViatico } from "../models/viaticos.interface";

export type EmpleadoViatico = { id: number; cedula: string; nombre: string };

const NECESIDADES: { valor: NecesidadViatico; texto: string }[] = [
  { valor: "aereo", texto: "Aéreo" },
  { valor: "intermunicipal", texto: "Intermunicipal" },
  { valor: "municipal", texto: "Municipal" },
  { valor: "recorrido", texto: "Recorrido" },
  { valor: "alojamiento", texto: "Alojamiento" },
  { valor: "alimentacion", texto: "Alimentación" },
  { valor: "otros", texto: "Otros gastos" },
];
const CON_UBICACION: TipoGastoViatico[] = ["aereo", "intermunicipal", "municipal"];

export const formularioVacio = (): ISolicitudViaticoForm => ({
  empleadoId: 0, motivo: "", observaciones: "", fechaSalida: "", horaSalida: "07:00", fechaRegreso: "", horaRegreso: "18:00",
  destinoDepartamento: null, destinoCiudad: null, necesidades: [], desayunos: 0, almuerzos: 0, cenas: 0, transporte1: null, transporte2: null, detalles: [],
});
const detalleVacio = (tipo: TipoGastoViatico): IDetalleViatico => ({
  tipo, origenDepartamento: null, origenCiudad: null, destinoDepartamento: null, destinoCiudad: null, origen: "", destino: "", dias: null, noches: null, valor: 0,
});

function FilaDetalle({ d, departamentos, alCambiar, alQuitar }: { d: IDetalleViatico; departamentos: IUbicacion[]; alCambiar: (d: IDetalleViatico) => void; alQuitar: () => void }) {
  const set = (p: Partial<IDetalleViatico>) => alCambiar({ ...d, ...p });
  const valor = (
    <Campo etiqueta='Valor'>
      <Entrada inputMode='numeric' value={d.valor || ""} onChange={(e) => set({ valor: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
    </Campo>
  );
  return (
    <div className='grid items-end gap-2 rounded-lg border border-border p-3 sm:grid-cols-[1fr_1fr_9rem_auto]'>
      {CON_UBICACION.includes(d.tipo) ? (
        <>
          <Campo etiqueta='Origen'>
            <SelectorUbicacion etiqueta='Origen' departamentos={departamentos} departamento={d.origenDepartamento} ciudad={d.origenCiudad} alCambiar={(a, b) => set({ origenDepartamento: a, origenCiudad: b })} />
          </Campo>
          <Campo etiqueta='Destino'>
            <SelectorUbicacion etiqueta='Destino' departamentos={departamentos} departamento={d.destinoDepartamento} ciudad={d.destinoCiudad} alCambiar={(a, b) => set({ destinoDepartamento: a, destinoCiudad: b })} />
          </Campo>
        </>
      ) : d.tipo === "alojamiento" ? (
        <>
          <Campo etiqueta='Ciudad'>
            <SelectorUbicacion etiqueta='Ciudad de alojamiento' departamentos={departamentos} departamento={d.destinoDepartamento} ciudad={d.destinoCiudad} alCambiar={(a, b) => set({ destinoDepartamento: a, destinoCiudad: b })} />
          </Campo>
          <div className='grid grid-cols-2 gap-2'>
            <Campo etiqueta='Días'>
              <Entrada type='number' min={0} value={d.dias ?? ""} onChange={(e) => set({ dias: e.target.value === "" ? null : Number(e.target.value) })} />
            </Campo>
            <Campo etiqueta='Noches'>
              <Entrada type='number' min={0} value={d.noches ?? ""} onChange={(e) => set({ noches: e.target.value === "" ? null : Number(e.target.value) })} />
            </Campo>
          </div>
        </>
      ) : d.tipo === "otros" ? (
        <Campo etiqueta='Descripción' className='sm:col-span-2'>
          <Entrada value={d.origen} onChange={(e) => set({ origen: e.target.value })} />
        </Campo>
      ) : (
        <>
          <Campo etiqueta='Origen'>
            <Entrada value={d.origen} onChange={(e) => set({ origen: e.target.value })} />
          </Campo>
          <Campo etiqueta='Destino'>
            <Entrada value={d.destino} onChange={(e) => set({ destino: e.target.value })} />
          </Campo>
        </>
      )}
      {valor}
      <BotonIcono icono={HiOutlineTrash} etiqueta='Quitar' tono='peligro' onClick={alQuitar} />
    </div>
  );
}

/** Formulario de solicitud (SolicitudViaticos del PHP) con la liquidación en vivo según la jerarquía del funcionario. */
export function FormViatico({
  valor,
  alCambiar,
  empleados,
  departamentos,
  soloLectura = false,
}: {
  valor: ISolicitudViaticoForm;
  alCambiar: (f: ISolicitudViaticoForm) => void;
  empleados: EmpleadoViatico[];
  departamentos: IUbicacion[];
  soloLectura?: boolean;
}) {
  const [jerarquia, setJerarquia] = React.useState<IJerarquiaViatico | null>(null);
  const set = (p: Partial<ISolicitudViaticoForm>) => alCambiar({ ...valor, ...p });

  React.useEffect(() => {
    let vivo = true;
    if (valor.empleadoId) void ejecutarAccion(() => jerarquiaViaticoServerAction(valor.empleadoId)).then((h) => vivo && setJerarquia(h));
    else setJerarquia(null);
    return () => {
      vivo = false;
    };
  }, [valor.empleadoId]);

  const alternarNecesidad = (n: NecesidadViatico, on: boolean) => {
    const necesidades = on ? [...valor.necesidades, n] : valor.necesidades.filter((x) => x !== n);
    const detalles = on || n === "alimentacion" ? valor.detalles : valor.detalles.filter((d) => d.tipo !== n);
    const extra = on && n !== "alimentacion" && !detalles.some((d) => d.tipo === n) ? [detalleVacio(n)] : [];
    const transporte = !on && n === "aereo" ? { transporte1: valor.transporte1 === "c-a" ? null : valor.transporte1, transporte2: valor.transporte2 === "a-c" ? null : valor.transporte2 } : !on && n === "intermunicipal" ? { transporte1: valor.transporte1 === "c-t" ? null : valor.transporte1, transporte2: valor.transporte2 === "t-c" ? null : valor.transporte2 } : {};
    set({ necesidades, detalles: [...detalles, ...extra], ...transporte });
  };

  const calculo = jerarquia?.parametros ? calcularViatico(valor, jerarquia.parametros) : null;
  const hayAereo = valor.necesidades.includes("aereo");
  const hayTerrestre = valor.necesidades.includes("intermunicipal");

  return (
    <fieldset disabled={soloLectura} className='flex flex-col gap-5'>
      <div className='grid gap-3 sm:grid-cols-2'>
        <Campo etiqueta='Funcionario' requerido className='sm:col-span-2'>
          <Selector value={valor.empleadoId ? String(valor.empleadoId) : ""} onChange={(e) => set({ empleadoId: Number(e.target.value) || 0 })} opciones={[{ valor: "", texto: "Seleccione" }, ...empleados.map((e) => ({ valor: String(e.id), texto: `${e.cedula} · ${e.nombre}` }))]} />
        </Campo>
        {jerarquia && (
          <div className='sm:col-span-2'>
            <Datos
              columnas={3}
              items={[
                { etiqueta: "Jerarquía", valor: `${jerarquia.jerarquia} · ${jerarquia.etiqueta}` },
                { etiqueta: "VoBo jefe de área", valor: jerarquia.jefeArea || "—" },
                { etiqueta: "VoBo jefe de unidad", valor: jerarquia.jefeUnidad || "—" },
              ]}
            />
            {!jerarquia.parametros && <Aviso tono='peligro' className='mt-2'>No hay parámetros de viáticos para la jerarquía {jerarquia.jerarquia}; nómina debe configurarlos antes de solicitar.</Aviso>}
          </div>
        )}
        <Campo etiqueta='Motivo del viaje' requerido className='sm:col-span-2'>
          <Entrada value={valor.motivo} onChange={(e) => set({ motivo: e.target.value })} />
        </Campo>
        <Campo etiqueta='Salida' requerido>
          <div className='grid grid-cols-[1fr_7rem] gap-2'>
            <Entrada type='date' aria-label='Fecha de salida' value={valor.fechaSalida} onChange={(e) => set({ fechaSalida: e.target.value })} />
            <Entrada type='time' aria-label='Hora de salida' value={valor.horaSalida} onChange={(e) => set({ horaSalida: e.target.value })} />
          </div>
        </Campo>
        <Campo etiqueta='Regreso' requerido>
          <div className='grid grid-cols-[1fr_7rem] gap-2'>
            <Entrada type='date' aria-label='Fecha de regreso' min={valor.fechaSalida || undefined} value={valor.fechaRegreso} onChange={(e) => set({ fechaRegreso: e.target.value })} />
            <Entrada type='time' aria-label='Hora de regreso' value={valor.horaRegreso} onChange={(e) => set({ horaRegreso: e.target.value })} />
          </div>
        </Campo>
        <Campo etiqueta='Destino' requerido className='sm:col-span-2'>
          <SelectorUbicacion etiqueta='Destino' departamentos={departamentos} departamento={valor.destinoDepartamento} ciudad={valor.destinoCiudad} alCambiar={(a, b) => set({ destinoDepartamento: a, destinoCiudad: b })} />
        </Campo>
      </div>

      <div>
        <p className='mb-2 text-xs font-medium'>Necesidades</p>
        <div className='flex flex-wrap gap-x-5 gap-y-2'>
          {NECESIDADES.map((n) => (
            <Casilla key={n.valor} etiqueta={n.texto} checked={valor.necesidades.includes(n.valor)} onChange={(e) => alternarNecesidad(n.valor, e.target.checked)} />
          ))}
        </div>
      </div>

      {(hayAereo || hayTerrestre) && (
        <div className='grid gap-3 sm:grid-cols-2'>
          <Campo etiqueta='Traslado de ida'>
            <Selector
              value={valor.transporte1 ?? ""}
              onChange={(e) => set({ transporte1: (e.target.value || null) as ISolicitudViaticoForm["transporte1"] })}
              opciones={[{ valor: "", texto: "Sin traslado" }, ...(hayAereo ? [{ valor: "c-a", texto: "Casa → aeropuerto" }] : []), ...(hayTerrestre ? [{ valor: "c-t", texto: "Casa → terminal" }] : [])]}
            />
          </Campo>
          <Campo etiqueta='Traslado de regreso'>
            <Selector
              value={valor.transporte2 ?? ""}
              onChange={(e) => set({ transporte2: (e.target.value || null) as ISolicitudViaticoForm["transporte2"] })}
              opciones={[{ valor: "", texto: "Sin traslado" }, ...(hayAereo ? [{ valor: "a-c", texto: "Aeropuerto → casa" }] : []), ...(hayTerrestre ? [{ valor: "t-c", texto: "Terminal → casa" }] : [])]}
            />
          </Campo>
        </div>
      )}

      {valor.necesidades.includes("alimentacion") && (
        <div className='grid grid-cols-3 gap-3'>
          {(["desayunos", "almuerzos", "cenas"] as const).map((k) => (
            <Campo key={k} etiqueta={k[0]!.toUpperCase() + k.slice(1)}>
              <Entrada type='number' min={0} value={valor[k]} onChange={(e) => set({ [k]: Math.max(0, Number(e.target.value) || 0) })} />
            </Campo>
          ))}
        </div>
      )}

      {NECESIDADES.filter((n) => n.valor !== "alimentacion" && valor.necesidades.includes(n.valor)).map((n) => {
        const tipo = n.valor as TipoGastoViatico;
        return (
          <div key={tipo} className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <p className='text-sm font-medium'>{n.texto}</p>
              <Boton tamano='sm' variante='fantasma' icono={HiOutlinePlus} onClick={() => set({ detalles: [...valor.detalles, detalleVacio(tipo)] })}>
                Agregar
              </Boton>
            </div>
            {valor.detalles.map((d, i) =>
              d.tipo === tipo ? (
                <FilaDetalle
                  key={i}
                  d={d}
                  departamentos={departamentos}
                  alCambiar={(nd) => set({ detalles: valor.detalles.map((x, j) => (j === i ? nd : x)) })}
                  alQuitar={() => set({ detalles: valor.detalles.filter((_, j) => j !== i) })}
                />
              ) : null,
            )}
          </div>
        );
      })}

      <Campo etiqueta='Observaciones'>
        <AreaTexto rows={2} value={valor.observaciones} onChange={(e) => set({ observaciones: e.target.value })} />
      </Campo>

      {calculo && (
        <div className='rounded-xl border border-border bg-muted/40 p-4'>
          <p className='mb-3 text-sm font-medium'>Liquidación (vista previa; el valor final lo calcula nómina al guardar)</p>
          <Datos
            columnas={3}
            items={[
              { etiqueta: `Gastos de representación (${calculo.dias} días)`, valor: cop(calculo.valorImprevistos) },
              { etiqueta: "Alimentación", valor: cop(calculo.valorDesayunos + calculo.valorAlmuerzos + calculo.valorCenas) },
              { etiqueta: "Traslados", valor: cop(calculo.valorTransporte1 + calculo.valorTransporte2) },
              { etiqueta: "Detalle de gastos", valor: cop(calculo.detalles.reduce((s, d) => s + d.valor, 0)) },
              { etiqueta: "Total de nómina", valor: cop(calculo.totalNomina) },
              { etiqueta: "Total", valor: <strong>{cop(calculo.total)}</strong> },
            ]}
          />
        </div>
      )}
    </fieldset>
  );
}
