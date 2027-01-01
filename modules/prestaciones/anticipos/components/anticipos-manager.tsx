"use client";

import * as React from "react";
import { HiOutlineBanknotes, HiOutlineCheck, HiOutlineDocumentText, HiOutlinePrinter, HiOutlineTrash, HiOutlineWallet } from "react-icons/hi2";
import { AreaTexto, Aviso, Boton, BotonIcono, Campo, Confirmar, Datos, Entrada, GrillaKpi, Kpi, Pagina, Selector, Tabla, Tarjeta, cop, fecha, notificar, type Columna } from "@/components/perseo";
import { anularAnticipoServerAction, cesantiasEmpleadoServerAction, impresionAnticipoServerAction, memorandoAnticipoServerAction, registrarAnticipoServerAction } from "@/app/[locale]/(protected)/prestaciones/anticipos/actions";
import { camposFaltantes, ejecutarAccion } from "@/modules/shared/utils/feedback";
import { VariablesPlantilla } from "@/modules/prestaciones/consultas";
import type { IAnticipoCesantias, ICotizacionAnticipo, IEmpleadoAnticipo, IMotivoAnticipo } from "../models/prestacion.interface";

const etiqueta = (e: IEmpleadoAnticipo) => `${e.cedula} · ${e.nombre}`;

/**
 * Intereses a pagar del PHP (keyup de #cesantias): valor × (días × 12 / 360) / 100; si retira todo lo disponible
 * se suman los intereses anteriores; si los intereses del periodo no son positivos se toman esos.
 */
export function interesesAnticipo(valor: number, q: ICotizacionAnticipo) {
  let interes = (valor * ((q.dias * 12) / 360)) / 100;
  if (valor === q.cesantiasDisponible) interes += q.interesesAnterior;
  if (q.interesesPeriodo <= 0) interes = q.interesesPeriodo;
  return Math.round(interes);
}

