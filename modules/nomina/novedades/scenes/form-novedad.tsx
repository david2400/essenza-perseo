"use client";

import * as React from "react";
import { HiOutlineCheck } from "react-icons/hi2";
import { cn } from "@repo/ui/utils";
import { AreaTexto, Aviso, Boton, Campo, Casilla, Entrada, Formulario, Pestanas, Pill, Selector, Seccion, Tarjeta, cop, fecha } from "@/components/perseo";
import type { IEmpleado } from "@/server/domains/gestion-humana/empleados/types";
import type { CampoNovedad } from "@/server/domains/gestion-humana/empleados/lista";
import { guardarNovedadServerAction } from "@/app/[locale]/(protected)/nomina/novedades/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { SelectorEmpleado, esHabil, finDiasHabiles, sumarDias, FESTIVOS } from "../../shared";
import type { IConceptoNomina, INovedad } from "../models/novedad.interface";

const HOY = "2026-12-14";
const CIE10 = ["J06.9 Infección aguda vías respiratorias", "M54.5 Lumbago no especificado", "A09 Diarrea y gastroenteritis", "K29.7 Gastritis", "S93.4 Esguince de tobillo", "O80 Parto único espontáneo", "R51 Cefalea"];

/** Formulario de ingreso de novedades: los campos cambian según la clase del concepto. */
export function FormNovedad({ empleados, conceptos, alGuardar }: { empleados: Pick<IEmpleado, CampoNovedad>[]; conceptos: IConceptoNomina[]; alGuardar: (n: INovedad) => void }) {
  const [empleadoId, setEmpleadoId] = React.useState("");
  const [conceptoId, setConceptoId] = React.useState("");
  const [inicio, setInicio] = React.useState(HOY);
  const [dias, setDias] = React.useState(1);
  const [clase, setClase] = React.useState("Nueva");
  const [metodo, setMetodo] = React.useState("porcentaje");
  const [guardando, setGuardando] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const concepto = conceptos.find((c) => c.id === conceptoId);
  const empleado = empleados.find((e) => String(e.id) === empleadoId);
  const finCalendario = dias > 0 ? sumarDias(inicio, dias - 1) : inicio;
  const finHabil = finDiasHabiles(inicio, dias);

  const guardar = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!empleado || !concepto) return;
    const f = new FormData(ev.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const detalle: Record<string, string | number | boolean> = {};
    f.forEach((val, k) => {
      if (k.startsWith("d_")) detalle[k.slice(2)] = String(val);
    });
    setGuardando(true);
    const r = await ejecutarAccion(
      () =>
        guardarNovedadServerAction({
          empleadoId: empleado.id,
          conceptoId: concepto.id,
          fechaInicial: inicio,
          fechaFinal: concepto.clase === "incapacidad" || concepto.clase === "general" ? finCalendario : concepto.clase === "vacaciones" ? finHabil : null,
          cantidad: concepto.clase === "valor" ? Number(v("cuotas") || 1) : concepto.clase === "horas" ? Number(v("cantidad")) : dias,
          valor: concepto.clase === "valor" ? Number(v("valor")) : undefined,
          documento: v("documento"),
          observacion: v("observacion"),
          detalle,
        }),
      "Novedad registrada.",
    );
    setGuardando(false);
    if (r) {
      alGuardar(r);
      formRef.current?.reset();
      setConceptoId("");
    }
  };

  const camposDias = (
    <>
      <Campo etiqueta='Fecha inicial' requerido>
        <Entrada type='date' value={inicio} onChange={(e) => setInicio(e.target.value)} required />
      </Campo>
      <Campo etiqueta={concepto?.clase === "vacaciones" ? "Días hábiles" : "Días"} requerido>
        <Entrada type='number' min={1} value={dias} onChange={(e) => setDias(Number(e.target.value))} required />
      </Campo>
      <Campo etiqueta='Fecha final' ayuda='Calculada'>
        <Entrada value={fecha(concepto?.clase === "vacaciones" ? finHabil : finCalendario)} readOnly />
      </Campo>
    </>
  );

  return (
    <div className='flex flex-col gap-4'>
      <SelectorEmpleado empleados={empleados} valor={empleadoId} alCambiar={setEmpleadoId} />
      <form ref={formRef} onSubmit={guardar}>
        <Tarjeta
          titulo='Novedad'
          descripcion={concepto ? `${concepto.tipo} · ${concepto.abreviado}` : "Seleccione el concepto para ver los campos que requiere."}
          acciones={
            <Boton type='submit' variante='primario' icono={HiOutlineCheck} disabled={!empleado || !concepto || guardando}>
              Guardar novedad
            </Boton>
          }>
          <div className='flex flex-col gap-6'>
            <Formulario columnas={2}>
              <Campo etiqueta='Concepto' requerido>
                <Selector
                  value={conceptoId}
                  onChange={(e) => setConceptoId(e.target.value)}
                  vacio='Seleccione…'
                  opciones={conceptos.map((c) => ({ valor: c.id, texto: `${c.tipo} · ${c.id} · ${c.nombre}` }))}
                />
              </Campo>
              {concepto ? (
                <div className='flex items-end pb-2'>
                  <Pill tono={concepto.tipo === "Devengo" ? "exito" : "peligro"}>{concepto.tipo}</Pill>
                </div>
              ) : null}
            </Formulario>

            {concepto?.clase === "horas" ? (
              <Formulario>
                <Campo etiqueta='Fecha' requerido>
                  <Entrada type='date' value={inicio} onChange={(e) => setInicio(e.target.value)} required />
                </Campo>
                <Campo etiqueta='Hora inicial'>
                  <Entrada name='d_horaInicial' type='time' />
                </Campo>
                <Campo etiqueta='Cantidad de horas' requerido>
                  <Entrada name='cantidad' type='number' min={0.5} step={0.5} required />
                </Campo>
                <Campo etiqueta='Observación' className='lg:col-span-3'>
                  <AreaTexto name='observacion' rows={2} />
                </Campo>
              </Formulario>
            ) : null}

            {concepto?.clase === "valor" ? (
              <Formulario>
                <Campo etiqueta='Fecha' requerido>
                  <Entrada type='date' value={inicio} onChange={(e) => setInicio(e.target.value)} required />
                </Campo>
                <Campo etiqueta='Valor' requerido>
                  <Entrada name='valor' type='number' min={1} step={100} required />
                </Campo>
                <Campo etiqueta='Cuotas'>
                  <Entrada name='cuotas' type='number' min={1} defaultValue={1} />
                </Campo>
                <Campo etiqueta='Nro. documento'>
                  <Entrada name='documento' />
                </Campo>
                <Campo etiqueta='Observación' className='lg:col-span-2'>
                  <Entrada name='observacion' />
                </Campo>
              </Formulario>
            ) : null}

            {concepto?.clase === "general" ? (
              <Formulario>
                {camposDias}
                <Campo etiqueta='Observación' className='lg:col-span-3'>
                  <AreaTexto name='observacion' rows={2} />
                </Campo>
              </Formulario>
            ) : null}

            {concepto?.clase === "incapacidad" ? (
              <>
                <div className='flex flex-col gap-2'>
                  <span className='text-sm font-medium text-foreground'>Clase de incapacidad</span>
                  <Pestanas variante='segmentos' valor={clase} alCambiar={setClase} items={["Transitoria", "Nueva", "Prórroga"].map((x) => ({ valor: x, texto: x }))}>
                    <span />
                  </Pestanas>
                  <input type='hidden' name='d_clase' value={clase} />
                </div>
                <Formulario>
                  {clase === "Prórroga" ? (
                    <Campo etiqueta='IC principal' requerido>
                      <Entrada name='d_icPrincipal' placeholder='Número de la incapacidad inicial' required />
                    </Campo>
                  ) : null}
                  {camposDias}
                  <Campo etiqueta='Nro. incapacidad' requerido>
                    <Entrada name='documento' required />
                  </Campo>
                  <Campo etiqueta='Diagnóstico CIE-10' requerido className='lg:col-span-2'>
                    <Entrada name='d_diagnostico' list='cie10' placeholder='Código o descripción' required />
                  </Campo>
                  <datalist id='cie10'>
                    {CIE10.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  <Campo etiqueta='Entidad'>
                    <Entrada value={concepto.abreviado === "INCLAB" ? (empleado?.arl ?? "") : (empleado?.eps ?? "")} readOnly />
                  </Campo>
                  <Campo etiqueta='Observación' className='lg:col-span-3'>
                    <AreaTexto name='observacion' rows={2} />
                  </Campo>
                </Formulario>
              </>
            ) : null}

            {concepto?.clase === "embargo" ? (
              <>
                <Seccion titulo='Demandante'>
                  <Formulario columnas={4}>
                    <Campo etiqueta='Tipo identificación' requerido>
                      <Selector name='d_tipoIdDemandante' opciones={["CC", "NIT", "CE"]} />
                    </Campo>
                    <Campo etiqueta='NIT / Cédula' requerido>
                      <Entrada name='d_idDemandante' required />
                    </Campo>
                    <Campo etiqueta='Nombres' requerido>
                      <Entrada name='d_nombresDemandante' required />
                    </Campo>
                    <Campo etiqueta='Apellidos'>
                      <Entrada name='d_apellidosDemandante' />
                    </Campo>
                  </Formulario>
                </Seccion>
                <Seccion titulo='Juzgado'>
                  <Formulario>
                    <Campo etiqueta='Banco' requerido>
                      <Selector name='d_banco' opciones={["Banco Agrario"]} />
                    </Campo>
                    <Campo etiqueta='Cuenta judicial' requerido>
                      <Entrada name='d_cuentaJudicial' required />
                    </Campo>
                    <Campo etiqueta='Oficina origen'>
                      <Entrada name='d_oficinaOrigen' />
                    </Campo>
                    <Campo etiqueta='Oficina destino'>
                      <Entrada name='d_oficinaDestino' />
                    </Campo>
                    <Campo etiqueta='Número del expediente'>
                      <Entrada name='d_expediente' />
                    </Campo>
                    <Campo etiqueta='Número del proceso' requerido>
                      <Entrada name='documento' required />
                    </Campo>
                  </Formulario>
                </Seccion>
                <Seccion titulo='Descuento'>
                  <Formulario>
                    <Campo etiqueta='Fecha inicial' requerido>
                      <Entrada type='date' value={inicio} onChange={(e) => setInicio(e.target.value)} required />
                    </Campo>
                    <Campo etiqueta='Método de descuento'>
                      <Selector name='d_metodo' value={metodo} onChange={(e) => setMetodo(e.target.value)} opciones={[{ valor: "porcentaje", texto: "Porcentaje" }, { valor: "valor", texto: "Valor fijo" }]} />
                    </Campo>
                    <Campo etiqueta={metodo === "porcentaje" ? "% de descuento" : "Valor por periodo"} requerido>
                      <Entrada name='d_descuento' type='number' min={0} step={metodo === "porcentaje" ? 0.01 : 100} required />
                    </Campo>
                    <Campo etiqueta='Tope máximo'>
                      <Entrada name='d_tope' type='number' min={0} step={1000} />
                    </Campo>
                    <div className='flex flex-wrap items-end gap-4 lg:col-span-2'>
                      <span className='w-full text-sm font-medium text-foreground'>Afecta en</span>
                      {["Salario", "Prima", "Cesantías", "Vacaciones"].map((x) => (
                        <Casilla key={x} name={`d_afecta${x}`} etiqueta={x} defaultChecked={x === "Salario"} />
                      ))}
                    </div>
                  </Formulario>
                </Seccion>
              </>
            ) : null}

            {concepto?.clase === "vacaciones" ? (
              <div className='grid gap-4 lg:grid-cols-[1fr_18rem]'>
                <div className='flex flex-col gap-4'>
                  <Formulario>
                    {camposDias}
                    <Campo etiqueta='Días en dinero'>
                      <Entrada name='d_diasDinero' type='number' min={0} defaultValue={0} />
                    </Campo>
                    <Campo etiqueta='Observación' className='lg:col-span-2'>
                      <Entrada name='observacion' />
                    </Campo>
                  </Formulario>
                  {empleado ? (
                    <Aviso tono='info' titulo='Base para vacaciones'>
                      Salario base {cop(empleado.salario)}. El promedio de lo variable lo calcula perseo_java al liquidar.
                    </Aviso>
                  ) : null}
                </div>
                <CalendarioDisfrute desde={inicio} hasta={finHabil} />
              </div>
            ) : null}
          </div>
        </Tarjeta>
      </form>
    </div>
  );
}

