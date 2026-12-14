"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineArrowUpTray, HiOutlinePencilSquare } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Entrada, Formulario, GrillaKpi, Interruptor, Kpi, PanelLateral, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tabla, Tarjeta, notificar, num, usePanel, type Columna } from "@/components/perseo";
import { cargarTallasServerAction, guardarTallasServerAction, validarCargueTallasServerAction } from "@/app/[locale]/(protected)/dotacion/tallas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { PRENDAS } from "@/server/domains/dotacion/types";
import type { IFilaCargueTallas, ITallasEmpleado, ITallasEmpleadoForm } from "../models/tallas.interface";

const sinTallas = (t: ITallasEmpleado) => PRENDAS.some((p) => !t.tallas[p.clave]);

/** Asignación de tallas por empleado y cargue masivo desde archivo plano. */
export function TallasManager({ initialData, dotaciones }: { initialData: ITallasEmpleado[]; dotaciones: string[] }) {
  const [tallas, setTallas] = React.useState(initialData);
  const panel = usePanel<ITallasEmpleado>();
  const [f, setF] = React.useState<ITallasEmpleadoForm | null>(null);
  const [separador, setSeparador] = React.useState<"," | ";">(";");
  const [archivo, setArchivo] = React.useState<string>("");
  const [filas, setFilas] = React.useState<IFilaCargueTallas[]>([]);
  const errores = filas.filter((x) => x.error).length;

  const abrir = (t: ITallasEmpleado) => {
    setF({ empleadoId: t.empleadoId, recibeDotacion: t.recibeDotacion, dotacion: t.dotacion, tallas: { ...t.tallas } });
    panel.abrir(t);
  };
  const guardar = async () => {
    if (!f) return;
    const r = await ejecutarAccion(() => guardarTallasServerAction(f), "Tallas actualizadas.");
    if (r) {
      setTallas((xs) => xs.map((x) => (x.empleadoId === r.empleadoId ? r : x)));
      panel.alCambiar(false);
    }
  };
  const leer = async (file: File | undefined) => {
    if (!file) return;
    setArchivo(file.name);
    const r = await ejecutarAccion(() => file.text().then((t) => validarCargueTallasServerAction(t, separador)));
    setFilas(r ?? []);
  };
  const cargar = async () => {
    const n = await ejecutarAccion(() => cargarTallasServerAction(filas));
    if (n === null) return;
    notificar(`Tallas de ${num(n)} empleados actualizadas.`);
    setTallas((xs) => xs.map((x) => { const fila = filas.find((y) => !y.error && y.cedula === x.cedula); return fila ? { ...x, tallas: fila.tallas } : x; }));
    setFilas([]);
    setArchivo("");
  };
  const plantilla = () => {
    const txt = [["cedula", ...PRENDAS.map((p) => p.clave)].join(separador), ["1094000000", "M", "10", "37", "M", "M"].join(separador)].join("\n");
    const url = URL.createObjectURL(new Blob([txt], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla_tallas.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const columnas: Columna<ITallasEmpleado>[] = [
    { id: "c", titulo: "Cédula", valor: (t) => t.cedula, fija: true },
    { id: "n", titulo: "Nombre", valor: (t) => t.nombre, celda: (t) => <div className='min-w-0'><p className='truncate font-medium text-foreground'>{t.nombre}</p><p className='truncate text-xs text-muted-foreground'>{t.unidad} · {t.area}</p></div> },
    { id: "tc", titulo: "Tipo de contrato", valor: (t) => t.tipoContrato },
    { id: "r", titulo: "Recibe dotación", valor: (t) => (t.recibeDotacion ? "Sí" : "No"), celda: (t) => <Pill tono={t.recibeDotacion ? "exito" : "neutro"}>{t.recibeDotacion ? "Sí" : "No"}</Pill> },
    { id: "d", titulo: "Dotación", valor: (t) => (t.recibeDotacion ? t.dotacion : ""), celda: (t) => (t.recibeDotacion ? t.dotacion : <span className='text-muted-foreground'>—</span>) },
    ...PRENDAS.map((p) => ({ id: p.clave, titulo: p.texto.split(" ")[0]!, valor: (t: ITallasEmpleado) => t.tallas[p.clave], celda: (t: ITallasEmpleado) => t.tallas[p.clave] || <span className='text-destructive'>—</span>, alinear: "centro" as const })),
    { id: "a", titulo: "", alinear: "der", celda: (t) => <BotonIcono etiqueta='Editar tallas' icono={HiOutlinePencilSquare} onClick={() => abrir(t)} /> },
  ];
  const colCargue: Columna<IFilaCargueTallas>[] = [
    { id: "f", titulo: "Fila", valor: (x) => x.fila, alinear: "der" },
    { id: "c", titulo: "Cédula", valor: (x) => x.cedula },
    { id: "n", titulo: "Nombre", valor: (x) => x.nombre ?? "", celda: (x) => x.nombre ?? <span className='text-muted-foreground'>—</span> },
    ...PRENDAS.map((p) => ({ id: p.clave, titulo: p.texto.split(" ")[0]!, valor: (x: IFilaCargueTallas) => x.tallas[p.clave], alinear: "centro" as const })),
    { id: "e", titulo: "Validación", valor: (x) => x.error ?? "OK", celda: (x) => (x.error ? <Pill tono='peligro'>{x.error}</Pill> : <Pill tono='exito'>Válida</Pill>) },
  ];

  return (
    <Pagina eyebrow='Dotación' titulo='Tallas de empleados' descripcion='Asigne las tallas de dotación por empleado o cárguelas desde un archivo plano.' demo>
      <GrillaKpi columnas={3}>
        <Kpi etiqueta='Reciben dotación' valor={num(tallas.filter((t) => t.recibeDotacion).length)} />
        <Kpi etiqueta='Sin tallas completas' valor={num(tallas.filter((t) => t.recibeDotacion && sinTallas(t)).length)} tono='advertencia' />
        <Kpi etiqueta='Empleados activos' valor={num(tallas.length)} />
      </GrillaKpi>
      <Pestanas defecto='asignacion' items={[{ valor: "asignacion", texto: "Asignación de tallas" }, { valor: "cargue", texto: "Cargue de tallas" }]}>
        <PestanaContenido valor='asignacion'>
          <Tarjeta>
            <Tabla columnas={columnas} filas={tallas} clave={(t) => t.empleadoId} buscar='Buscar cédula o nombre' exportar='tallas-empleados' densa />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='cargue'>
          <Tarjeta
            titulo='Subir archivo para almacenamiento de tallas de empleados'
            descripcion={`Columnas: cédula, ${PRENDAS.map((p) => p.texto.toLowerCase()).join(", ")}. La primera fila es el encabezado.`}
            acciones={
              <Boton icono={HiOutlineArrowDownTray} onClick={plantilla}>
                Descargar plantilla
              </Boton>
            }>
            <Formulario columnas={3}>
              <Campo etiqueta='Separador'>
                <Selector value={separador} onChange={(e) => setSeparador(e.target.value as "," | ";")} opciones={[{ valor: ";", texto: "Punto y coma (;)" }, { valor: ",", texto: "Coma (,)" }]} />
              </Campo>
              <Campo etiqueta='Archivo a subir' ayuda={archivo || "CSV o TXT"} className='sm:col-span-2'>
                <Entrada type='file' accept='.csv,.txt' onChange={(e) => void leer(e.target.files?.[0])} />
              </Campo>
            </Formulario>
            {filas.length ? (
              <div className='mt-5 space-y-4'>
                {errores ? <Aviso tono='advertencia'>{errores} filas con errores no se cargarán.</Aviso> : <Aviso tono='exito'>Todas las filas son válidas.</Aviso>}
                <Tabla columnas={colCargue} filas={filas} clave={(x) => x.fila} densa porPagina={20} />
                <div className='flex justify-end'>
                  <Boton variante='primario' icono={HiOutlineArrowUpTray} disabled={filas.length === errores} onClick={cargar}>
                    Cargar {filas.length - errores} filas
                  </Boton>
                </div>
              </div>
            ) : null}
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <PanelLateral
        abierto={panel.abierto}
        alCambiar={panel.alCambiar}
        titulo='Asignación de tallas'
        descripcion={panel.registro ? `${panel.registro.nombre} · ${panel.registro.area}` : ""}
        pie={
          <>
            <Boton onClick={() => panel.alCambiar(false)}>Cancelar</Boton>
            <Boton variante='primario' onClick={guardar}>
              Guardar
            </Boton>
          </>
        }>
        {f ? (
          <div className='space-y-5'>
            <Interruptor etiqueta='Recibe dotación' marcado={f.recibeDotacion} alCambiar={(v) => setF({ ...f, recibeDotacion: v })} />
            {f.recibeDotacion ? (
              <Campo etiqueta='Dotación'>
                <Selector value={f.dotacion} onChange={(e) => setF({ ...f, dotacion: e.target.value })} opciones={dotaciones} />
              </Campo>
            ) : null}
            <Formulario columnas={2}>
              {PRENDAS.map((p) => (
                <Campo key={p.clave} etiqueta={p.texto}>
                  <Entrada value={f.tallas[p.clave]} onChange={(e) => setF({ ...f, tallas: { ...f.tallas, [p.clave]: e.target.value.toUpperCase() } })} />
                </Campo>
              ))}
            </Formulario>
          </div>
        ) : null}
      </PanelLateral>
    </Pagina>
  );
}
