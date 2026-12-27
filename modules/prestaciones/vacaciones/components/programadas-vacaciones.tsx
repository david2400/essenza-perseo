"use client";

import * as React from "react";
import { HiOutlineNoSymbol, HiOutlinePrinter } from "react-icons/hi2";
import { BotonIcono, Confirmar, Persona, Pill, Tabla, Tarjeta, fecha, num, type Columna } from "@/components/perseo";
import { anularVacacionesServerAction, impresionVacacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { VariablesPlantilla } from "@/modules/prestaciones/consultas";
import type { IVacacionSinDisfrutar } from "../models/prestacion.interface";

/** Vacaciones programadas sin disfrutar (pestaña 2 del PHP): anulación (permiso CANCEL) e impresión. */
export function ProgramadasVacaciones({ filas, alCambiar }: { filas: IVacacionSinDisfrutar[] | null; alCambiar: () => void }) {
  const [anular, setAnular] = React.useState<IVacacionSinDisfrutar | null>(null);
  const [plantilla, setPlantilla] = React.useState<Record<string, string> | null>(null);

  const confirmar = async () => {
    const v = anular;
    setAnular(null);
    if (!v?.novedadId) return;
    const r = await ejecutarAccion(() => anularVacacionesServerAction(v.novedadId!));
    if (r) {
      alCambiar();
    }
  };
  const imprimir = async (v: IVacacionSinDisfrutar) => {
    if (!v.novedadVacacionId) return;
    const r = await ejecutarAccion(() => impresionVacacionesServerAction(v.novedadVacacionId!, 1));
    if (r) setPlantilla(r);
  };

  const columnas: Columna<IVacacionSinDisfrutar>[] = [
    { id: "n", titulo: "Funcionario", valor: (v) => `${v.nombre} ${v.cedula}`, celda: (v) => <Persona nombre={v.nombre} detalle={`CC ${v.cedula}`} /> },
    { id: "t", titulo: "Tipo", valor: (v) => v.tipo, celda: (v) => <Pill tono={v.tipo === "MONEY" || /din|pag/i.test(v.tipo) ? "info" : "exito"}>{v.tipo === "MONEY" ? "Pagas" : v.tipo === "DAYS" ? "En días" : v.tipo}</Pill> },
    { id: "ini", titulo: "Ini. disfrute", valor: (v) => v.inicio, celda: (v) => fecha(v.inicio) },
    { id: "fin", titulo: "Fin disfrute", valor: (v) => v.fin, celda: (v) => fecha(v.fin) },
    { id: "pag", titulo: "Días pagos", valor: (v) => v.diasPagos, celda: (v) => num(v.diasPagos), alinear: "der" },
    { id: "dis", titulo: "Días disfrutados", valor: (v) => v.diasDisfrutados, celda: (v) => num(v.diasDisfrutados), alinear: "der" },
    { id: "per", titulo: "Periodo", valor: (v) => v.inicioPeriodo, celda: (v) => `${fecha(v.inicioPeriodo)} – ${fecha(v.finPeriodo)}` },
    {
      id: "acc",
      titulo: "",
      alinear: "der",
      celda: (v) => (
        <div className='flex justify-end gap-1'>
          {v.novedadVacacionId ? <BotonIcono icono={HiOutlinePrinter} etiqueta='Imprimir confirmación' onClick={() => void imprimir(v)} /> : null}
          {v.novedadId ? <BotonIcono icono={HiOutlineNoSymbol} etiqueta='Anular vacaciones' tono='peligro' onClick={() => setAnular(v)} /> : null}
        </div>
      ),
    },
  ];

  return (
    <Tarjeta titulo='Vacaciones programadas sin disfrutar' descripcion='Solo se puede anular la última novedad del funcionario en estado pendiente.' sinPadding>
      <Tabla columnas={columnas} filas={filas ?? []} clave={(v) => `${v.empleadoId}-${v.inicio}-${v.novedadId ?? ""}`} buscar='Buscar funcionario' exportar='vacaciones-programadas' vacio={filas ? "Sin vacaciones programadas." : "Cargando…"} />
      <Confirmar
        abierto={anular !== null}
        alCambiar={(v) => !v && setAnular(null)}
        titulo='Notificación'
        mensaje='¿Desea anular la programación de estas vacaciones?'
        textoAccion='Confirmar'
        variante='peligro'
        alConfirmar={confirmar}
      />
      <VariablesPlantilla titulo='Confirmación de vacaciones' variables={plantilla} alCerrar={() => setPlantilla(null)} />
    </Tarjeta>
  );
}