/** Mes del inicio del disfrute: marca días de disfrute, fines de semana y festivos. */
function CalendarioDisfrute({ desde, hasta }: { desde: string; hasta: string }) {
  if (!desde) return null;
  const [a, m] = desde.split("-").map(Number) as [number, number];
  const primero = `${a}-${String(m).padStart(2, "0")}-01`;
  const offset = (new Date(`${primero}T00:00:00Z`).getUTCDay() + 6) % 7;
  const n = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return (
    <div className='rounded-lg border border-border p-3'>
      <p className='mb-2 text-sm font-medium text-foreground'>{new Date(`${primero}T00:00:00Z`).toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: "UTC" })}</p>
      <div className='grid grid-cols-7 gap-1 text-center text-xs'>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <span key={i} className='text-muted-foreground'>
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: n }, (_, i) => {
          const iso = sumarDias(primero, i);
          const en = hasta && iso >= desde && iso <= hasta;
          return (
            <span
              key={iso}
              title={FESTIVOS.has(iso) ? "Festivo" : undefined}
              className={cn(
                "grid h-7 place-items-center rounded tabular-nums",
                en && esHabil(iso) && "bg-primary text-primary-foreground",
                en && !esHabil(iso) && "bg-muted",
                FESTIVOS.has(iso) && "font-semibold text-destructive",
              )}>
              {i + 1}
            </span>
          );
        })}
      </div>
      <p className='mt-2 text-xs text-muted-foreground'>Festivos en rojo; los fines de semana y festivos no cuentan como días hábiles.</p>
    </div>
  );
}
