"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlinePencilSquare, HiOutlineXMark } from "react-icons/hi2";
import { Boton, BotonIcono, Campo, Confirmar, Datos, Entrada, Formulario, GrillaKpi, Kpi, PanelLateral, Pagina, PestanaContenido, Pestanas, Selector, Tabla, Tarjeta, cop, fecha, usePanel, type Columna } from "@/components/perseo";
import { guardarParametroViaticoServerAction, resolverViaticoServerAction } from "@/app/[locale]/(protected)/servicios/viaticos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { columnasViatico } from "./viaticos-manager";
import type { IConceptosViatico, IParametroViatico, ISolicitudViatico } from "../models/viaticos.interface";

const ETQ: Record<keyof IConceptosViatico, string> = {
  desayuno: "Desayuno", almuerzo: "Almuerzo", cena: "Cena", alojamiento: "Alojamiento", casaAeropuerto: "Casa - Aeropuerto", aeropuertoCasa: "Aeropuerto - Casa",
  casaTerminal: "Casa - Terminal", terminalCasa: "Terminal - Casa", transporteLocal: "Transporte local", imprevistos: "Imprevistos", otros: "Otros",
};
const TARIFAS: { k: keyof IParametroViatico; t: string }[] = [
  { k: "desayuno", t: "Desayuno" }, { k: "almuerzo", t: "Almuerzo" }, { k: "cena", t: "Cena" }, { k: "alojamiento", t: "Alojamiento" },
  { k: "trAeropuerto", t: "Tr. aeropuerto" }, { k: "trTerminal", t: "Tr. terminal" }, { k: "recorrido", t: "Recorrido" }, { k: "representacion", t: "Representación" },
];

