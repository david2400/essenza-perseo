"use client";

import * as React from "react";
import { HiOutlineCheck } from "react-icons/hi2";
import { Boton, Casilla, Entrada, Persona, Tabla, Tarjeta, fecha, notificar, num, type Columna } from "@/components/perseo";
import { fechaFinVacacionesServerAction, grabarReintegrosServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ICandidatoReintegro } from "../models/prestacion.interface";

type Ed = { dias: string; fin: string; diasReales: number | null; marcado: boolean };

/**
 * Posibles reintegros (pestaña 3 del PHP): se reducen los días disfrutados (máximo días pagos − 1) y se recalcula
 * la nueva fecha fin desde el mismo inicio.
 */
export function ReintegrosVacaciones({ filas, alCambiar }: { filas: ICandidatoReintegro[] | null; alCambiar: () => void }) {
  const [ed, setEd] = React.useState<Record<number, Ed>>({});
  const [ocupado, setOcupado] = React.useState(false);
  React.useEffect(() => {
    setEd(Object.fromEntries((filas ?? []).map((r) => [r.novedadId, { dias: String(r.diasPagos), fin: r.fin, diasReales: null, marcado: false }])));
  }, [filas]);

  const cambiarDias = async (r: ICandidatoReintegro, v: string) => {
    const dias = Number(v || 0);
    const max = r.diasPagos - 1;
    if (dias > max) {
      notificar(`Maximo ${max} días`, "error");
      return;
    }
    setEd((x) => ({ ...x, [r.novedadId]: { ...x[r.novedadId]!, dias: v, fin: "", diasReales: null } }));
    if (dias <= 0) return;
    const f = await ejecutarAccion(() => fechaFinVacacionesServerAction(r.empleadoId, r.inicio, dias));
    if (f) setEd((x) => ({ ...x, [r.novedadId]: { ...x[r.novedadId]!, fin: f.fechaFin, diasReales: f.dias } }));
  };

  const marcados = (filas ?? []).filter((r) => ed[r.novedadId]?.marcado);
  const grabar = async () => {
    if (marcados.length === 0) return notificar("Debe seleccionar mínimo un registro", "error");
    if (marcados.some((r) => Number(ed[r.novedadId]!.dias) >= r.diasPagos || !ed[r.novedadId]!.fin))
      return notificar("Para que sea un reintegro los días de disfrutes deben ser menor a los días programados", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() => grabarReintegrosServerAction(marcados.map((x) => ({ empleadoId: x.empleadoId, novedadId: x.novedadId, inicio: x.inicio, fin: ed[x.novedadId]!.fin, dias: Number(ed[x.novedadId]!.dias) }))));
    setOcupado(false);
    if (r) {
      notificar(r);
      alCambiar();
    }
  };

  const columnas: Columna<ICandidatoReintegro>[] = [
    { id: "sel", titulo: "", tituloOculto: "Reintegrar", ancho: "2.5rem", celda: (r) => <Casilla aria-label={`Reintegrar ${r.nombre}`} checked={ed[r.novedadId]?.marcado ?? false} onChange={(e) => setEd((x) => ({ ...x, [r.novedadId]: { ...x[r.novedadId]!, marcado: e.target.checked } }))} /> },
    { id: "n", titulo: "Funcionario", valor: (r) => `${r.nombre} ${r.cedula}`, celda: (r) => <Persona nombre={r.nombre} detalle={`CC ${r.cedula}`} /> },
    { id: "ini", titulo: "Ini. disfrute", valor: (r) => r.inicio, celda: (r) => fecha(r.inicio) },
    { id: "fin", titulo: "Fin disfrute", valor: (r) => r.fin, celda: (r) => fecha(r.fin) },
    { id: "pag", titulo: "Días pagos", valor: (r) => r.diasPagos, celda: (r) => num(r.diasPagos), alinear: "der" },
    {
      id: "dias",
      titulo: "Días a disfrutar",
      celda: (r) => <Entrada aria-label={`Días de ${r.nombre}`} type='number' min={1} max={r.diasPagos - 1} title={`Máximo ${r.diasPagos - 1} días`} className='h-8 w-20' value={ed[r.novedadId]?.dias ?? ""} onChange={(e) => void cambiarDias(r, e.target.value)} />,
    },
    { id: "nf", titulo: "Nuevo fin", valor: (r) => ed[r.novedadId]?.fin ?? "", celda: (r) => fecha(ed[r.novedadId]?.fin) },
    { id: "real", titulo: "# Días", valor: (r) => ed[r.novedadId]?.diasReales ?? "", celda: (r) => num(ed[r.novedadId]?.diasReales ?? null), alinear: "der" },
  ];

  return (
    <Tarjeta titulo='Vacaciones posibles para reintegrar' sinPadding acciones={<Boton variante='primario' icono={HiOutlineCheck} onClick={grabar} disabled={ocupado || marcados.length === 0}>Grabar registro ({marcados.length})</Boton>}>
      <Tabla columnas={columnas} filas={filas ?? []} clave={(r) => r.novedadId} buscar='Buscar funcionario' vacio={filas ? "Sin vacaciones para reintegrar." : "Cargando…"} />
    </Tarjeta>
  );
}
