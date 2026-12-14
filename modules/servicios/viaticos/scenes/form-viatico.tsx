"use client";

import * as React from "react";
import { HiOutlineCalculator } from "react-icons/hi2";
import { AreaTexto, Aviso, Boton, Campo, Entrada, Formulario, Seccion, Selector, cop } from "@/components/perseo";
import { SelectorEmpleado } from "@/modules/nomina/shared";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { IConceptosViatico, IParametroViatico, ISolicitudViaticoForm, TipoFuncionarioViatico, TransporteViatico } from "../models/viaticos.interface";

const CONCEPTOS: { k: keyof IConceptosViatico; t: string; grupo: "Alimentación" | "Alojamiento" | "Transporte" | "Otros" }[] = [
  { k: "desayuno", t: "Desayuno", grupo: "Alimentación" },
  { k: "almuerzo", t: "Almuerzo", grupo: "Alimentación" },
  { k: "cena", t: "Cena", grupo: "Alimentación" },
  { k: "alojamiento", t: "Alojamiento", grupo: "Alojamiento" },
  { k: "casaAeropuerto", t: "Casa - Aeropuerto", grupo: "Transporte" },
  { k: "aeropuertoCasa", t: "Aeropuerto - Casa", grupo: "Transporte" },
  { k: "casaTerminal", t: "Casa - Terminal", grupo: "Transporte" },
  { k: "terminalCasa", t: "Terminal - Casa", grupo: "Transporte" },
  { k: "transporteLocal", t: "Transporte local (recorridos)", grupo: "Transporte" },
  { k: "imprevistos", t: "Imprevistos", grupo: "Otros" },
  { k: "otros", t: "Otros", grupo: "Otros" },
];
const VACIO: IConceptosViatico = { desayuno: 0, almuerzo: 0, cena: 0, alojamiento: 0, casaAeropuerto: 0, aeropuertoCasa: 0, casaTerminal: 0, terminalCasa: 0, transporteLocal: 0, imprevistos: 0, otros: 0 };

const tipoDe = (cargo: string): TipoFuncionarioViatico =>
  /director|gerente|jefe|coordinador/i.test(cargo) ? "Directivo" : /profesional|médic|enfermer|contador|analista|psic/i.test(cargo) ? "Profesional" : "Técnico / operativo";

