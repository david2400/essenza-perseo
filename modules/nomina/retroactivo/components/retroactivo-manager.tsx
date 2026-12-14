"use client";

import * as React from "react";
import { HiOutlineCheckCircle, HiOutlineEye } from "react-icons/hi2";
import { Boton, CeldaPie, Campo, Confirmar, Entrada, Formulario, Pagina, Pasos, Persona, Selector, Tabla, Tarjeta, cop, type Columna } from "@/components/perseo";
import type { ICatalogos } from "@/server/domains/catalogos/types";
import { aplicarRetroactivoServerAction, previsualizarRetroactivoServerAction } from "@/app/[locale]/(protected)/nomina/retroactivo/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IRetroactivoFila, IRetroactivoForm } from "../models/retroactivo.interface";

/** Ajuste de salario y retroactivo: definir → revisar funcionarios → aplicar. */
export function RetroactivoManager({ catalogos }: { catalogos: ICatalogos }) {
  const [form, setForm] = React.useState<IRetroactivoForm>({ tipo: "porcentaje", valor: 9.28, desde: "2026-01-01" });
  const [filas, setFilas] = React.useState<IRetroactivoFila[] | null>(null);
  const [paso, setPaso] = React.useState(0);
  const [confirmar, setConfirmar] = React.useState(false);
  const set = <K extends keyof IRetroactivoForm>(k: K, v: IRetroactivoForm[K]) => (setForm((f) => ({ ...f, [k]: v })), setPaso(0), setFilas(null));

  const revisar = async () => {
    const r = await ejecutarAccion(() => previsualizarRetroactivoServerAction(form));
    if (r) {
      setFilas(r);
      setPaso(1);
    }
  };
  const aplicar = async () => {
    const n = await ejecutarAccion(() => aplicarRetroactivoServerAction(form));
    if (n !== null) setPaso(2);
  };

  const columnas: Columna<IRetroactivoFila>[] = [
    { id: "n", titulo: "Funcionario", valor: (f) => `${f.nombre} ${f.cedula}`, celda: (f) => <Persona nombre={f.nombre} detalle={f.cargo} />, fija: true },
    { id: "c", titulo: "Cédula", valor: (f) => f.cedula },
    { id: "a", titulo: "Salario anterior", valor: (f) => f.salarioAnterior, celda: (f) => cop(f.salarioAnterior), alinear: "der" },
    { id: "s", titulo: "Salario nuevo", valor: (f) => f.salarioNuevo, celda: (f) => cop(f.salarioNuevo), alinear: "der" },
    { id: "m", titulo: "Meses", valor: (f) => f.meses, alinear: "der" },
    { id: "r", titulo: "Retroactivo", valor: (f) => f.retroactivo, celda: (f) => <span className='font-semibold'>{cop(f.retroactivo)}</span>, alinear: "der" },
  ];

  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Ajuste y retroactivo' descripcion='Incremento salarial con retroactivo desde una fecha. Los conceptos de retroactivo se toman de las equivalencias.' demo>
      <Tarjeta titulo='Ajuste de salario' acciones={<Pasos pasos={["Definir ajuste", "Revisar funcionarios", "Aplicar"]} actual={paso} />}>
        <div className='flex flex-col gap-4'>
          <Formulario columnas={4}>
            <Campo etiqueta='Tipo de ajuste'>
              <Selector value={form.tipo} onChange={(e) => set("tipo", e.target.value as IRetroactivoForm["tipo"])} opciones={[{ valor: "porcentaje", texto: "% de incremento" }, { valor: "valor", texto: "Valor fijo" }]} />
            </Campo>
            <Campo etiqueta={form.tipo === "porcentaje" ? "Porcentaje (%)" : "Valor"} requerido>
              <Entrada type='number' min={0} step={form.tipo === "porcentaje" ? 0.01 : 1000} value={form.valor} onChange={(e) => set("valor", Number(e.target.value))} />
            </Campo>
            <Campo etiqueta='Aplica desde' requerido>
              <Entrada type='date' value={form.desde} onChange={(e) => set("desde", e.target.value)} />
            </Campo>
            <Campo etiqueta='Unidad'>
              <Selector value={form.unidad ?? ""} onChange={(e) => set("unidad", e.target.value || undefined)} opciones={catalogos.unidades} vacio='Todas' />
            </Campo>
            <Campo etiqueta='Tipo de contrato'>
              <Selector value={form.tipoContrato ?? ""} onChange={(e) => set("tipoContrato", e.target.value || undefined)} opciones={catalogos.tiposContrato} vacio='Todos' />
            </Campo>
          </Formulario>
          <div className='flex justify-end gap-2'>
            <Boton icono={HiOutlineEye} onClick={revisar}>
              Revisar funcionarios
            </Boton>
            <Boton variante='primario' icono={HiOutlineCheckCircle} disabled={paso !== 1} onClick={() => setConfirmar(true)}>
              Aplicar ajuste
            </Boton>
          </div>
        </div>
      </Tarjeta>
      {filas ? (
        <Tarjeta titulo='Detalle por funcionario' descripcion={`${filas.length} funcionarios`}>
          <Tabla
            columnas={columnas}
            filas={filas}
            clave={(f) => f.empleadoId}
            buscar='Buscar funcionario'
            exportar='retroactivo'
            densa
            pie={
              <tr>
                <CeldaPie colSpan={5}>Total retroactivo</CeldaPie>
                <CeldaPie alinear='der'>{cop(filas.reduce((s, f) => s + f.retroactivo, 0))}</CeldaPie>
              </tr>
            }
          />
        </Tarjeta>
      ) : null}
      <Confirmar
        abierto={confirmar}
        alCambiar={setConfirmar}
        titulo='Aplicar ajuste salarial'
        mensaje={`Se actualizará el salario de ${filas?.length ?? 0} funcionarios y se generarán las novedades de retroactivo.`}
        textoAccion='Aplicar'
        alConfirmar={aplicar}
      />
    </Pagina>
  );
}
