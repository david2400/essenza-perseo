"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineArrowUpTray, HiOutlineCheckCircle } from "react-icons/hi2";
import { Aviso, Boton, Campo, Formulario, Pasos, Pill, Selector, Tabla, Tarjeta, cop, type Columna } from "@/components/perseo";
import { cargarPlanoDdnServerAction, validarPlanoDdnServerAction } from "@/app/[locale]/(protected)/nomina/novedades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPlanoDdnFila } from "../models/novedad.interface";

const SEPARADORES = [
  { valor: ";", texto: "Punto y coma ( ; )" },
  { valor: ",", texto: "Coma ( , )" },
  { valor: "|", texto: "Barra ( | )" },
];

/** Plano de descuentos de nómina (DDN): seleccionar archivo → validar → cargar. */
export function PlanoDdn({ alCargar }: { alCargar: () => void }) {
  const [paso, setPaso] = React.useState(0);
  const [origen, setOrigen] = React.useState("Fondo de empleados");
  const [separador, setSeparador] = React.useState(";");
  const [contenido, setContenido] = React.useState("");
  const [archivo, setArchivo] = React.useState("");
  const [filas, setFilas] = React.useState<IPlanoDdnFila[]>([]);
  const ok = filas.filter((f) => f.resultado === "OK");

  const leer = async (f: File | undefined) => {
    if (!f) return;
    setArchivo(f.name);
    setContenido(await f.text());
    setFilas([]);
    setPaso(0);
  };
  const validar = async () => {
    const r = await ejecutarAccion(() => validarPlanoDdnServerAction(contenido, separador));
    if (r) {
      setFilas(r);
      setPaso(1);
    }
  };
  const cargar = async () => {
    const n = await ejecutarAccion(() => cargarPlanoDdnServerAction(filas), `Se cargaron ${ok.length} novedades de ${origen.toLowerCase()}.`);
    if (n !== null) {
      setPaso(2);
      alCargar();
    }
  };
  const plantilla = () => {
    const url = URL.createObjectURL(new Blob([`cedula${separador}concepto${separador}valor${separador}cuotas\n`], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla-ddn.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const columnas: Columna<IPlanoDdnFila>[] = [
    { id: "f", titulo: "Fila", valor: (f) => f.fila, alinear: "der", ancho: "4rem" },
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "n", titulo: "Nombre", valor: (f) => f.nombre },
    { id: "co", titulo: "Concepto", valor: (f) => f.concepto },
    { id: "v", titulo: "Valor", valor: (f) => f.valor, celda: (f) => cop(f.valor), alinear: "der" },
    { id: "cu", titulo: "Cuotas", valor: (f) => f.cuotas, alinear: "der" },
    { id: "r", titulo: "Resultado", valor: (f) => f.resultado, celda: (f) => <Pill tono={f.resultado === "OK" ? "exito" : "peligro"}>{f.resultado}</Pill> },
  ];

  return (
    <div className='flex flex-col gap-4'>
      <Tarjeta titulo='Subir archivo plano de descuento de nómina' acciones={<Pasos pasos={["Seleccionar archivo", "Validar", "Cargar"]} actual={paso} />}>
        <div className='flex flex-col gap-4'>
          <Formulario columnas={3}>
            <Campo etiqueta='Origen del descuento'>
              <Selector value={origen} onChange={(e) => setOrigen(e.target.value)} opciones={["Fondo de empleados", "Puntos de venta", "Libranzas"]} />
            </Campo>
            <Campo etiqueta='Separador'>
              <Selector value={separador} onChange={(e) => setSeparador(e.target.value)} opciones={SEPARADORES} />
            </Campo>
            <Campo etiqueta='Tipo de identificación'>
              <Selector opciones={["CC", "CE", "PPT"]} />
            </Campo>
          </Formulario>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void leer(e.dataTransfer.files[0]);
            }}
            className='focus-within:ring-ring flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/40 px-6 py-8 text-center hover:border-primary/50'>
            <HiOutlineArrowUpTray className='h-7 w-7 text-primary' aria-hidden='true' />
            <span className='text-sm font-medium text-foreground'>{archivo || "Arrastre el archivo plano o haga clic para seleccionarlo"}</span>
            <span className='text-xs text-muted-foreground'>Formato: cédula{separador}concepto{separador}valor{separador}cuotas · .txt o .csv</span>
            <input type='file' accept='.txt,.csv' className='sr-only' onChange={(e) => void leer(e.target.files?.[0])} />
          </label>
          <div className='flex flex-wrap justify-end gap-2'>
            <Boton icono={HiOutlineArrowDownTray} onClick={plantilla}>
              Descargar plantilla
            </Boton>
            <Boton disabled={!contenido} onClick={validar}>
              Validar
            </Boton>
            <Boton variante='primario' icono={HiOutlineCheckCircle} disabled={paso !== 1 || ok.length === 0} onClick={cargar}>
              Cargar {ok.length ? `${ok.length} registros` : ""}
            </Boton>
          </div>
        </div>
      </Tarjeta>
      {filas.length ? (
        <Tarjeta titulo='Previsualización' descripcion={`${filas.length} registros · ${ok.length} válidos · ${filas.length - ok.length} con error · ${cop(ok.reduce((s, f) => s + f.valor, 0))}`}>
          {filas.length - ok.length > 0 ? <Aviso tono='advertencia' className='mb-4'>Las filas con error no se cargan. Corríjalas en el archivo y valide de nuevo.</Aviso> : null}
          <Tabla columnas={columnas} filas={filas} clave={(f) => f.fila} densa exportar='validacion-ddn' />
        </Tarjeta>
      ) : null}
    </div>
  );
}
