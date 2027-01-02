"use client";

import * as React from "react";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, PanelLateral, Pill, SeleccionMultiple, Selector, Tabla, type Columna, type Registro } from "@/components/perseo";
import { asignarPapelConceptoServerAction } from "@/app/[locale]/(protected)/configuracion/conceptos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IPapelConcepto, IPapelesConceptos } from "../models/conceptos.interface";

const numero = (c: Registro) => String(c.numero ?? Number(c.id));

/** Qué concepto usa la nómina de la empresa para cada cosa: salud, prima, cesantías… */
export function PapelesConceptos({ datos, conceptos, alCambiar }: { datos: IPapelesConceptos; conceptos: Registro[]; alCambiar: (d: IPapelesConceptos) => void }) {
  const [papel, setPapel] = React.useState<IPapelConcepto | null>(null);
  const [elegidos, setElegidos] = React.useState<string[]>([]);
  const [ocupado, setOcupado] = React.useState(false);

  const textos = new Map(conceptos.map((c) => [numero(c), `${String(c.id)} · ${String(c.nombre ?? "")}`]));
  const texto = (id: string) => textos.get(id) ?? id;
  const resumen = (p: IPapelConcepto) => p.conceptos.map((c) => texto(String(c))).join(", ");
  // Los inactivos solo se ofrecen si ya están en el papel, para poder quitarlos.
  const opciones = conceptos.filter((c) => c.estado === "A" || papel?.conceptos.includes(Number(numero(c)))).map((c) => ({ valor: numero(c), texto: texto(numero(c)) }));
  const sinConcepto = datos.papeles.filter((p) => datos.faltan.includes(p.clave));

  const abrir = (p: IPapelConcepto) => {
    setPapel(p);
    setElegidos(p.conceptos.map(String));
  };
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!papel) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => asignarPapelConceptoServerAction(papel.clave, elegidos.map(Number)), `Se actualizó «${papel.nombre}».`);
    setOcupado(false);
    if (!r) return;
    alCambiar(r);
    setPapel(null);
  };

  const columnas: Columna<IPapelConcepto>[] = [
    {
      id: "nombre",
      titulo: "Uso en la nómina",
      valor: (p) => p.nombre,
      celda: (p) => (
        <span className='inline-flex flex-wrap items-center gap-2'>
          {p.nombre}
          {p.obligatorio ? (
            <Pill tono={p.conceptos.length ? "neutro" : "peligro"} punto={false}>
              Obligatorio
            </Pill>
          ) : null}
        </span>
      ),
    },
    {
      id: "conceptos",
      titulo: "Concepto",
      valor: resumen,
      celda: (p) => (p.conceptos.length === 0 ? <span className='text-muted-foreground'>Sin concepto</span> : p.conceptos.length > 3 ? <span title={resumen(p)}>{p.conceptos.length} conceptos</span> : resumen(p)),
    },
    {
      id: "_acciones",
      titulo: <span className='sr-only'>Acciones</span>,
      alinear: "der",
      ordenable: false,
      celda: (p) => <BotonIcono icono={HiOutlinePencilSquare} etiqueta={`Cambiar ${p.nombre}`} onClick={() => abrir(p)} />,
    },
  ];

  return (
    <>
      {sinConcepto.length ? (
        <Aviso tono='advertencia' titulo='Faltan conceptos obligatorios' className='mb-3'>
          No se puede calcular la nómina hasta asignar: {sinConcepto.map((p) => p.nombre).join(", ")}.
        </Aviso>
      ) : null}
      <Tabla columnas={columnas} filas={datos.papeles} clave={(p) => p.clave} buscar='Buscar uso o concepto…' porPagina={15} recordar='papeles-conceptos' />
      <PanelLateral
        abierto={papel !== null}
        alCambiar={(v) => !v && setPapel(null)}
        titulo={papel?.nombre ?? ""}
        descripcion='El cambio solo aplica a su empresa y se usa desde el próximo cálculo.'
        pie={
          <>
            <Boton onClick={() => setPapel(null)}>Cancelar</Boton>
            <Boton variante='primario' type='submit' form='form-papel-concepto' disabled={ocupado}>
              Guardar
            </Boton>
          </>
        }>
        <form id='form-papel-concepto' onSubmit={guardar} noValidate>
          <Campo etiqueta={papel?.multiple ? "Conceptos" : "Concepto"} htmlFor='papel-concepto' requerido={papel?.obligatorio}>
            {papel?.multiple ? (
              <SeleccionMultiple id='papel-concepto' buscar opciones={opciones} valor={elegidos} alCambiar={setElegidos} />
            ) : (
              <Selector id='papel-concepto' disabled={ocupado} vacio='Sin concepto' opciones={opciones} value={elegidos[0] ?? ""} onChange={(e) => setElegidos(e.target.value ? [e.target.value] : [])} />
            )}
          </Campo>
        </form>
      </PanelLateral>
    </>
  );
}
