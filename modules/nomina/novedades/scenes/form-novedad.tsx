"use client";

import * as React from "react";
import { HiOutlineCheck } from "react-icons/hi2";
import { AreaTexto, Aviso, Boton, Campo, Casilla, Confirmar, Entrada, Formulario, Pill, Seccion, Selector, Tarjeta, fecha, hoyColombia } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoNovedad } from "@/server/domains/gestion-humana/empleados/lista";
import { finLicenciaServerAction, guardarNovedadServerAction, previsualizarNovedadServerAction, prorrogablesServerAction } from "@/app/[locale]/(protected)/nomina/novedades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorEmpleado } from "../../shared";
import type { IConceptoNovedad, IEmbargo, IFrecuencia, INovedadDatos, INovedadDetalle, INovedadNomina } from "../models/novedad.interface";

const FORMAS = [
  { valor: "T", texto: "Total, sin importar la fecha" },
  { valor: "P", texto: "Proporcional, según la fecha" },
];
const BANDERAS: [keyof IEmbargo, string][] = [
  ["descuentaSalario", "Restar el salario mínimo a la base"],
  ["incluyePrestaciones", "Restar la seguridad social a la base"],
  ["afectaPrima", "Afecta prima"],
  ["afectaCesantias", "Afecta cesantías"],
  ["afectaVacaciones", "Afecta vacaciones"],
  ["afectaPrimaSemestral", "Afecta bonificación semestral"],
  ["afectaPrimaVacaciones", "Afecta bonificación de vacaciones"],
  ["afectaPrimaAntiguedad", "Afecta bonificación de antigüedad"],
  ["soloPrima", "Solo en prima"],
  ["soloCesantias", "Solo en cesantías"],
];

const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const numero = (f: FormData, k: string) => (texto(f, k) === "" ? null : Number(texto(f, k)));

function leerEmbargo(f: FormData): IEmbargo {
  const banderas = Object.fromEntries(BANDERAS.map(([k]) => [k, f.get(k) !== null]));
  return {
    tipoIdDemandante: texto(f, "tipoIdDemandante"),
    idDemandante: texto(f, "idDemandante"),
    nombresDemandante: texto(f, "nombresDemandante"),
    apellidosDemandante: texto(f, "apellidosDemandante"),
    cuentaJudicial: texto(f, "cuentaJudicial"),
    cuentaAhorros: texto(f, "cuentaAhorros"),
    oficinaOrigen: texto(f, "oficinaOrigen"),
    oficinaDestino: texto(f, "oficinaDestino"),
    expediente: texto(f, "expediente"),
    proceso: texto(f, "proceso"),
    tipo: Number(texto(f, "tipo")),
    ...banderas,
  } as IEmbargo;
}