/** Anticipos de cesantías (CesantiasYPrimas::anticiposCesantias del PHP). */
export function AnticiposManager({ demo = true, motivos, empleados }: { demo?: boolean; motivos: IMotivoAnticipo[]; empleados: IEmpleadoAnticipo[] }) {
  const [texto, setTexto] = React.useState("");
  const [empleado, setEmpleado] = React.useState<IEmpleadoAnticipo | null>(null);
  const [datos, setDatos] = React.useState<{ cotizacion: ICotizacionAnticipo; anticipos: IAnticipoCesantias[] } | null>(null);
  const [cargando, setCargando] = React.useState(false);
  const [anular, setAnular] = React.useState<IAnticipoCesantias | null>(null);
  const VACIO = { fechaSolicitud: "", fechaPago: "", motivoId: "", valor: "", embargoCesantias: "", embargoIntereses: "", observacion: "", memorando: "" };
  const [form, setForm] = React.useState(VACIO);
  const [plantilla, setPlantilla] = React.useState<{ titulo: string; variables: Record<string, string> } | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const cargar = React.useCallback(async (e: IEmpleadoAnticipo | null) => {
    setDatos(null);
    if (!e) return;
    setCargando(true);
    setDatos(await ejecutarAccion(() => cesantiasEmpleadoServerAction(e.id)));
    setCargando(false);
  }, []);

  const elegir = (v: string) => {
    setTexto(v);
    const e = empleados.find((x) => etiqueta(x) === v || x.cedula === v.trim()) ?? null;
    if (e?.id !== empleado?.id) {
      setErrores({});
      setEmpleado(e);
      void cargar(e);
    }
  };

  const [errores, setErrores] = React.useState<Partial<Record<"fechaSolicitud" | "fechaPago" | "motivoId" | "valor" | "memorando", string>>>({});
  const q = datos?.cotizacion ?? null;
  const motivo = motivos.find((m) => String(m.id) === form.motivoId) ?? null;
  const valor = Number(form.valor || 0);
  const intereses = q && valor > 0 ? interesesAnticipo(valor, q) : 0;
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const guardar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!empleado || !q) return;
    const faltan = camposFaltantes({ fechaSolicitud: ["Fecha de solicitud", !!form.fechaSolicitud], fechaPago: ["Fecha de pago", !!form.fechaPago], motivoId: ["Motivo del anticipo", !!form.motivoId], valor: ["Valor anticipo", !!form.valor] });
    setErrores(faltan ?? {});
    if (faltan) return;
    if (valor > q.cesantiasDisponible) return notificar(`El valor solicitado no puede ser mayor al disponible (${cop(q.cesantiasDisponible)})`, "error");
    if (motivo?.contrapartida && !form.memorando.trim()) {
      setErrores({ memorando: "Campo obligatorio." });
      return notificar("Debe tener memorando", "error");
    }
    setOcupado(true);
    const r = await ejecutarAccion(
      () =>
        registrarAnticipoServerAction(empleado.id, {
          motivoId: Number(form.motivoId),
          fechaSolicitud: form.fechaSolicitud,
          fechaPago: form.fechaPago,
          cesantias: valor,
          intereses,
          embargoCesantias: Number(form.embargoCesantias || 0),
          embargoIntereses: Number(form.embargoIntereses || 0),
          observacion: form.observacion.trim(),
          memorando: motivo?.contrapartida ? form.memorando.trim() : "",
        }),
      "Anticipo registrado.",
    );
    setOcupado(false);
    if (r !== null) {
      setForm(VACIO);
      void cargar(empleado);
    }
  };

  // cargarMemo del PHP: exige fecha de solicitud, motivo y valor.
  const cargarMemorando = async () => {
    if (!empleado || !motivo) return;
    if (!form.fechaSolicitud || !form.valor) return notificar("Ingrese la fecha de solicitud, el motivo y el valor", "error");
    const v = await ejecutarAccion(() => memorandoAnticipoServerAction(empleado.id, motivo.nombre, valor));
    if (v) setPlantilla({ titulo: "Memorando del anticipo", variables: v });
  };

  const imprimir = async (a: IAnticipoCesantias) => {
    if (!empleado) return;
    const v = await ejecutarAccion(() => impresionAnticipoServerAction(empleado.id, a.id));
    if (v) setPlantilla({ titulo: `Liquidación del anticipo del ${fecha(a.fechaSolicitud)}`, variables: v });
  };

  const confirmarAnulacion = async () => {
    const a = anular;
    setAnular(null);
    if (!a || !empleado) return;
    const r = await ejecutarAccion(() => anularAnticipoServerAction(empleado.id, a.id), "Anticipo anulado.");
    if (r) void cargar(empleado);
  };

  const columnas: Columna<IAnticipoCesantias>[] = [
    { id: "sol", titulo: "Fecha sol.", valor: (a) => a.fechaSolicitud, celda: (a) => fecha(a.fechaSolicitud) },
    { id: "desde", titulo: "Desde", valor: (a) => a.desde, celda: (a) => fecha(a.desde) },
    { id: "hasta", titulo: "Hasta", valor: (a) => a.hasta, celda: (a) => fecha(a.hasta) },
    { id: "mot", titulo: "Motivo", valor: (a) => motivos.find((m) => m.id === a.motivo)?.nombre ?? a.motivo },
    { id: "base", titulo: "Salario base", valor: (a) => a.salarioBase, celda: (a) => cop(a.salarioBase), alinear: "der" },
    { id: "ces", titulo: "Cesantías", valor: (a) => a.cesantias, celda: (a) => cop(a.cesantias), alinear: "der" },
    { id: "sol2", titulo: "Valor sol.", valor: (a) => a.cesantiasPagadas, celda: (a) => <span className='font-semibold'>{cop(a.cesantiasPagadas)}</span>, alinear: "der" },
    { id: "int", titulo: "Intereses", valor: (a) => a.interesesPagados, celda: (a) => cop(a.interesesPagados), alinear: "der" },
    { id: "crea", titulo: "Crea", valor: (a) => a.creadoPor },
    { id: "acc", titulo: "", alinear: "der", celda: (a) => (
        <div className='flex justify-end gap-1'>
          <BotonIcono icono={HiOutlinePrinter} etiqueta='Imprimir anticipo' onClick={() => void imprimir(a)} />
          <BotonIcono icono={HiOutlineTrash} etiqueta='Anular anticipo' tono='peligro' onClick={() => setAnular(a)} />
        </div>
      ),
    },
  ];

  return (
    <Pagina eyebrow='Prestaciones' titulo='Anticipos de cesantías' descripcion='Liquidación disponible al corte de la última nómina y retiro parcial de cesantías.' demo={demo}>
      <Tarjeta titulo='Funcionario'>
        <Entrada list='anticipos-empleados' placeholder='Cédula o nombre' value={texto} onChange={(e) => elegir(e.target.value)} className='max-w-xl' aria-label='Buscar funcionario' />
        <datalist id='anticipos-empleados'>
          {empleados.map((e) => (
            <option key={e.id} value={etiqueta(e)} />
          ))}
        </datalist>
        {cargando ? <p className='mt-3 text-sm text-muted-foreground'>Liquidando cesantías…</p> : null}
      </Tarjeta>

      {!empleado && !cargando ? (
        <Aviso tono='info' icono={HiOutlineWallet} titulo='Seleccione un funcionario'>
          Busque por cédula o nombre para ver sus cesantías disponibles y sus anticipos.
        </Aviso>
      ) : null}

      {q && datos ? (
        <>
          <GrillaKpi columnas={4}>
            <Kpi etiqueta='Saldo anterior de cesantías' valor={cop(q.cesantiasAnterior)} icono={HiOutlineBanknotes} />
            <Kpi etiqueta='Saldo anterior de intereses' valor={cop(q.interesesAnterior)} />
            <Kpi etiqueta='Cesantías disponibles' valor={cop(q.cesantiasDisponible)} tono='exito' icono={HiOutlineWallet} />
            <Kpi etiqueta='Intereses disponibles' valor={cop(q.interesesDisponible)} tono='exito' />
          </GrillaKpi>

          <div className='grid gap-4 xl:grid-cols-[1fr_26rem]'>
            <Tarjeta titulo='Anticipos' descripcion={`${datos.anticipos.length} anticipo(s) activos`} sinPadding>
              <Tabla columnas={columnas} filas={datos.anticipos} clave={(a) => a.id} exportar='anticipos-cesantias' vacio='El funcionario no tiene anticipos.' />
            </Tarjeta>

            <form onSubmit={guardar}>
              <Tarjeta titulo='Nuevo anticipo'>
                <Datos
                  columnas={2}
                  items={[
                    { etiqueta: "Desde", valor: fecha(q.desde) },
                    { etiqueta: "Hasta", valor: fecha(q.hasta) },
                    { etiqueta: "Días", valor: q.dias + (q.diasSancion ? ` (${q.diasSancion} de sanción)` : "") },
                    { etiqueta: "Salario base", valor: cop(q.salarioBase) },
                  ]}
                />
                <div className='mt-4 grid gap-4 sm:grid-cols-2'>
                  <Campo etiqueta='Fecha de solicitud' requerido error={errores.fechaSolicitud} htmlFor='an-sol'>
                    <Entrada id='an-sol' type='date' value={form.fechaSolicitud} onChange={(e) => set("fechaSolicitud", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Fecha de pago' requerido error={errores.fechaPago} htmlFor='an-pago'>
                    <Entrada id='an-pago' type='date' value={form.fechaPago} onChange={(e) => set("fechaPago", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Motivo del anticipo' requerido error={errores.motivoId} htmlFor='an-mot' className='sm:col-span-2'>
                    <Selector
                      id='an-mot'
                      vacio='Seleccione el motivo'
                      value={form.motivoId}
                      onChange={(e) => set("motivoId", e.target.value)}
                      opciones={motivos.map((m) => ({ valor: String(m.id), texto: m.contrapartida ? `(Contrapartida) ${m.nombre}` : m.nombre }))}
                    />
                  </Campo>
                  <Campo etiqueta='Valor anticipo' requerido error={errores.valor} htmlFor='an-val' ayuda={`Disponible ${cop(q.cesantiasDisponible)}`}>
                    <Entrada id='an-val' type='number' min={0} max={q.cesantiasDisponible} value={form.valor} onChange={(e) => set("valor", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Intereses a pagar' htmlFor='an-int'>
                    <Entrada id='an-int' readOnly value={cop(intereses)} />
                  </Campo>
                  <Campo etiqueta='Embargo cesantías' htmlFor='an-emc'>
                    <Entrada id='an-emc' type='number' min={0} value={form.embargoCesantias} onChange={(e) => set("embargoCesantias", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Embargo intereses' htmlFor='an-emi'>
                    <Entrada id='an-emi' type='number' min={0} value={form.embargoIntereses} onChange={(e) => set("embargoIntereses", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Observación' htmlFor='an-obs' className='sm:col-span-2'>
                    <AreaTexto id='an-obs' value={form.observacion} onChange={(e) => set("observacion", e.target.value)} />
                  </Campo>
                  {motivo?.contrapartida ? (
                    <div className='space-y-2 sm:col-span-2'>
                      <Boton variante='secundario' icono={HiOutlineDocumentText} onClick={() => void cargarMemorando()}>
                        Cargar memorando
                      </Boton>
                      <Campo etiqueta='Memorando' requerido error={errores.memorando} htmlFor='an-memo' ayuda='Obligatorio en los motivos con contrapartida'>
                        <AreaTexto id='an-memo' rows={6} value={form.memorando} onChange={(e) => set("memorando", e.target.value)} />
                      </Campo>
                    </div>
                  ) : null}
                </div>
                <div className='mt-4 flex justify-end'>
                  <Boton variante='primario' type='submit' icono={HiOutlineCheck} disabled={ocupado}>
                    Guardar
                  </Boton>
                </div>
              </Tarjeta>
            </form>
          </div>
        </>
      ) : null}

      <VariablesPlantilla titulo={plantilla?.titulo ?? ""} variables={plantilla?.variables ?? null} alCerrar={() => setPlantilla(null)} />
      <Confirmar
        abierto={anular !== null}
        alCambiar={(v) => !v && setAnular(null)}
        titulo='Anular anticipo'
        mensaje={anular ? `Se anulará el anticipo del ${fecha(anular.fechaSolicitud)} por ${cop(anular.cesantiasPagadas)} y sus novedades.` : ""}
        textoAccion='Anular'
        variante='peligro'
        alConfirmar={confirmarAnulacion}
      />
    </Pagina>
  );
}
