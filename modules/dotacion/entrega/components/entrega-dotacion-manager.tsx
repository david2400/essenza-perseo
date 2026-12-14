"use client";

import * as React from "react";
import { HiOutlineArrowUpTray, HiOutlineCalculator, HiOutlineSparkles } from "react-icons/hi2";
import { Aviso, Boton, Campo, CeldaPie, Entrada, Estado, Formulario, GrillaKpi, Kpi, MESES, PanelLateral, Pagina, PestanaContenido, Pestanas, Pill, Progreso, Selector, Tabla, Tarjeta, cop, fecha, notificar, num, usePanel, type Columna } from "@/components/perseo";
import {
  contabilizacionDotacionServerAction,
  contabilizarDotacionServerAction,
  entregarDotacionServerAction,
  generarEntregasServerAction,
  pasarDotacionASiesaServerAction,
} from "@/app/[locale]/(protected)/dotacion/entrega/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAsientoDotacion, IContabilizacionDotacion, IEntregaDotacion } from "../models/entrega.interface";

const TONO = { "Sin contabilizar": "advertencia", Contabilizado: "info", "Enviado a Siesa": "exito" } as const;

/** Asignación y entrega de dotación a empleados, y contabilización del mes anterior. */
export function EntregaDotacionManager({ initialData, dotaciones, contabilizacion: c0 }: { initialData: IEntregaDotacion[]; dotaciones: string[]; contabilizacion: IContabilizacionDotacion }) {
  const [entregas, setEntregas] = React.useState(initialData);
  const [gen, setGen] = React.useState({ dotacion: dotaciones[0] ?? "", cantidad: 3 });
  const panel = usePanel<IEntregaDotacion>();
  const [ent, setEnt] = React.useState({ cantidad: 1, fecha: "2026-12-14" });
  const [cont, setCont] = React.useState(c0);
  const [periodo, setPeriodo] = React.useState({ anio: c0.anio, mes: c0.mes });

  const generar = async () => {
    const r = await ejecutarAccion(() => generarEntregasServerAction(gen.dotacion, gen.cantidad));
    if (r) {
      setEntregas((xs) => [...r, ...xs]);
      notificar(`${r.length} asignaciones de ${gen.dotacion} generadas.`);
    }
  };
  const entregar = async () => {
    if (!panel.registro) return;
    const r = await ejecutarAccion(() => entregarDotacionServerAction(panel.registro!.id, ent.cantidad, ent.fecha), "Entrega registrada.");
    if (r) {
      setEntregas((xs) => xs.map((x) => (x.id === r.id ? r : x)));
      panel.alCambiar(false);
    }
  };
  const cargar = async (anio: number, mes: number) => {
    setPeriodo({ anio, mes });
    const r = await ejecutarAccion(() => contabilizacionDotacionServerAction(anio, mes));
    if (r) setCont(r);
  };
  const ejecutar = async (siesa: boolean) => {
    const r = await ejecutarAccion(
      () => (siesa ? pasarDotacionASiesaServerAction(periodo.anio, periodo.mes) : contabilizarDotacionServerAction(periodo.anio, periodo.mes)),
      siesa ? "Comprobante enviado a Siesa." : "Dotación contabilizada.",
    );
    if (r) setCont(r);
  };

  const columnas: Columna<IEntregaDotacion>[] = [
    { id: "c", titulo: "Identificación", valor: (e) => e.cedula },
    { id: "n", titulo: "Empleado", valor: (e) => e.nombre, celda: (e) => <div className='min-w-0'><p className='truncate font-medium text-foreground'>{e.nombre}</p><p className='truncate text-xs text-muted-foreground'>{e.area}</p></div> },
    { id: "d", titulo: "Dotación", valor: (e) => e.dotacion },
    { id: "p", titulo: "Entregado", valor: (e) => e.entregado / e.cantidad, celda: (e) => <div className='w-32'><Progreso valor={(e.entregado / e.cantidad) * 100} tono={e.estado === "Entregada" ? "exito" : "primario"} etiqueta={`${e.entregado} de ${e.cantidad}`} /></div> },
    { id: "f", titulo: "Fecha de entrega", valor: (e) => e.fechaEntrega ?? "", celda: (e) => (e.fechaEntrega ? fecha(e.fechaEntrega) : "—") },
    { id: "e", titulo: "Estado", valor: (e) => e.estado, celda: (e) => <Estado valor={e.estado} /> },
    {
      id: "a",
      titulo: "",
      alinear: "der",
      celda: (e) =>
        e.estado !== "Entregada" ? (
          <Boton tamano='sm' onClick={() => { setEnt({ cantidad: e.cantidad - e.entregado, fecha: "2026-12-14" }); panel.abrir(e); }}>
            Entregar
          </Boton>
        ) : null,
    },
  ];
  const colCont: Columna<IAsientoDotacion>[] = [
    { id: "c", titulo: "Identificación", valor: (a) => a.cedula },
    { id: "n", titulo: "Nombre", valor: (a) => a.nombre },
    { id: "ce", titulo: "Centro", valor: (a) => a.centro },
    { id: "sc", titulo: "Subcentro", valor: (a) => a.subcentro },
    { id: "cu", titulo: "Cuenta", valor: (a) => a.cuenta, celda: (a) => <span className='font-mono text-xs'>{a.cuenta}</span> },
    { id: "d", titulo: "Descripción", valor: (a) => a.descripcion },
    { id: "f", titulo: "Fuente", valor: (a) => a.fuente, alinear: "centro" },
    { id: "v", titulo: "Valor", valor: (a) => a.valor, celda: (a) => cop(a.valor), alinear: "der" },
  ];
  const pendientes = entregas.filter((e) => e.estado !== "Entregada");

  return (
    <Pagina eyebrow='Dotación' titulo='Asignar y entregar dotación' descripcion='Genere la asignación por tipo de dotación, registre las entregas y contabilice el mes.' demo>
      <GrillaKpi columnas={4}>
        <Kpi etiqueta='Asignaciones' valor={num(entregas.length)} />
        <Kpi etiqueta='Pendientes de entrega' valor={num(pendientes.length)} tono='advertencia' />
        <Kpi etiqueta='Entregadas' valor={num(entregas.filter((e) => e.estado === "Entregada").length)} tono='exito' />
        <Kpi etiqueta={`Contabilización ${MESES[cont.mes - 1]?.toLowerCase()}`} valor={<Pill tono={TONO[cont.estado]}>{cont.estado}</Pill>} />
      </GrillaKpi>
      <Pestanas defecto='entrega' items={[{ valor: "entrega", texto: "Asignar y entregar", conteo: pendientes.length }, { valor: "contabilizar", texto: "Contabilizar dotación" }]}>
        <PestanaContenido valor='entrega'>
          <Tarjeta
            titulo='Entrega de dotación'
            acciones={
              <div className='flex flex-wrap items-center gap-2'>
                <Selector aria-label='Dotación' className='w-56' value={gen.dotacion} onChange={(e) => setGen({ ...gen, dotacion: e.target.value })} opciones={dotaciones} />
                <Entrada aria-label='Cantidad' type='number' min={1} className='w-20' value={gen.cantidad} onChange={(e) => setGen({ ...gen, cantidad: Number(e.target.value) || 1 })} />
                <Boton icono={HiOutlineSparkles} onClick={generar}>
                  Generar
                </Boton>
              </div>
            }>
            <Tabla columnas={columnas} filas={entregas} clave={(e) => e.id} buscar='Buscar empleado' exportar='entrega-dotacion' agrupar={(e) => e.dotacion} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='contabilizar'>
          <Tarjeta
            titulo='Contabilizar dotación del mes'
            descripcion='Genera el comprobante contable de la dotación entregada y lo envía a Siesa.'
            acciones={
              <div className='flex flex-wrap items-center gap-2'>
                <Selector aria-label='Año' className='w-24' value={String(periodo.anio)} onChange={(e) => void cargar(Number(e.target.value), periodo.mes)} opciones={["2026", "2025"]} />
                <Selector aria-label='Mes' className='w-36' value={String(periodo.mes)} onChange={(e) => void cargar(periodo.anio, Number(e.target.value))} opciones={MESES.map((m, i) => ({ valor: String(i + 1), texto: m }))} />
                <Boton icono={HiOutlineCalculator} disabled={cont.estado !== "Sin contabilizar" || !cont.lineas.length} onClick={() => void ejecutar(false)}>
                  Contabilizar
                </Boton>
                <Boton variante='primario' icono={HiOutlineArrowUpTray} disabled={cont.estado !== "Contabilizado"} onClick={() => void ejecutar(true)}>
                  Pasar a Siesa
                </Boton>
              </div>
            }>
            {!cont.lineas.length ? <Aviso className='mb-4'>No hay entregas de dotación en {MESES[periodo.mes - 1]?.toLowerCase()} de {periodo.anio}.</Aviso> : null}
            <Tabla
              columnas={colCont}
              filas={cont.lineas}
              clave={(a) => a.id}
              exportar={`contabilizacion-dotacion-${periodo.anio}-${periodo.mes}`}
              pie={
                <tr>
                  <CeldaPie colSpan={7}>
                    {cont.lineas.length} registros · <Pill tono={TONO[cont.estado]}>{cont.estado}</Pill>
                  </CeldaPie>
                  <CeldaPie alinear='der'>{cop(cont.lineas.reduce((s, a) => s + a.valor, 0))}</CeldaPie>
                </tr>
              }
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <PanelLateral
        abierto={panel.abierto}
        alCambiar={panel.alCambiar}
        titulo='Entregar dotación'
        descripcion={panel.registro ? `${panel.registro.nombre} · ${panel.registro.dotacion}` : ""}
        pie={
          <>
            <Boton onClick={() => panel.alCambiar(false)}>Cancelar</Boton>
            <Boton variante='primario' onClick={entregar}>
              Registrar entrega
            </Boton>
          </>
        }>
        {panel.registro ? (
          <Formulario columnas={2}>
            <Campo etiqueta='Cantidad' ayuda={`Pendiente: ${panel.registro.cantidad - panel.registro.entregado}`}>
              <Entrada type='number' min={1} max={panel.registro.cantidad - panel.registro.entregado} value={ent.cantidad} onChange={(e) => setEnt({ ...ent, cantidad: Number(e.target.value) || 0 })} />
            </Campo>
            <Campo etiqueta='Fecha de entrega'>
              <Entrada type='date' value={ent.fecha} onChange={(e) => setEnt({ ...ent, fecha: e.target.value })} />
            </Campo>
          </Formulario>
        ) : null}
      </PanelLateral>
    </Pagina>
  );
}
