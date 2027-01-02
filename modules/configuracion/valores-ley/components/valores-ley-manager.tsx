"use client";

import * as React from "react";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Aviso, Boton, BotonIcono, Campo, Entrada, Formulario, MESES, Pagina, PestanaContenido, Pestanas, Selector, Tarjeta, fecha } from "@/components/perseo";
import {
  festivosNacionalesServerAction,
  guardarFestivosServerAction,
  guardarSolidaridadServerAction,
  guardarValoresLeyServerAction,
  valoresLeyServerAction,
} from "@/app/[locale]/(protected)/configuracion/valores-ley/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IFestivo, ITramoSolidaridad, IValoresLey, IValorLey } from "../models/valores-ley.interface";

const nombreMes = (mes: string) => `${MESES[Number(mes.slice(5, 7)) - 1]?.toLowerCase()} de ${mes.slice(0, 4)}`;
const SUFIJO = { $: " ($)", "%": " (%)", días: "", hora: "", redondeo: " ($)" } as const;
/** Más nombres que estos no se leen de corrido: se dice cuántos son y se marcan en el formulario. */
const MAX_NOMBRES = 6;
const mostrar = (v: IValorLey, valor: string) => {
  if (v.unidad === "$" || v.unidad === "redondeo") return `$ ${Number(valor).toLocaleString("es-CO")}`;
  return v.unidad === "%" ? `${valor} %` : valor;
};
const iguales = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Valores de ley, solidaridad pensional y festivos propios de la empresa. */
export function ValoresLeyManager({ demo = true, inicial, festivosIniciales }: { demo?: boolean; inicial: IValoresLey; festivosIniciales: IFestivo[] }) {
  const [datos, setDatos] = React.useState(inicial);
  const [festivos, setFestivos] = React.useState(festivosIniciales);
  const [borrador, setBorrador] = React.useState<Record<string, string>>({});
  const [tramos, setTramos] = React.useState<ITramoSolidaridad[] | null>(null);
  const [dias, setDias] = React.useState<IFestivo[] | null>(null);
  const [ocupado, setOcupado] = React.useState(false);

  const anio = Number(datos.mes.slice(0, 4));
  const asentado = datos.primerMesAbierto !== null && datos.mes < datos.primerMesAbierto;
  const valorDe = (v: IValorLey) => borrador[v.clave] ?? v.valor ?? "";
  const cambios = Object.fromEntries(datos.valores.filter((v) => valorDe(v) !== "" && valorDe(v) !== (v.valor ?? "")).map((v) => [v.clave, valorDe(v)]));
  const hayCambios = Object.keys(cambios).length > 0;
  const copiables = datos.valores.filter((v) => valorDe(v) === "" && v.anterior !== null);
  const grupos = [...new Set(datos.valores.map((v) => v.grupo))];
  const tramosActuales = datos.solidaridad?.tramos ?? [];
  const verTramos = tramos ?? tramosActuales;
  const verDias = dias ?? festivos;
  const hayTramos = tramos !== null && !iguales(tramos, tramosActuales);
  const hayDias = dias !== null && !iguales(dias, festivos);
  const pendiente = hayCambios || hayTramos || hayDias;
  const faltan = [
    ...datos.valores.filter((v) => v.requerido && v.valor === null).map((v) => v.nombre),
    ...(datos.solidaridad ? [] : ["Tramos de solidaridad"]),
    ...(festivos.length ? [] : [`Festivos de ${anio}`]),
  ];

  const ejecutar = async <T,>(accion: Parameters<typeof ejecutarAccion<T>>[0], exito?: string) => {
    setOcupado(true);
    const r = await ejecutarAccion(accion, exito);
    setOcupado(false);
    return r;
  };
  const cambiarMes = async (mes: string) => {
    if (!mes || mes === datos.mes) return;
    const r = await ejecutar(() => valoresLeyServerAction(mes));
    if (!r) return;
    setDatos(r.valores);
    setFestivos(r.festivos);
    setBorrador({});
    setTramos(null);
    setDias(null);
  };
  const guardarValores = async () => {
    const r = await ejecutar(() => guardarValoresLeyServerAction(datos.mes, cambios), `Valores guardados desde ${nombreMes(datos.mes)}.`);
    if (!r) return;
    setDatos(r);
    setBorrador({});
  };
  const guardarTramos = async () => {
    const r = await ejecutar(() => guardarSolidaridadServerAction(datos.mes, verTramos), `Tramos guardados desde ${nombreMes(datos.mes)}.`);
    if (!r) return;
    setDatos(r);
    setTramos(null);
  };
  const guardarDias = async () => {
    const r = await ejecutar(() => guardarFestivosServerAction(anio, verDias), `Festivos de ${anio} guardados.`);
    if (!r) return;
    setFestivos(r);
    setDias(null);
  };
  const proponerDias = async () => {
    const r = await ejecutar(() => festivosNacionalesServerAction(anio));
    if (r) setDias([...verDias, ...r.filter((f) => !verDias.some((d) => d.fecha === f.fecha))].sort((a, b) => a.fecha.localeCompare(b.fecha)));
  };

  const ayuda = (v: IValorLey) =>
    [
      v.clave === "INCAPACITY_SECOND_RANGE_RATE" ? "Vacío equivale a 0 %." : "",
      v.unidad === "hora" ? "En horas y decimales: 6.5 es 6:30 a. m." : "",
      v.desde && v.desde.slice(5) !== "01-01" ? `Vigente desde ${fecha(v.desde)}.` : "",
      v.siguiente ? `Cambia a ${mostrar(v, v.siguiente.valor)} desde ${fecha(v.siguiente.desde)}.` : "",
      v.anterior !== null ? `En ${anio - 1}: ${mostrar(v, v.anterior)}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
  const cambiarTramo = (i: number, campo: keyof ITramoSolidaridad, valor: string) => setTramos(verTramos.map((t, n) => (n === i ? { ...t, [campo]: valor } : t)));
  const cambiarDia = (i: number, campo: keyof IFestivo, valor: string) => setDias(verDias.map((d, n) => (n === i ? { ...d, [campo]: valor } : d)));

  return (
    <Pagina
      eyebrow='Configuración'
      titulo='Valores de ley'
      descripcion='Salarios, aportes, recargos, solidaridad y festivos de su empresa. Cada año se configura de nuevo.'
      demo={demo}
      acciones={
        <>
          <Selector
            aria-label='Mes desde el que rige'
            className='w-36'
            disabled={ocupado || pendiente}
            value={datos.mes.slice(5, 7)}
            opciones={MESES.map((m, i) => ({ valor: String(i + 1).padStart(2, "0"), texto: m }))}
            onChange={(e) => cambiarMes(`${anio}-${e.target.value}`)}
          />
          <Selector
            aria-label='Año desde el que rige'
            className='w-24'
            disabled={ocupado || pendiente}
            value={String(anio)}
            opciones={Array.from({ length: 5 }, (_, i) => String(Number(inicial.mes.slice(0, 4)) + 1 - i))}
            onChange={(e) => cambiarMes(`${e.target.value}-${datos.mes.slice(5, 7)}`)}
          />
        </>
      }>
      {faltan.length ? (
        <Aviso tono='advertencia' titulo='Faltan valores por configurar'>
          No se puede calcular la nómina de {nombreMes(datos.mes)} hasta completar{" "}
          {faltan.length > MAX_NOMBRES ? `${faltan.length} valores obligatorios, marcados con asterisco.` : `${faltan.join(", ")}.`}
        </Aviso>
      ) : null}
      {asentado ? (
        <Aviso titulo='Mes con nómina asentada'>Solo puede completar lo que no tiene valor. Los cambios se pueden hacer desde {nombreMes(datos.primerMesAbierto!)}.</Aviso>
      ) : null}
      <Pestanas
        items={[
          { valor: "valores", texto: "Valores del año" },
          { valor: "solidaridad", texto: "Solidaridad pensional" },
          { valor: "festivos", texto: "Festivos", conteo: festivos.length },
        ]}>
        <PestanaContenido valor='valores' className='space-y-4'>
          <div className='flex flex-wrap items-center justify-end gap-2'>
            {copiables.length ? (
              <Boton disabled={ocupado} onClick={() => setBorrador((b) => ({ ...b, ...Object.fromEntries(copiables.map((v) => [v.clave, v.anterior!])) }))}>
                Copiar de {anio - 1} los que faltan
              </Boton>
            ) : null}
            {hayCambios ? (
              <Boton disabled={ocupado} onClick={() => setBorrador({})}>
                Descartar
              </Boton>
            ) : null}
            <Boton variante='primario' disabled={ocupado || !hayCambios} onClick={guardarValores}>
              Guardar valores
            </Boton>
          </div>
          {grupos.map((g) => (
            <Tarjeta key={g} titulo={g}>
              <Formulario>
                {datos.valores
                  .filter((v) => v.grupo === g)
                  .map((v) => {
                    const comunes = {
                      value: valorDe(v),
                      disabled: ocupado || (asentado && v.valor !== null),
                      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setBorrador((b) => ({ ...b, [v.clave]: e.target.value })),
                    };
                    return (
                      <Campo key={v.clave} etiqueta={`${v.nombre}${SUFIJO[v.unidad]}`} ayuda={ayuda(v)} requerido={v.requerido}>
                        {v.opciones.length ? (
                          <Selector opciones={v.opciones} {...comunes} />
                        ) : (
                          <Entrada type='number' inputMode='decimal' step={v.unidad === "días" ? 1 : "any"} min={v.minimo} max={v.maximo} {...comunes} />
                        )}
                      </Campo>
                    );
                  })}
              </Formulario>
            </Tarjeta>
          ))}
        </PestanaContenido>

        <PestanaContenido valor='solidaridad'>
          <Tarjeta
            titulo='Tramos del fondo de solidaridad pensional'
            descripcion={[
              "Aporte total según el salario, en salarios mínimos. Cada tramo empieza donde termina el anterior.",
              datos.solidaridad && datos.solidaridad.vigencia > "1900-01-01" ? `Vigentes desde ${fecha(datos.solidaridad.vigencia)}.` : "",
              datos.siguienteSolidaridad ? `Hay otra tabla desde ${fecha(datos.siguienteSolidaridad.vigencia)}.` : "",
            ]
              .filter(Boolean)
              .join(" ")}
            acciones={
              <>
                {hayTramos ? (
                  <Boton disabled={ocupado} onClick={() => setTramos(null)}>
                    Descartar
                  </Boton>
                ) : null}
                <Boton variante='primario' disabled={ocupado || !hayTramos} onClick={guardarTramos}>
                  Guardar tramos
                </Boton>
              </>
            }>
            <div className='space-y-3'>
              {verTramos.map((t, i) => (
                <fieldset key={i} className='flex items-end gap-2 sm:gap-3'>
                  <legend className='sr-only'>Tramo {i + 1}</legend>
                  <Campo etiqueta='Desde' className='flex-1'>
                    <Entrada type='number' inputMode='decimal' min={0} step='any' value={t.desde} disabled={ocupado} onChange={(e) => cambiarTramo(i, "desde", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Hasta' className='flex-1'>
                    <Entrada type='number' inputMode='decimal' min={0} step='any' value={t.hasta} disabled={ocupado} onChange={(e) => cambiarTramo(i, "hasta", e.target.value)} />
                  </Campo>
                  <Campo etiqueta='Aporte (%)' className='flex-1'>
                    <Entrada type='number' inputMode='decimal' min={0} max={100} step='any' value={t.porcentaje} disabled={ocupado} onChange={(e) => cambiarTramo(i, "porcentaje", e.target.value)} />
                  </Campo>
                  <BotonIcono icono={HiOutlineTrash} etiqueta={`Quitar el tramo ${i + 1}`} tono='peligro' disabled={ocupado} onClick={() => setTramos(verTramos.filter((_, n) => n !== i))} />
                </fieldset>
              ))}
              <Boton icono={HiOutlinePlus} disabled={ocupado} onClick={() => setTramos([...verTramos, { desde: verTramos.at(-1)?.hasta ?? "", hasta: "", porcentaje: "" }])}>
                Agregar tramo
              </Boton>
            </div>
          </Tarjeta>
        </PestanaContenido>

        <PestanaContenido valor='festivos'>
          <Tarjeta
            titulo={`Festivos de ${anio}`}
            descripcion='Se usan para los recargos, las vacaciones y las horas de los turnos.'
            acciones={
              <>
                <Boton disabled={ocupado} onClick={proponerDias}>
                  Proponer los nacionales
                </Boton>
                {hayDias ? (
                  <Boton disabled={ocupado} onClick={() => setDias(null)}>
                    Descartar
                  </Boton>
                ) : null}
                <Boton variante='primario' disabled={ocupado || !hayDias} onClick={guardarDias}>
                  Guardar festivos
                </Boton>
              </>
            }>
            <div className='space-y-3'>
              {hayDias ? <Aviso>Revise la lista: los cambios no rigen hasta guardar.</Aviso> : null}
              {verDias.map((d, i) => (
                <div key={i} role='group' aria-label={`Festivo ${i + 1}`} className='flex items-center gap-2 sm:gap-3'>
                  <Entrada
                    type='date'
                    aria-label='Fecha del festivo'
                    className='w-40 shrink-0'
                    min={`${anio}-01-01`}
                    max={`${anio}-12-31`}
                    value={d.fecha}
                    disabled={ocupado}
                    onChange={(e) => cambiarDia(i, "fecha", e.target.value)}
                  />
                  <Entrada aria-label='Nombre del festivo' placeholder='Nombre' maxLength={100} value={d.nombre} disabled={ocupado} onChange={(e) => cambiarDia(i, "nombre", e.target.value)} />
                  <BotonIcono icono={HiOutlineTrash} etiqueta={`Quitar el festivo ${fecha(d.fecha)}`} tono='peligro' disabled={ocupado} onClick={() => setDias(verDias.filter((_, n) => n !== i))} />
                </div>
              ))}
              <Boton icono={HiOutlinePlus} disabled={ocupado} onClick={() => setDias([...verDias, { fecha: "", nombre: "" }])}>
                Agregar festivo
              </Boton>
            </div>
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