/** Formulario de solicitud de viáticos con cálculo sugerido según las tarifas parametrizadas. */
export function FormViatico({ empleados, parametros, jefes, alEnviar }: { empleados: IEmpleado[]; parametros: IParametroViatico[]; jefes: string[]; alEnviar: (f: ISolicitudViaticoForm) => Promise<boolean> }) {
  const [empleadoId, setEmpleadoId] = React.useState("");
  const [f, setF] = React.useState({ origen: "Armenia", destino: "", destinoFinal: "", transporte: "Aéreo" as TransporteViatico, aerolinea: "", fecSalida: "", fecIngreso: "", motivo: "", observaciones: "", jefe1: "", jefe2: "" });
  const [c, setC] = React.useState<IConceptosViatico>(VACIO);
  const [enviando, setEnviando] = React.useState(false);
  const empleado = empleados.find((e) => String(e.id) === empleadoId);
  const tipo = empleado ? tipoDe(empleado.cargo) : null;
  const tarifa = parametros.find((p) => p.estado === "A" && p.tipoFuncionario === tipo && p.ciudad === f.destino);
  const ciudades = [...new Set(parametros.map((p) => p.ciudad))];
  const total = Object.values(c).reduce((s, v) => s + (Number(v) || 0), 0);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  const calcular = () => {
    if (!tarifa || !f.fecSalida || !f.fecIngreso) return;
    const noches = Math.max(0, Math.round((Date.parse(f.fecIngreso) - Date.parse(f.fecSalida)) / 86_400_000));
    const dias = noches + 1;
    const aereo = f.transporte === "Aéreo";
    const inter = f.transporte === "Intermunicipal";
    setC({
      desayuno: tarifa.desayuno * dias,
      almuerzo: tarifa.almuerzo * dias,
      cena: tarifa.cena * dias,
      alojamiento: tarifa.alojamiento * noches,
      casaAeropuerto: aereo ? tarifa.trAeropuerto : 0,
      aeropuertoCasa: aereo ? tarifa.trAeropuerto : 0,
      casaTerminal: inter ? tarifa.trTerminal : 0,
      terminalCasa: inter ? tarifa.trTerminal : 0,
      transporteLocal: tarifa.recorrido * dias,
      imprevistos: c.imprevistos,
      otros: c.otros,
    });
  };

  const valido = empleado && f.destino && f.fecSalida && f.fecIngreso && f.motivo.trim() && f.jefe1 && total > 0 && f.fecIngreso >= f.fecSalida;
  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!valido || !empleado || !tipo) return;
    setEnviando(true);
    const ok = await alEnviar({ ...f, destinoFinal: f.destinoFinal || f.destino, empleadoId: empleado.id, tipoFuncionario: tipo, conceptos: c });
    setEnviando(false);
    if (ok) {
      setEmpleadoId("");
      setC(VACIO);
      setF((x) => ({ ...x, destino: "", destinoFinal: "", aerolinea: "", fecSalida: "", fecIngreso: "", motivo: "", observaciones: "" }));
    }
  };

  return (
    <form onSubmit={enviar} className='space-y-5'>
      <SelectorEmpleado empleados={empleados} valor={empleadoId} alCambiar={setEmpleadoId} titulo='Funcionario que viaja' />
      <div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]'>
        <div className='space-y-6 rounded-xl border border-border bg-card p-5'>
          <Seccion titulo='Itinerario'>
            <Formulario columnas={3}>
              <Campo etiqueta='Origen' requerido>
                <Entrada value={f.origen} onChange={(e) => set("origen", e.target.value)} />
              </Campo>
              <Campo etiqueta='Destino' requerido ayuda={tipo ? `Tarifas de ${tipo.toLowerCase()}` : undefined}>
                <Selector value={f.destino} onChange={(e) => set("destino", e.target.value)} vacio='Seleccione' opciones={ciudades} />
              </Campo>
              <Campo etiqueta='Destino final'>
                <Entrada value={f.destinoFinal} placeholder={f.destino || "Igual al destino"} onChange={(e) => set("destinoFinal", e.target.value)} />
              </Campo>
              <Campo etiqueta='Fecha de salida' requerido>
                <Entrada type='date' value={f.fecSalida} onChange={(e) => set("fecSalida", e.target.value)} />
              </Campo>
              <Campo etiqueta='Fecha de regreso' requerido error={f.fecIngreso && f.fecSalida && f.fecIngreso < f.fecSalida ? "Es anterior a la salida" : undefined}>
                <Entrada type='date' value={f.fecIngreso} min={f.fecSalida} onChange={(e) => set("fecIngreso", e.target.value)} />
              </Campo>
              <Campo etiqueta='Transporte'>
                <Selector value={f.transporte} onChange={(e) => set("transporte", e.target.value)} opciones={["Aéreo", "Intermunicipal", "Municipal"]} />
              </Campo>
              {f.transporte === "Aéreo" ? (
                <Campo etiqueta='Aerolínea'>
                  <Entrada value={f.aerolinea} onChange={(e) => set("aerolinea", e.target.value)} />
                </Campo>
              ) : null}
              <Campo etiqueta='Jefe 1 (autoriza)' requerido>
                <Selector value={f.jefe1} onChange={(e) => set("jefe1", e.target.value)} vacio='Seleccione' opciones={jefes} />
              </Campo>
              <Campo etiqueta='Jefe 2'>
                <Selector value={f.jefe2} onChange={(e) => set("jefe2", e.target.value)} vacio='Seleccione' opciones={jefes} />
              </Campo>
            </Formulario>
            <Formulario columnas={2} className='mt-4'>
              <Campo etiqueta='Descripción / motivo del viaje' requerido>
                <AreaTexto rows={3} value={f.motivo} onChange={(e) => set("motivo", e.target.value)} />
              </Campo>
              <Campo etiqueta='Observaciones' ayuda='Estas observaciones serán visibles para el área financiera.'>
                <AreaTexto rows={3} value={f.observaciones} onChange={(e) => set("observaciones", e.target.value)} />
              </Campo>
            </Formulario>
          </Seccion>
        </div>
        <aside className='space-y-4 rounded-xl border border-border bg-card p-5'>
          <div className='flex items-center justify-between gap-2'>
            <h3 className='text-sm font-semibold text-foreground'>Valores solicitados</h3>
            <Boton tamano='sm' icono={HiOutlineCalculator} disabled={!tarifa || !f.fecSalida || !f.fecIngreso} onClick={calcular}>
              Calcular
            </Boton>
          </div>
          {!tarifa && empleado && f.destino ? <Aviso tono='advertencia'>No hay tarifas activas para {tipo?.toLowerCase()} en {f.destino}. Digite los valores.</Aviso> : null}
          {(["Alimentación", "Alojamiento", "Transporte", "Otros"] as const).map((g) => (
            <div key={g} className='space-y-1.5'>
              <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>{g}</p>
              {CONCEPTOS.filter((x) => x.grupo === g).map((x) => (
                <label key={x.k} className='flex items-center justify-between gap-3 text-sm'>
                  <span className='text-foreground'>{x.t}</span>
                  <Entrada
                    type='number'
                    min={0}
                    step={1000}
                    className='h-8 w-32 text-right tabular-nums'
                    value={c[x.k] || ""}
                    onChange={(e) => setC((v) => ({ ...v, [x.k]: Number(e.target.value) || 0 }))}
                  />
                </label>
              ))}
            </div>
          ))}
          <div className='flex items-center justify-between border-t border-border pt-3'>
            <span className='text-sm font-medium text-foreground'>Total desembolso</span>
            <span className='text-lg font-semibold tabular-nums text-foreground'>{cop(total)}</span>
          </div>
          <Boton type='submit' variante='primario' className='w-full' disabled={!valido || enviando}>
            {enviando ? "Enviando…" : "Enviar a autorización"}
          </Boton>
        </aside>
      </div>
    </form>
  );
}