/** Bandeja de autorización de viáticos y tarifas por tipo de funcionario y ciudad. */
export function AutorizacionViaticosManager({ initialData, parametros: p0 }: { initialData: ISolicitudViatico[]; parametros: IParametroViatico[] }) {
  const [solicitudes, setSolicitudes] = React.useState(initialData);
  const [parametros, setParametros] = React.useState(p0);
  const detalle = usePanel<ISolicitudViatico>();
  const editor = usePanel<IParametroViatico>();
  const [rechazo, setRechazo] = React.useState<ISolicitudViatico | null>(null);
  const pendientes = solicitudes.filter((s) => s.estado === "Pendiente");

  const resolver = async (s: ISolicitudViatico, estado: "Confirmada" | "Rechazada") => {
    const r = await ejecutarAccion(() => resolverViaticoServerAction(s.id, estado), estado === "Confirmada" ? "Viático autorizado." : "Viático rechazado.");
    if (r) {
      setSolicitudes((xs) => xs.map((x) => (x.id === r.id ? r : x)));
      detalle.alCambiar(false);
    }
  };

  const acciones: Columna<ISolicitudViatico> = {
    id: "acc",
    titulo: "",
    alinear: "der",
    celda: (s) =>
      s.estado === "Pendiente" ? (
        <div className='flex justify-end gap-1' onClick={(e) => e.stopPropagation()}>
          <BotonIcono etiqueta='Rechazar' icono={HiOutlineXMark} onClick={() => setRechazo(s)} />
          <Boton tamano='sm' variante='primario' icono={HiOutlineCheck} onClick={() => void resolver(s, "Confirmada")}>
            Autorizar
          </Boton>
        </div>
      ) : (
        <span className='text-xs text-muted-foreground'>{s.aprobo} · {s.fechaAutorizacion ? fecha(s.fechaAutorizacion) : ""}</span>
      ),
  };

  const colParam: Columna<IParametroViatico>[] = [
    { id: "t", titulo: "Tipo de funcionario", valor: (p) => p.tipoFuncionario },
    { id: "c", titulo: "Ciudad", valor: (p) => p.ciudad },
    ...TARIFAS.map((x) => ({ id: x.k, titulo: x.t, valor: (p: IParametroViatico) => p[x.k] as number, celda: (p: IParametroViatico) => cop(p[x.k] as number), alinear: "der" as const })),
    { id: "e", titulo: "", alinear: "der", celda: (p) => <BotonIcono etiqueta='Editar' icono={HiOutlinePencilSquare} onClick={() => editor.abrir(p)} /> },
  ];

  return (
    <Pagina eyebrow='Viáticos' titulo='Autorización de viáticos' descripcion='Revise las solicitudes de su equipo y autorice o rechace el desembolso.' demo>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Pendientes por autorizar' valor={pendientes.length} tono='advertencia' />
        <Kpi etiqueta='Valor pendiente' valor={cop(pendientes.reduce((s, x) => s + x.total, 0))} />
        <Kpi etiqueta='Autorizado en el mes' valor={cop(solicitudes.filter((s) => s.estado === "Confirmada").reduce((s, x) => s + x.total, 0))} tono='exito' />
      </GrillaKpi>
      <Pestanas
        items={[
          { valor: "bandeja", texto: "Solicitudes", conteo: pendientes.length },
          { valor: "parametros", texto: "Parámetros de viáticos" },
        ]}
        defecto='bandeja'>
        <PestanaContenido valor='bandeja'>
          <Tarjeta>
            <Tabla columnas={columnasViatico([acciones])} filas={solicitudes} clave={(s) => s.id} buscar='Buscar funcionario, destino o motivo' alSeleccionar={(s) => detalle.abrir(s)} exportar='autorizacion-viaticos' />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='parametros'>
          <Tarjeta
            titulo='Tarifas por tipo de funcionario y ciudad'
            acciones={
              <Boton tamano='sm' onClick={() => editor.abrir(null)}>
                Nueva tarifa
              </Boton>
            }>
            <Tabla columnas={colParam} filas={parametros} clave={(p) => p.id} agrupar={(p) => p.tipoFuncionario} densa porPagina={50} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>

      <PanelLateral
        abierto={detalle.abierto}
        alCambiar={detalle.alCambiar}
        ancho='lg'
        titulo={detalle.registro ? `Solicitud N.º ${detalle.registro.id}` : ""}
        descripcion={detalle.registro ? `${detalle.registro.nombre} · ${detalle.registro.cargo}` : ""}
        pie={
          detalle.registro?.estado === "Pendiente" ? (
            <>
              <Boton onClick={() => setRechazo(detalle.registro)}>Rechazar</Boton>
              <Boton variante='primario' onClick={() => void resolver(detalle.registro!, "Confirmada")}>
                Autorizar {cop(detalle.registro.total)}
              </Boton>
            </>
          ) : null
        }>
        {detalle.registro ? (
          <div className='space-y-5'>
            <Datos
              columnas={2}
              items={[
                { etiqueta: "Itinerario", valor: `${detalle.registro.origen} → ${detalle.registro.destinoFinal}` },
                { etiqueta: "Fechas", valor: `${fecha(detalle.registro.fecSalida)} – ${fecha(detalle.registro.fecIngreso)}` },
                { etiqueta: "Transporte", valor: `${detalle.registro.transporte}${detalle.registro.aerolinea ? ` · ${detalle.registro.aerolinea}` : ""}` },
                { etiqueta: "Solicitada", valor: fecha(detalle.registro.fechaSolicitud) },
                { etiqueta: "Jefe 1", valor: detalle.registro.jefe1 },
                { etiqueta: "Jefe 2", valor: detalle.registro.jefe2 || "—" },
              ]}
            />
            <div>
              <p className='mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground'>Motivo</p>
              <p className='text-sm text-foreground'>{detalle.registro.motivo}</p>
            </div>
            <table className='w-full text-sm'>
              <tbody className='divide-y divide-border'>
                {(Object.keys(ETQ) as (keyof IConceptosViatico)[])
                  .filter((k) => detalle.registro!.conceptos[k] > 0)
                  .map((k) => (
                    <tr key={k}>
                      <td className='py-1.5 text-muted-foreground'>{ETQ[k]}</td>
                      <td className='py-1.5 text-right tabular-nums'>{cop(detalle.registro!.conceptos[k])}</td>
                    </tr>
                  ))}
                <tr className='font-semibold'>
                  <td className='py-2'>Total desembolso</td>
                  <td className='py-2 text-right tabular-nums'>{cop(detalle.registro.total)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : null}
      </PanelLateral>

      <Confirmar
        abierto={!!rechazo}
        alCambiar={(v) => !v && setRechazo(null)}
        titulo='Rechazar solicitud'
        mensaje={rechazo ? `Se rechazará la solicitud N.º ${rechazo.id} de ${rechazo.nombre} por ${cop(rechazo.total)}.` : ""}
        textoAccion='Rechazar'
        variante='peligro'
        alConfirmar={async () => {
          if (rechazo) await resolver(rechazo, "Rechazada");
          setRechazo(null);
        }}
      />

      <EditorTarifa
        abierto={editor.abierto}
        alCambiar={editor.alCambiar}
        registro={editor.registro}
        alGuardar={async (p) => {
          const r = await ejecutarAccion(() => guardarParametroViaticoServerAction(p), "Tarifa guardada.");
          if (r) {
            setParametros((xs) => (xs.some((x) => x.id === r.id) ? xs.map((x) => (x.id === r.id ? r : x)) : [...xs, r]));
            editor.alCambiar(false);
          }
        }}
      />
    </Pagina>
  );
}

function EditorTarifa({ abierto, alCambiar, registro, alGuardar }: { abierto: boolean; alCambiar: (v: boolean) => void; registro: IParametroViatico | null; alGuardar: (p: IParametroViatico) => Promise<void> }) {
  const base: IParametroViatico = { id: 0, tipoFuncionario: "Profesional", ciudad: "", desayuno: 0, almuerzo: 0, cena: 0, alojamiento: 0, trAeropuerto: 0, trTerminal: 0, recorrido: 0, representacion: 0, estado: "A" };
  const [p, setP] = React.useState(base);
  React.useEffect(() => setP(registro ?? base), [registro, abierto]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <PanelLateral
      abierto={abierto}
      alCambiar={alCambiar}
      titulo={registro ? "Editar tarifa" : "Nueva tarifa"}
      pie={
        <>
          <Boton onClick={() => alCambiar(false)}>Cancelar</Boton>
          <Boton variante='primario' disabled={!p.ciudad.trim()} onClick={() => void alGuardar(p)}>
            Guardar
          </Boton>
        </>
      }>
      <Formulario columnas={2}>
        <Campo etiqueta='Tipo de funcionario' requerido>
          <Selector value={p.tipoFuncionario} onChange={(e) => setP({ ...p, tipoFuncionario: e.target.value as IParametroViatico["tipoFuncionario"] })} opciones={["Directivo", "Profesional", "Técnico / operativo"]} />
        </Campo>
        <Campo etiqueta='Ciudad' requerido>
          <Entrada value={p.ciudad} onChange={(e) => setP({ ...p, ciudad: e.target.value })} />
        </Campo>
        {TARIFAS.map((x) => (
          <Campo key={x.k} etiqueta={x.t}>
            <Entrada type='number' min={0} step={1000} value={p[x.k] as number} onChange={(e) => setP({ ...p, [x.k]: Number(e.target.value) || 0 })} />
          </Campo>
        ))}
      </Formulario>
    </PanelLateral>
  );
}