/** Formulario de novedades: los campos cambian según el tipo de concepto, como en el sistema anterior. */
export function FormNovedad({
  empleados,
  conceptos,
  frecuencias,
  edicion,
  alTerminar,
}: {
  empleados: Pick<IEmpleado, CampoNovedad>[];
  conceptos: IConceptoNovedad[];
  frecuencias: IFrecuencia[];
  edicion: INovedadDetalle | null;
  /** `guardada` en false: se canceló la edición. */
  alTerminar: (guardada: boolean) => void;
}) {
  const d = edicion?.datos;
  const [empleadoId, setEmpleadoId] = React.useState(d ? String(d.empleadoId) : "");
  const [conceptoId, setConceptoId] = React.useState(d ? String(d.conceptoId) : "");
  const [inicio, setInicio] = React.useState(() => d?.fechaInicial ?? hoyColombia());
  const [fin, setFin] = React.useState(d?.fechaFinal ?? "");
  const [porPorcentaje, setPorPorcentaje] = React.useState(Boolean(d?.porcentaje));
  const [modalidad, setModalidad] = React.useState(d?.modalidad ?? "U");
  const [total, setTotal] = React.useState(d?.valor ? String(d.valor) : "");
  const [cuota, setCuota] = React.useState(d?.cuota ? String(d.cuota) : "");
  const [indefinido, setIndefinido] = React.useState(d?.indefinido ?? false);
  const [tipoIc, setTipoIc] = React.useState("1");
  const [prorroga, setProrroga] = React.useState(false);
  const [prorrogables, setProrrogables] = React.useState<INovedadNomina[]>([]);
  const [guardando, setGuardando] = React.useState(false);
  const [porConfirmar, setPorConfirmar] = React.useState<{ datos: INovedadDatos; avisos: string[] } | null>(null);
  const [resultado, setResultado] = React.useState<string[]>([]);
  const [intento, setIntento] = React.useState(0);
  const concepto = conceptos.find((c) => String(c.id) === conceptoId);
  const empleado = empleados.find((e) => String(e.id) === empleadoId);
  const clase = concepto?.clase;
  const cuotas = Number(total) > 0 && Number(cuota) > 0 ? Math.ceil(Number(total) / Number(cuota)) : 0;

  React.useEffect(() => {
    if (clase !== "IC" || !prorroga || !empleadoId || !inicio) return setProrrogables([]);
    let vigente = true;
    void ejecutarAccion(() => prorrogablesServerAction(Number(empleadoId), inicio)).then((r) => vigente && setProrrogables(r ?? []));
    return () => {
      vigente = false;
    };
  }, [clase, prorroga, empleadoId, inicio]);

  const calcularLicencia = async () => {
    const r = await ejecutarAccion(() => finLicenciaServerAction(Number(empleadoId), inicio));
    if (r) setFin(r);
  };

  const leer = (f: FormData): INovedadDatos => {
    const base: INovedadDatos = { empleadoId: Number(empleadoId), conceptoId: Number(conceptoId), fechaInicial: inicio, fechaFinal: fin || null, documento: texto(f, "documento"), observacion: texto(f, "observacion") };
    if (clase === "EMB") return { ...base, porcentaje: porPorcentaje ? numero(f, "descuento") : null, valor: porPorcentaje ? null : numero(f, "descuento"), tope: numero(f, "tope"), formaDescuento: texto(f, "formaDescuento"), embargo: leerEmbargo(f) };
    if (clase === "OI" || clase === "OID") return { ...base, fechaFinal: modalidad === "DF" ? fin : null, valor: Number(total), modalidad, cuotas: modalidad === "DC" ? numero(f, "cuotas") : null, frecuencia: numero(f, "frecuencia") };
    if (clase === "DDN")
      return {
        ...base,
        fechaFinal: null,
        porcentaje: porPorcentaje ? numero(f, "descuento") : null,
        valor: porPorcentaje ? null : Number(total),
        cuota: porPorcentaje ? null : Number(cuota),
        cuotas: porPorcentaje || indefinido ? null : cuotas,
        indefinido,
        afectaEn: texto(f, "afectaEn"),
        frecuencia: numero(f, "frecuencia"),
        formaDescuento: texto(f, "formaDescuento"),
      };
    if (clase === "IC")
      return {
        ...base,
        tipoIncapacidad: Number(tipoIc),
        horaInicial: texto(f, "horaInicial"),
        diagnostico: texto(f, "diagnostico"),
        tarjetaProfesional: texto(f, "tarjetaProfesional"),
        accidenteTransito: f.get("accidenteTransito") !== null,
        fechaAccidente: tipoIc === "2" && !prorroga ? texto(f, "fechaAccidente") : null,
        prorrogaDe: prorroga ? numero(f, "prorrogaDe") : null,
      };
    return base;
  };

  const guardar = async (datos: INovedadDatos) => {
    setGuardando(true);
    const avisos = await ejecutarAccion(() => guardarNovedadServerAction(datos, edicion?.novedad.id ?? null), edicion ? "Novedad actualizada." : "Novedad registrada.");
    setGuardando(false);
    if (!avisos) return;
    setResultado(avisos);
    if (!edicion) {
      setConceptoId("");
      setFin("");
      setTotal("");
      setCuota("");
      setProrroga(false);
      setIntento((i) => i + 1);
    }
    alTerminar(true);
  };

  const enviar = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!empleado || !concepto || guardando) return;
    const datos = leer(new FormData(ev.currentTarget));
    setResultado([]);
    setGuardando(true);
    const avisos = await ejecutarAccion(() => previsualizarNovedadServerAction(datos, edicion?.novedad.id ?? null));
    setGuardando(false);
    if (!avisos) return;
    if (avisos.length) setPorConfirmar({ datos, avisos });
    else await guardar(datos);
  };

  const campoInicio = (
    <Campo etiqueta='Fecha inicial' requerido>
      <Entrada type='date' value={inicio} onChange={(e) => setInicio(e.target.value)} required />
    </Campo>
  );
  const campoFin = (requerido: boolean) => (
    <Campo etiqueta='Fecha final' requerido={requerido}>
      <Entrada type='date' value={fin} min={inicio} onChange={(e) => setFin(e.target.value)} required={requerido} />
    </Campo>
  );
  const campoDocumento = (etiqueta = "Nro. documento") => (
    <Campo etiqueta={etiqueta}>
      <Entrada name='documento' maxLength={20} defaultValue={d?.documento} />
    </Campo>
  );
  const campoObservacion = (requerido = false) => (
    <Campo etiqueta='Observación' requerido={requerido} className='sm:col-span-full'>
      <AreaTexto name='observacion' rows={2} maxLength={1000} defaultValue={d?.observacion} required={requerido} />
    </Campo>
  );
  const campoFrecuencia = (
    <Campo etiqueta='Frecuencia'>
      <Selector name='frecuencia' defaultValue={String(d?.frecuencia ?? frecuencias[0]?.id ?? "")} opciones={frecuencias.map((f) => ({ valor: String(f.id), texto: f.nombre }))} />
    </Campo>
  );
  const campoForma = (
    <Campo etiqueta='Forma de descuento'>
      <Selector name='formaDescuento' defaultValue={d?.formaDescuento || "T"} opciones={FORMAS} />
    </Campo>
  );
  const campoMetodo = (
    <Campo etiqueta='Descontar por'>
      <Selector value={porPorcentaje ? "%" : "$"} onChange={(e) => setPorPorcentaje(e.target.value === "%")} opciones={[{ valor: "$", texto: "Valor" }, { valor: "%", texto: "Porcentaje" }]} />
    </Campo>
  );
  const campoTexto = (nombre: keyof IEmbargo, etiqueta: string, min: number, max: number, soloNumeros = false, inicial = "") => (
    <Campo etiqueta={etiqueta} requerido>
      <Entrada name={nombre} defaultValue={d?.embargo ? String(d.embargo[nombre]) : inicial} minLength={min} maxLength={max} pattern={soloNumeros ? "[0-9]*" : undefined} title={soloNumeros ? "Solo números" : undefined} inputMode={soloNumeros ? "numeric" : undefined} required />
    </Campo>
  );

  return (
    <div className='flex flex-col gap-4'>
      {resultado.length ? (
        <Aviso tono='advertencia' titulo='La novedad se guardó. Tenga en cuenta:'>
          <ul className='list-disc pl-4'>
            {resultado.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Aviso>
      ) : null}
      {edicion ? (
        <Tarjeta titulo='Empleado'>
          <p className='text-sm text-foreground'>
            {edicion.novedad.nombre} · {edicion.novedad.cedula}
          </p>
        </Tarjeta>
      ) : (
        <SelectorEmpleado empleados={empleados} valor={empleadoId} alCambiar={setEmpleadoId} />
      )}
      <form onSubmit={(e) => void enviar(e)}>
        <Tarjeta
          titulo={edicion ? `Editar novedad ${edicion.novedad.id}` : "Novedad"}
          descripcion={concepto ? `${concepto.tipo} · ${concepto.codigo}` : "Seleccione el concepto para ver los campos que requiere."}
          acciones={
            <div className='flex gap-2'>
              {edicion ? <Boton onClick={() => alTerminar(false)}>Cancelar</Boton> : null}
              <Boton type='submit' variante='primario' icono={HiOutlineCheck} disabled={!empleado || !concepto || guardando}>
                Guardar novedad
              </Boton>
            </div>
          }>
          <div className='flex flex-col gap-6' key={`${conceptoId}-${intento}`}>
            <Formulario columnas={2}>
              <Campo etiqueta='Concepto' requerido ayuda='Las vacaciones se registran en Prestaciones, Vacaciones.'>
                <Selector
                  value={conceptoId}
                  onChange={(e) => {
                    setConceptoId(e.target.value);
                    setProrroga(false);
                  }}
                  vacio='Seleccione…'
                  opciones={conceptos.filter((c) => !edicion || c.clase === edicion.novedad.clase).map((c) => ({ valor: String(c.id), texto: `${c.tipo} · ${c.codigo} · ${c.nombre}` }))}
                />
              </Campo>
              {concepto ? (
                <div className='flex items-end pb-2'>
                  <Pill tono={concepto.tipo === "Devengo" ? "exito" : "peligro"}>{concepto.tipo}</Pill>
                </div>
              ) : null}
            </Formulario>

            {clase === "OI" || clase === "OID" ? (
              <Formulario>
                {campoInicio}
                <Campo etiqueta='Valor' requerido>
                  <Entrada type='number' min={1} step='any' value={total} onChange={(e) => setTotal(e.target.value)} required />
                </Campo>
                <Campo etiqueta='Modalidad de pago' requerido>
                  <Selector value={modalidad} onChange={(e) => setModalidad(e.target.value)} opciones={[{ valor: "U", texto: "Único pago" }, { valor: "I", texto: "Indefinido" }, { valor: "DF", texto: "Hasta una fecha" }, { valor: "DC", texto: "Por número de cuotas" }]} />
                </Campo>
                {modalidad === "DF" ? campoFin(true) : null}
                {modalidad === "DC" ? (
                  <Campo etiqueta='Número de cuotas' requerido>
                    <Entrada name='cuotas' type='number' min={1} defaultValue={d?.cuotas ?? undefined} required />
                  </Campo>
                ) : null}
                {campoFrecuencia}
                {campoDocumento()}
                {campoObservacion()}
              </Formulario>
            ) : null}

            {clase === "DDN" ? (
              <Formulario>
                {campoInicio}
                {campoMetodo}
                {porPorcentaje ? (
                  <Campo etiqueta='Porcentaje' requerido>
                    <Entrada name='descuento' type='number' min={0.01} max={100} step={0.01} defaultValue={d?.porcentaje ?? undefined} required />
                  </Campo>
                ) : (
                  <>
                    <Campo etiqueta='Total' requerido>
                      <Entrada type='number' min={1} step={1} value={total} onChange={(e) => setTotal(e.target.value)} required />
                    </Campo>
                    <Campo etiqueta='Valor de la cuota' requerido error={Number(cuota) > Number(total) ? "La cuota debe ser menor o igual al total." : undefined}>
                      <Entrada type='number' min={1} step={1} value={cuota} onChange={(e) => setCuota(e.target.value)} required />
                    </Campo>
                    <Campo etiqueta='Número de cuotas' ayuda='Total dividido en la cuota'>
                      <Entrada value={indefinido ? "Indefinidas" : cuotas || ""} readOnly />
                    </Campo>
                    <div className='flex items-end pb-2'>
                      <Casilla etiqueta='Descuento indefinido' checked={indefinido} onChange={(e) => setIndefinido(e.target.checked)} />
                    </div>
                  </>
                )}
                <Campo etiqueta='Afecta en'>
                  <Selector name='afectaEn' defaultValue={d?.afectaEn || "N"} opciones={[{ valor: "N", texto: "Nómina" }, { valor: "P", texto: "Prima" }, { valor: "NP", texto: "Nómina y prima" }]} />
                </Campo>
                {campoFrecuencia}
                {campoForma}
                {campoDocumento()}
                {campoObservacion()}
              </Formulario>
            ) : null}

            {clase === "NR" || clase === "LR" || clase === "LMA" ? (
              <Formulario>
                {campoInicio}
                {campoFin(true)}
                {clase === "LMA" ? (
                  <div className='flex items-end'>
                    <Boton disabled={!empleado || !inicio} onClick={() => void calcularLicencia()}>
                      Calcular fecha final
                    </Boton>
                  </div>
                ) : null}
                {campoDocumento()}
                {campoObservacion()}
              </Formulario>
            ) : null}

            {clase === "IC" ? (
              <Formulario>
                <div className='sm:col-span-full'>
                  <Casilla etiqueta='Es prórroga de otra incapacidad' checked={prorroga} onChange={(e) => setProrroga(e.target.checked)} />
                </div>
                {prorroga ? (
                  <Campo etiqueta='Incapacidad que se prorroga' requerido className='sm:col-span-full' ayuda='Aparecen las que terminan antes de la fecha inicial y no tienen prórroga.'>
                    <Selector name='prorrogaDe' vacio='Seleccione…' required opciones={prorrogables.map((n) => ({ valor: String(n.id), texto: `No. ${n.id} · ${fecha(n.fechaInicial)} a ${fecha(n.fechaFinal ?? "")} · ${n.documento || "sin documento"}` }))} />
                  </Campo>
                ) : (
                  <Campo etiqueta='Tipo de incapacidad' requerido>
                    <Selector value={tipoIc} onChange={(e) => setTipoIc(e.target.value)} opciones={[{ valor: "1", texto: "Enfermedad o accidente" }, { valor: "2", texto: "Profesional" }]} />
                  </Campo>
                )}
                {campoInicio}
                <Campo etiqueta='Hora de inicio' requerido>
                  <Entrada name='horaInicial' type='time' required />
                </Campo>
                {campoFin(true)}
                {tipoIc === "2" && !prorroga ? (
                  <Campo etiqueta='Fecha del accidente' requerido>
                    <Entrada name='fechaAccidente' type='date' max={fin || undefined} required />
                  </Campo>
                ) : null}
                {campoDocumento("Nro. incapacidad")}
                <Campo etiqueta='Diagnóstico' requerido>
                  <Entrada name='diagnostico' maxLength={100} placeholder='Código o descripción' required />
                </Campo>
                <Campo etiqueta='Tarjeta profesional del médico' requerido>
                  <Entrada name='tarjetaProfesional' maxLength={100} required />
                </Campo>
                <Campo etiqueta='EPS'>
                  <Entrada value={empleado?.eps ?? ""} readOnly />
                </Campo>
                <Campo etiqueta='ARL'>
                  <Entrada value={empleado?.arl ?? ""} readOnly />
                </Campo>
                <div className='flex items-end pb-2'>
                  <Casilla name='accidenteTransito' etiqueta='Accidente de tránsito' />
                </div>
                {campoObservacion(true)}
              </Formulario>
            ) : null}

            {clase === "EMB" ? (
              <>
                <Seccion titulo='Demandante'>
                  <Formulario columnas={4}>
                    <Campo etiqueta='Tipo identificación' requerido>
                      <Selector name='tipoIdDemandante' defaultValue={d?.embargo?.tipoIdDemandante || "3"} opciones={[{ valor: "3", texto: "NIT" }, { valor: "1", texto: "Cédula de ciudadanía" }]} />
                    </Campo>
                    {campoTexto("idDemandante", "NIT / Cédula", 4, 11, true)}
                    {campoTexto("nombresDemandante", "Nombres", 3, 20)}
                    {campoTexto("apellidosDemandante", "Apellidos", 3, 20)}
                  </Formulario>
                </Seccion>
                <Seccion titulo='Juzgado y consignación'>
                  <Formulario>
                    <Campo etiqueta='Tipo de embargo' requerido>
                      <Selector name='tipo' defaultValue={String(d?.embargo?.tipo ?? 1)} opciones={[{ valor: "1", texto: "Alimentos" }, { valor: "2", texto: "Juzgado" }, { valor: "3", texto: "Fondo o cooperativa" }, { valor: "4", texto: "Prestaciones sociales" }]} />
                    </Campo>
                    {campoTexto("cuentaJudicial", "Cuenta judicial", 3, 12, true)}
                    {campoTexto("cuentaAhorros", "Cuenta de ahorros", 3, 12, true)}
                    {campoTexto("oficinaOrigen", "Oficina origen", 4, 4, false, "0030")}
                    {campoTexto("oficinaDestino", "Oficina destino", 4, 4)}
                    {campoTexto("expediente", "Número del expediente", 3, 10)}
                    {campoTexto("proceso", "Número del proceso", 3, 23)}
                  </Formulario>
                </Seccion>
                <Seccion titulo='Descuento'>
                  <Formulario>
                    {campoInicio}
                    {campoFin(false)}
                    {campoMetodo}
                    <Campo etiqueta={porPorcentaje ? "Porcentaje" : "Valor por periodo"} requerido>
                      <Entrada key={porPorcentaje ? "p" : "v"} name='descuento' type='number' min={0.01} max={porPorcentaje ? 100 : undefined} step={0.01} defaultValue={(porPorcentaje ? d?.porcentaje : d?.valor) ?? undefined} required />
                    </Campo>
                    <Campo etiqueta='Tope máximo'>
                      <Entrada name='tope' type='number' min={0} step={1} defaultValue={d?.tope ?? undefined} />
                    </Campo>
                    {campoForma}
                    <div className='flex flex-wrap gap-x-6 gap-y-2 sm:col-span-full'>
                      {BANDERAS.map(([k, etiqueta]) => (
                        <Casilla key={k} name={k} etiqueta={etiqueta} defaultChecked={Boolean(d?.embargo?.[k])} />
                      ))}
                    </div>
                    {campoObservacion()}
                  </Formulario>
                </Seccion>
              </>
            ) : null}
          </div>
        </Tarjeta>
      </form>
      <Confirmar
        abierto={porConfirmar !== null}
        alCambiar={(v) => !v && setPorConfirmar(null)}
        titulo='Antes de guardar'
        mensaje={
          <ul className='list-disc pl-4'>
            {porConfirmar?.avisos.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        }
        textoAccion='Guardar de todos modos'
        alConfirmar={async () => {
          if (porConfirmar) await guardar(porConfirmar.datos);
        }}
      />
    </div>
  );
}
