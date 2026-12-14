"use client";

import * as React from "react";
import { Boton, Campo, Datos, Entrada, Formulario, Pagina, Persona, Pill, Selector, Tabla, Tarjeta, cop, fecha, type Columna, type Tono } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import { registrarAnticipoServerAction, saldoCesantiasServerAction } from "@/app/[locale]/(protected)/prestaciones/anticipos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorEmpleado } from "@/modules/nomina/shared";
import type { IAnticipo, ISaldoCesantias } from "../models/prestacion.interface";

const TONO: Record<IAnticipo["estado"], Tono> = { Solicitado: "advertencia", Aprobado: "info", Pagado: "exito" };

/** Anticipos de cesantías: saldos del funcionario, solicitud y histórico. */
export function AnticiposManager({ initialData, empleados }: { initialData: IAnticipo[]; empleados: IEmpleado[] }) {
  const [filas, setFilas] = React.useState(initialData);
  const [empleadoId, setEmpleadoId] = React.useState("");
  const [saldo, setSaldo] = React.useState<ISaldoCesantias | null>(null);
  const formRef = React.useRef<HTMLFormElement>(null);

  const elegir = async (id: string) => {
    setEmpleadoId(id);
    setSaldo(null);
    if (id) setSaldo(await ejecutarAccion(() => saldoCesantiasServerAction(Number(id))));
  };
  const registrar = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "");
    const r = await ejecutarAccion(
      () => registrarAnticipoServerAction({ empleadoId: Number(empleadoId), fechaSolicitud: v("fechaSolicitud"), fechaPago: v("fechaPago"), motivo: v("motivo"), valor: Number(v("valor")), intereses: Number(v("intereses") || 0) }),
      "Anticipo registrado.",
    );
    if (r) {
      setFilas((fs) => [r, ...fs]);
      formRef.current?.reset();
      void elegir(empleadoId);
    }
  };

  const columnas: Columna<IAnticipo>[] = [
    { id: "n", titulo: "Funcionario", valor: (a) => `${a.nombre} ${a.cedula}`, celda: (a) => <Persona nombre={a.nombre} detalle={`CC ${a.cedula}`} /> },
    { id: "s", titulo: "Solicitud", valor: (a) => a.fechaSolicitud, celda: (a) => fecha(a.fechaSolicitud) },
    { id: "p", titulo: "Pago", valor: (a) => a.fechaPago, celda: (a) => fecha(a.fechaPago) },
    { id: "m", titulo: "Motivo", valor: (a) => a.motivo },
    { id: "v", titulo: "Valor", valor: (a) => a.valor, celda: (a) => cop(a.valor), alinear: "der" },
    { id: "e", titulo: "Estado", valor: (a) => a.estado, celda: (a) => <Pill tono={TONO[a.estado]}>{a.estado}</Pill> },
  ];

  return (
    <Pagina eyebrow='Prestaciones sociales' titulo='Anticipos de cesantías' descripcion='Anticipos para vivienda o educación descontados del saldo de cesantías del funcionario.' demo>
      <SelectorEmpleado empleados={empleados} valor={empleadoId} alCambiar={(v) => void elegir(v)} titulo='Funcionario' />
      {saldo ? (
        <div className='grid gap-4 lg:grid-cols-2'>
          <Tarjeta titulo='Saldos'>
            <Datos
              columnas={2}
              items={[
                { etiqueta: "Saldo anterior cesantías", valor: cop(saldo.saldoAnteriorCesantias) },
                { etiqueta: "Saldo anterior intereses", valor: cop(saldo.saldoAnteriorIntereses) },
                { etiqueta: "Cesantías del periodo", valor: cop(saldo.cesantiasPeriodo) },
                { etiqueta: "Intereses del periodo", valor: cop(saldo.interesesPeriodo) },
                { etiqueta: "Anticipos aprobados", valor: cop(saldo.anticipos) },
                { etiqueta: "Total disponible", valor: <span className='text-lg text-primary'>{cop(saldo.disponible)}</span> },
              ]}
            />
          </Tarjeta>
          <Tarjeta titulo='Solicitud de anticipo'>
            <form ref={formRef} onSubmit={registrar}>
              <Formulario columnas={2}>
                <Campo etiqueta='Fecha de solicitud' requerido>
                  <Entrada name='fechaSolicitud' type='date' defaultValue='2026-12-14' required />
                </Campo>
                <Campo etiqueta='Fecha de pago' requerido>
                  <Entrada name='fechaPago' type='date' required />
                </Campo>
                <Campo etiqueta='Motivo del anticipo' requerido>
                  <Selector name='motivo' opciones={["Vivienda", "Educación", "Educación superior de hijos"]} required />
                </Campo>
                <Campo etiqueta='Valor del anticipo' requerido ayuda={`Máximo ${cop(saldo.disponible)}`}>
                  <Entrada name='valor' type='number' min={1} max={saldo.disponible} step={1000} required />
                </Campo>
                <Campo etiqueta='Intereses a pagar'>
                  <Entrada name='intereses' type='number' min={0} step={1000} defaultValue={0} />
                </Campo>
              </Formulario>
              <div className='mt-4 flex justify-end'>
                <Boton type='submit' variante='primario'>
                  Registrar anticipo
                </Boton>
              </div>
            </form>
          </Tarjeta>
        </div>
      ) : null}
      <Tarjeta titulo='Anticipos registrados'>
        <Tabla columnas={columnas} filas={empleadoId ? filas.filter((a) => String(a.empleadoId) === empleadoId) : filas} clave={(a) => a.id} buscar='Buscar funcionario' exportar='anticipos-cesantias' />
      </Tarjeta>
    </Pagina>
  );
}
