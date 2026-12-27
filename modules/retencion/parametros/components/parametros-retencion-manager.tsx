"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Confirmar, Entrada, Formulario, Pagina, PestanaContenido, Pestanas, Selector, Tabla, Tarjeta, cop, num, type Columna } from "@/components/perseo";
import {
  agregarRangosRetencionServerAction,
  crearParametrosRetencionServerAction,
  eliminarParametrosRetencionServerAction,
  eliminarRangoRetencionServerAction,
  eliminarRangosAnioRetencionServerAction,
  guardarParametrosRetencionServerAction,
} from "@/app/[locale]/(protected)/retencion/parametros/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { INuevoRango, IParametrosRetencion, IRangoRetencion } from "../models/parametros.interface";

type Editable = Exclude<keyof IParametrosRetencion, "anio" | "maxDescuentoUvt">;
/** Campos del formulario del PHP (Retencion_view), en su orden. Los "%" se muestran ×100 y se guardan en fracción. */
const CAMPOS: { id: Editable; etiqueta: string; ayuda: string; pct?: boolean }[] = [
  { id: "uvt", etiqueta: "Valor UVT", ayuda: "Pesos" },
  { id: "limiteViviendaUvt", etiqueta: "Límite vivienda", ayuda: "UVT" },
  { id: "limiteDependienteUvt", etiqueta: "Límite dependiente", ayuda: "UVT" },
  { id: "limiteDependientePct", etiqueta: "Límite dependiente", ayuda: "% del ingreso", pct: true },
  { id: "limiteSaludUvt", etiqueta: "Límite salud prepagada", ayuda: "UVT" },
  { id: "limiteAfcPct", etiqueta: "Límite aportes AFC", ayuda: "%", pct: true },
  { id: "limiteAfcUvt", etiqueta: "Límite aportes AFC", ayuda: "UVT" },
  { id: "limiteRentaTrabajoUvt", etiqueta: "Tope renta de trabajo exenta", ayuda: "UVT" },
  { id: "rentaTrabajoPct", etiqueta: "Renta de trabajo exenta", ayuda: "%", pct: true },
  { id: "maxDescuentoPct", etiqueta: "Límite máximo de descuentos", ayuda: "%", pct: true },
];
const vacio = (anio: number): IParametrosRetencion => ({
  anio,
  uvt: 0,
  limiteViviendaUvt: 0,
  limiteDependienteUvt: 0,
  limiteDependientePct: 0,
  limiteSaludUvt: 0,
  limiteAfcPct: 0,
  limiteAfcUvt: 0,
  limiteRentaTrabajoUvt: 0,
  rentaTrabajoPct: 0,
  maxDescuentoPct: 0,
  maxDescuentoUvt: null,
});
/** Evita 0.07 × 100 = 7.000000000000001 en pantalla y al volver a fracción. */
const redondear = (v: number) => Math.round(v * 1e6) / 1e6;
const pct = (f: number) => `${num(redondear(f * 100))} %`;

