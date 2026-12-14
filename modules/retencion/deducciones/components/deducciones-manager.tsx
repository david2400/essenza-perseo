"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineXMark } from "react-icons/hi2";
import { Boton, Campo, Entrada, Kpi, Pagina, Persona, Pill, Tabla, Tarjeta, cop, pct, type Columna, type Tono } from "@/components/perseo";
import { guardarDeduccionServerAction, resolverDeduccionServerAction } from "@/app/[locale]/(protected)/retencion/deducciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IDeduccionFuncionario } from "../models/deducciones.interface";

const TONO: Record<IDeduccionFuncionario["vobo"], Tono> = { Pendiente: "advertencia", Aprobado: "exito", Rechazado: "peligro" };
const CAMPOS = [
  { id: "interesesVivienda", etiqueta: "Intereses de vivienda", ayuda: "Valor mensual certificado por la entidad financiera." },
  { id: "medicinaPrepagada", etiqueta: "Medicina prepagada", ayuda: "Valor mensual (máx. 16 UVT)." },
  { id: "aportesVoluntarios", etiqueta: "Aportes voluntarios AFC / FPV", ayuda: "Renta exenta, sujeta al tope del 30%." },
] as const;

/** Deducciones y rentas exentas que reporta cada funcionario, con visto bueno de nómina. */
export function DeduccionesManager({ initialData }: { initialData: IDeduccionFuncionario[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [selId, setSelId] = React.useState<number | null>(initialData[0]?.empleadoId ?? null);
  const sel = filas.find((f) => f.empleadoId === selId) ?? null;
  const [borrador, setBorrador] = React.useState(sel);
  React.useEffect(() => setBorrador(sel), [sel]);
  const actualizar = (d: IDeduccionFuncionario) => setFilas((fs) => fs.map((x) => (x.empleadoId === d.empleadoId ? d : x)));

  const guardar = async () => {
    if (!borrador) return;
    const { empleadoId, interesesVivienda, medicinaPrepagada, dependientes, aportesVoluntarios } = borrador;
    const r = await ejecutarAccion(() => guardarDeduccionServerAction({ empleadoId, interesesVivienda, medicinaPrepagada, dependientes, aportesVoluntarios }), "Deducciones guardadas. Quedan pendientes de visto bueno.");
    if (r) actualizar(r);
  };
  const resolver = async (aprobar: boolean) => {
    if (!sel) return;
    const r = await ejecutarAccion(() => resolverDeduccionServerAction(sel.empleadoId, aprobar), aprobar ? "Visto bueno registrado." : "Deducciones rechazadas.");
    if (r) actualizar(r);
  };

  const columnas: Columna<IDeduccionFuncionario>[] = [
    { id: "n", titulo: "Funcionario", valor: (d) => `${d.nombre} ${d.cedula}`, celda: (d) => <Persona nombre={d.nombre} detalle={`CC ${d.cedula}`} /> },
    { id: "p", titulo: "% fijo", valor: (d) => d.porcentajeFijo, celda: (d) => pct(d.porcentajeFijo), alinear: "der" },
    { id: "v", titulo: "VoBo", valor: (d) => d.vobo, celda: (d) => <Pill tono={TONO[d.vobo]}>{d.vobo}</Pill> },
  ];

  return (
    <Pagina eyebrow='Retención en la fuente' titulo='Deducciones y rentas exentas' descripcion='Soportes que el funcionario reporta para disminuir la base de retención.' demo>
      <div className='grid gap-4 xl:grid-cols-[24rem_1fr]'>
        <Tarjeta titulo='Funcionarios'>
          <Tabla columnas={columnas} filas={filas} clave={(d) => d.empleadoId} seleccionada={selId} alSeleccionar={(d) => setSelId(d.empleadoId)} buscar='Buscar funcionario' densa porPagina={12} />
        </Tarjeta>
        {borrador && sel ? (
          <div className='flex flex-col gap-4'>
            <div className='grid gap-3 sm:grid-cols-2'>
              <Kpi etiqueta='Porcentaje fijo procedimiento 2' valor={pct(sel.porcentajeFijo)} detalle='Calculado en junio y diciembre' />
              <Kpi etiqueta='Visto bueno' valor={sel.vobo} tono={TONO[sel.vobo]} />
            </div>
            <div className='grid gap-4 md:grid-cols-2'>
              {CAMPOS.map((c) => (
                <Tarjeta key={c.id} titulo={c.etiqueta} descripcion={c.ayuda}>
                  <Campo etiqueta='Valor mensual'>
                    <Entrada type='number' min={0} step={1000} value={borrador[c.id]} onChange={(e) => setBorrador((b) => b && { ...b, [c.id]: Number(e.target.value) })} />
                  </Campo>
                  <p className='mt-2 text-xs text-muted-foreground'>Actual: {cop(sel[c.id])}</p>
                </Tarjeta>
              ))}
              <Tarjeta titulo='Dependientes' descripcion='10% del ingreso bruto, máx. 32 UVT mensuales.'>
                <Campo etiqueta='Número de dependientes'>
                  <Entrada type='number' min={0} value={borrador.dependientes} onChange={(e) => setBorrador((b) => b && { ...b, dependientes: Number(e.target.value) })} />
                </Campo>
              </Tarjeta>
            </div>
            <div className='flex flex-wrap justify-end gap-2'>
              <Boton onClick={guardar}>Guardar cambios</Boton>
              <Boton variante='peligro' icono={HiOutlineXMark} disabled={sel.vobo !== "Pendiente"} onClick={() => resolver(false)}>
                Rechazar
              </Boton>
              <Boton variante='primario' icono={HiOutlineCheck} disabled={sel.vobo !== "Pendiente"} onClick={() => resolver(true)}>
                Dar VoBo
              </Boton>
            </div>
          </div>
        ) : null}
      </div>
    </Pagina>
  );
}
