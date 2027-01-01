"use client";

import * as React from "react";
import { HiOutlineArrowDownTray, HiOutlineArrowUpTray, HiOutlineCheckCircle } from "react-icons/hi2";
import { Aviso, Boton, Campo, Entrada, Formulario, Pasos, Pill, Selector, Tabla, Tarjeta, cop, hoyColombia, type Columna } from "@/components/perseo";
import { planoDescuentosServerAction } from "@/app/[locale]/(protected)/nomina/novedades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IConceptoNovedad, IPlanoFila } from "../models/novedad.interface";

const SEPARADORES = [
  { valor: ";", texto: "Punto y coma ( ; )" },
  { valor: ",", texto: "Coma ( , )" },
];

/** Plano de descuentos de nómina (DDN), un concepto por archivo: seleccionar, validar y cargar. */
export function PlanoDdn({ conceptos, alCargar }: { conceptos: IConceptoNovedad[]; alCargar: () => void }) {
  const descuentos = conceptos.filter((c) => c.clase === "DDN");
  const [conceptoId, setConceptoId] = React.useState("");
  const [fechaInicial, setFechaInicial] = React.useState(hoyColombia);
  const [afectaEn, setAfectaEn] = React.useState("N");
  const [llave, setLlave] = React.useState("document");
  const [frecuencia, setFrecuencia] = React.useState("q");
  const [separador, setSeparador] = React.useState(";");
  const [contenido, setContenido] = React.useState("");
  const [archivo, setArchivo] = React.useState("");
  const [filas, setFilas] = React.useState<IPlanoFila[]>([]);
  const [paso, setPaso] = React.useState(0);
  const [ocupado, setOcupado] = React.useState(false);
  const concepto = descuentos.find((c) => String(c.id) === conceptoId);
  const ok = filas.filter((f) => !f.error);
  const columnasPlano = [llave === "document" ? "cedula" : "codigo", "valor", ...(concepto?.conFactura ? ["factura"] : [])];

  /** Un cambio en los datos obliga a validar otra vez. */
  const cambiar = (fn: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    fn(e.target.value);
    setFilas([]);
    setPaso(0);
  };
  const leer = async (f: File | undefined) => {
    if (!f) return;
    setArchivo(f.name);
    setContenido(await f.text());
    setFilas([]);
    setPaso(0);
  };
  const enviar = async (cargar: boolean) => {
    setOcupado(true);
    const r = await ejecutarAccion(() =>
      planoDescuentosServerAction({ conceptoId: Number(conceptoId), fechaInicial, afectaEn, llave: llave === "code" ? "code" : "document", mensual: frecuencia === "m", separador, contenido }, cargar),
      cargar ? `Se cargaron ${ok.length} descuentos.` : undefined,
    );
    setOcupado(false);
    if (!r) return;
    setFilas(r);
    setPaso(cargar ? 2 : 1);
    if (cargar) {
      setContenido("");
      setArchivo("");
      alCargar();
    }
  };
  const plantilla = () => {
    const url = URL.createObjectURL(new Blob([`${columnasPlano.join(separador)}\n`], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla-ddn.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const columnas: Columna<IPlanoFila>[] = [
    { id: "f", titulo: "Fila", valor: (f) => f.fila, alinear: "der", ancho: "4rem" },
    { id: "c", titulo: llave === "document" ? "Cédula" : "Código", valor: (f) => f.llave },
    { id: "n", titulo: "Nombre", valor: (f) => f.nombre },
    { id: "v", titulo: "Valor", valor: (f) => f.valor, celda: (f) => cop(f.valor), alinear: "der" },
    { id: "q", titulo: "Cuota", valor: (f) => f.cuota ?? "", celda: (f) => (f.cuota === null ? "" : cop(f.cuota)), alinear: "der" },
    { id: "cu", titulo: "Cuotas", valor: (f) => f.cuotas ?? "", alinear: "der" },
    { id: "r", titulo: "Resultado", valor: (f) => f.error ?? f.aviso ?? "OK", celda: (f) => <Pill tono={f.error ? "peligro" : f.aviso ? "advertencia" : "exito"}>{f.error ?? f.aviso ?? "OK"}</Pill> },
  ];

  return (
    <div className='flex flex-col gap-4'>
      <Tarjeta titulo='Subir archivo plano de descuento de nómina' acciones={<Pasos pasos={["Seleccionar archivo", "Validar", "Cargar"]} actual={paso} />}>
        <div className='flex flex-col gap-4'>
          <Formulario columnas={3}>
            <Campo etiqueta='Concepto' requerido>
              <Selector value={conceptoId} onChange={cambiar(setConceptoId)} vacio='Seleccione…' opciones={descuentos.map((c) => ({ valor: String(c.id), texto: `${c.codigo} · ${c.nombre}` }))} />
            </Campo>
            <Campo etiqueta='Fecha del descuento' requerido>
              <Entrada type='date' value={fechaInicial} onChange={cambiar(setFechaInicial)} />
            </Campo>
            <Campo etiqueta='Afecta en'>
              <Selector value={afectaEn} onChange={cambiar(setAfectaEn)} opciones={[{ valor: "N", texto: "Nómina" }, { valor: "P", texto: "Prima" }, { valor: "NP", texto: "Nómina y prima" }]} />
            </Campo>
            <Campo etiqueta='Identificación en el archivo'>
              <Selector value={llave} onChange={cambiar(setLlave)} opciones={[{ valor: "document", texto: "Cédula" }, { valor: "code", texto: "Código de nómina" }]} />
            </Campo>
            <Campo etiqueta='Frecuencia' ayuda='Mensual divide el valor en dos cuotas a quienes se les paga por quincena.'>
              <Selector value={frecuencia} onChange={cambiar(setFrecuencia)} opciones={[{ valor: "q", texto: "Quincenal" }, { valor: "m", texto: "Mensual" }]} />
            </Campo>
            <Campo etiqueta='Separador'>
              <Selector value={separador} onChange={cambiar(setSeparador)} opciones={SEPARADORES} />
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
            <span className='text-xs text-muted-foreground'>Formato: {columnasPlano.join(separador)} · .csv</span>
            <input type='file' accept='.csv' className='sr-only' onChange={(e) => void leer(e.target.files?.[0])} />
          </label>
          <div className='flex flex-wrap justify-end gap-2'>
            <Boton icono={HiOutlineArrowDownTray} onClick={plantilla}>
              Descargar plantilla
            </Boton>
            <Boton disabled={!contenido || !concepto || !fechaInicial || ocupado} onClick={() => void enviar(false)}>
              Validar
            </Boton>
            <Boton variante='primario' icono={HiOutlineCheckCircle} disabled={paso !== 1 || ok.length === 0 || ocupado} onClick={() => void enviar(true)}>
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