/** Parámetros anuales de retención y rangos de la tarifa (Retencion_controller del PHP). */
export function ParametrosRetencionManager({ demo = true, parametros, rangos }: { demo?: boolean; parametros: IParametrosRetencion[]; rangos: IRangoRetencion[] }) {
  const [lista, setLista] = React.useState(parametros);
  const [tabla, setTabla] = React.useState(rangos);
  const [anio, setAnio] = React.useState<number | null>(parametros[0]?.anio ?? null);
  const [nuevo, setNuevo] = React.useState(false);
  const [borrador, setBorrador] = React.useState<IParametrosRetencion>(() => parametros[0] ?? vacio(new Date().getFullYear()));
  const [ocupado, setOcupado] = React.useState(false);
  const [confirmar, setConfirmar] = React.useState<null | { tipo: "anio" | "rangos" } | { tipo: "rango"; rango: IRangoRetencion }>(null);
  const [rango, setRango] = React.useState<INuevoRango>({ desde: 0, hasta: 0, tarifa: 0, uvtAdicionales: 0 });

  const actual = lista.find((x) => x.anio === anio) ?? null;
  const anios = React.useMemo(() => [...new Set([...lista.map((x) => x.anio), ...tabla.map((r) => r.anio)])].sort((a, b) => b - a), [lista, tabla]);
  const rangosAnio = tabla.filter((r) => r.anio === anio);
  const uvt = actual?.uvt ?? 0;

  const elegir = (a: number) => {
    setNuevo(false);
    setAnio(a);
    setBorrador(lista.find((x) => x.anio === a) ?? vacio(a));
  };
  const empezarNuevo = () => {
    setNuevo(true);
    setBorrador({ ...(actual ?? vacio(0)), anio: (anios[0] ?? new Date().getFullYear() - 1) + 1, maxDescuentoUvt: null });
  };

  const guardar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => (nuevo || !actual ? crearParametrosRetencionServerAction(borrador) : guardarParametrosRetencionServerAction(borrador)), `Parámetros ${borrador.anio} guardados.`);
    setOcupado(false);
    if (!r) return;
    setLista((ls) => [...ls.filter((x) => x.anio !== r.anio), r].sort((a, b) => b.anio - a.anio));
    setNuevo(false);
    setAnio(r.anio);
    setBorrador(r);
  };

  const confirmado = async () => {
    if (!confirmar || anio === null) return;
    if (confirmar.tipo === "anio") {
      const r = await ejecutarAccion(() => eliminarParametrosRetencionServerAction(anio), `Parámetros ${anio} eliminados.`);
      if (r !== null) {
        const resto = lista.filter((x) => x.anio !== anio);
        setLista(resto);
        setAnio(resto[0]?.anio ?? null);
        setBorrador(resto[0] ?? vacio(new Date().getFullYear()));
      }
    } else if (confirmar.tipo === "rangos") {
      const r = await ejecutarAccion(() => eliminarRangosAnioRetencionServerAction(anio), `Rangos de ${anio} eliminados.`);
      if (r !== null) setTabla((t) => t.filter((x) => x.anio !== anio));
    } else if (confirmar.tipo === "rango") {
      const id = confirmar.rango.id;
      const r = await ejecutarAccion(() => eliminarRangoRetencionServerAction(id), "Rango eliminado.");
      if (r !== null) setTabla((t) => t.filter((x) => x.id !== id));
    }
  };

  const agregarRango = async () => {
    if (anio === null) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => agregarRangosRetencionServerAction(anio, [rango]), "Rango agregado.");
    setOcupado(false);
    if (r) {
      setTabla((t) => [...t.filter((x) => x.anio !== anio), ...r]);
      setRango({ desde: rango.hasta, hasta: rango.hasta, tarifa: rango.tarifa, uvtAdicionales: rango.uvtAdicionales });
    }
  };

  const columnas: Columna<IRangoRetencion>[] = [
    { id: "d", titulo: "Desde (UVT)", valor: (r) => r.desde, celda: (r) => num(r.desde), alinear: "der" },
    { id: "h", titulo: "Hasta (UVT)", valor: (r) => r.hasta, celda: (r) => num(r.hasta), alinear: "der" },
    { id: "dp", titulo: "Desde ($)", valor: (r) => r.desde * uvt, celda: (r) => (uvt ? cop(r.desde * uvt) : "—"), alinear: "der" },
    { id: "t", titulo: "Tarifa marginal", valor: (r) => r.tarifa, celda: (r) => pct(r.tarifa), alinear: "der" },
    { id: "u", titulo: "UVT adicionales", valor: (r) => r.uvtAdicionales, celda: (r) => num(r.uvtAdicionales), alinear: "der" },
    {
      id: "x",
      titulo: <span className='sr-only'>Acción</span>,
      ordenable: false,
      alinear: "der",
      celda: (r) => <BotonIcono icono={HiOutlineTrash} etiqueta='Eliminar rango' tono='peligro' onClick={() => setConfirmar({ tipo: "rango", rango: r })} />,
    },
  ];

  const selectorAnio = (
    <Selector aria-label='Año' className='w-28' value={anio === null ? "" : String(anio)} vacio={anios.length ? undefined : "Sin años"} onChange={(e) => elegir(Number(e.target.value))} opciones={anios.map(String)} />
  );

  return (
    <Pagina eyebrow='Retención en la fuente' titulo='Parámetros de retención en la fuente' descripcion='Valores tributarios por año y tabla de rangos que usa el cálculo de retención.' demo={demo}>
      <Pestanas
        items={[
          { valor: "parametros", texto: "Parámetros retención" },
          { valor: "rangos", texto: "Rangos de retención" },
        ]}>
        <PestanaContenido valor='parametros'>
          <Tarjeta
            titulo={
              <span className='flex items-center gap-2'>
                Año
                {nuevo ? (
                  <Entrada type='number' aria-label='Año nuevo' className='w-28' min={2000} max={2100} value={borrador.anio} onChange={(e) => setBorrador((b) => ({ ...b, anio: Number(e.target.value) }))} />
                ) : (
                  selectorAnio
                )}
              </span>
            }
            acciones={
              <div className='flex gap-2'>
                {nuevo ? (
                  <Boton onClick={() => elegir(anio ?? anios[0] ?? new Date().getFullYear())}>Cancelar</Boton>
                ) : (
                  <>
                    <Boton icono={HiOutlinePlus} onClick={empezarNuevo}>
                      Nuevo año
                    </Boton>
                    {actual ? (
                      <Boton variante='peligro' icono={HiOutlineTrash} onClick={() => setConfirmar({ tipo: "anio" })}>
                        Eliminar
                      </Boton>
                    ) : null}
                  </>
                )}
                <Boton variante='primario' onClick={guardar} disabled={ocupado || (!nuevo && !actual)}>
                  {nuevo ? "Crear" : "Guardar"}
                </Boton>
              </div>
            }>
            {!nuevo && !actual ? (
              <Aviso tono='info'>No hay parámetros {anio ? `para ${anio}` : "registrados"}. Use “Nuevo año” para crearlos.</Aviso>
            ) : (
              <Formulario>
                {CAMPOS.map((c) => (
                  <Campo key={c.id} etiqueta={c.etiqueta} ayuda={c.ayuda}>
                    <Entrada
                      type='number'
                      step='any'
                      min={0}
                      max={c.pct ? 99.99 : undefined}
                      value={c.pct ? redondear(borrador[c.id] * 100) : borrador[c.id]}
                      onChange={(e) => setBorrador((b) => ({ ...b, [c.id]: c.pct ? redondear(Number(e.target.value) / 100) : Number(e.target.value) }))}
                    />
                  </Campo>
                ))}
                <Campo etiqueta='Límite máximo de descuentos' ayuda='UVT · solo lectura (el PHP no lo edita)'>
                  <Entrada value={borrador.maxDescuentoUvt ?? ""} placeholder='—' disabled readOnly />
                </Campo>
              </Formulario>
            )}
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='rangos'>
          <Tarjeta
            titulo={<span className='flex items-center gap-2'>Rangos del año {selectorAnio}</span>}
            descripcion={uvt ? `Valores en pesos con UVT ${anio}: ${cop(uvt)}. Retención = (ingreso en UVT − desde) × tarifa + UVT adicionales.` : "Sin UVT para el año seleccionado."}
            acciones={
              <Boton variante='peligro' icono={HiOutlineTrash} disabled={!rangosAnio.length} onClick={() => setConfirmar({ tipo: "rangos" })}>
                Eliminar rangos del año
              </Boton>
            }
            sinPadding>
            <Tabla filas={rangosAnio} clave={(r) => r.id} columnas={columnas} densa vacio='Sin rangos para el año.' />
          </Tarjeta>
          <Tarjeta titulo='Agregar rango' descripcion='Se agrega a los rangos del año; no reemplaza los existentes.'>
            <div className='flex flex-wrap items-end gap-3'>
              <Campo etiqueta='Desde (UVT)'>
                <Entrada type='number' min={0} className='w-28' value={rango.desde} onChange={(e) => setRango((r) => ({ ...r, desde: Number(e.target.value) }))} />
              </Campo>
              <Campo etiqueta='Hasta (UVT)'>
                <Entrada type='number' min={0} className='w-28' value={rango.hasta} onChange={(e) => setRango((r) => ({ ...r, hasta: Number(e.target.value) }))} />
              </Campo>
              <Campo etiqueta='Tarifa (%)'>
                <Entrada type='number' step='any' min={0} max={99.99} className='w-24' value={redondear(rango.tarifa * 100)} onChange={(e) => setRango((r) => ({ ...r, tarifa: redondear(Number(e.target.value) / 100) }))} />
              </Campo>
              <Campo etiqueta='UVT adicionales'>
                <Entrada type='number' min={0} className='w-28' value={rango.uvtAdicionales} onChange={(e) => setRango((r) => ({ ...r, uvtAdicionales: Number(e.target.value) }))} />
              </Campo>
              <Boton variante='primario' icono={HiOutlinePlus} disabled={ocupado || anio === null} onClick={agregarRango}>
                Agregar
              </Boton>
            </div>
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>

      <Confirmar
        abierto={confirmar !== null}
        alCambiar={(v) => !v && setConfirmar(null)}
        variante='peligro'
        titulo={confirmar?.tipo === "anio" ? `Eliminar parámetros ${anio}` : confirmar?.tipo === "rangos" ? `Eliminar rangos ${anio}` : "Eliminar rango"}
        textoAccion='Eliminar'
        mensaje={
          confirmar?.tipo === "anio"
            ? `Se eliminarán los parámetros de ${anio}. Sus rangos no se borran.`
            : confirmar?.tipo === "rangos"
              ? `Se eliminarán los ${rangosAnio.length} rangos de ${anio}.`
              : confirmar?.tipo === "rango"
                ? `Se eliminará el rango de ${num(confirmar.rango.desde)} a ${num(confirmar.rango.hasta)} UVT.`
                : ""
        }
        alConfirmar={confirmado}
      />
    </Pagina>
  );
}
