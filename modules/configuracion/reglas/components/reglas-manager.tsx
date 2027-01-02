"use client";

import * as React from "react";
import { Aviso, Boton, Campo, Entrada, Formulario, MESES, Pagina, Selector, Tarjeta, fecha } from "@/components/perseo";
import { guardarReglasEmpresaServerAction, reglasEmpresaServerAction } from "@/app/[locale]/(protected)/configuracion/reglas/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IReglaEmpresa, IReglasEmpresa } from "../models/reglas.interface";

const SI_NO = [
  { valor: "true", texto: "Sí" },
  { valor: "false", texto: "No" },
];
const nombreMes = (mes: string) => `${MESES[Number(mes.slice(5, 7)) - 1]?.toLowerCase()} de ${mes.slice(0, 4)}`;
const TIPO_CAMPO: Partial<Record<IReglaEmpresa["tipo"], string>> = { DATE: "date", INTEGER: "number", DECIMAL: "number" };
const mostrar = (r: IReglaEmpresa, valor: string) => (r.tipo === "FLAG" ? (valor === "true" ? "Sí" : "No") : r.tipo === "DATE" ? fecha(valor) : valor);

/**
 * Reglas propias de la empresa. Cada cambio rige desde el mes elegido y conserva lo anterior. Con `integraciones`
 * muestra los avisos, las conexiones y los procesos, que no cambian la nómina asentada y pueden quedar sin usar.
 */
export function ReglasManager({
  demo = true,
  inicial,
  integraciones = false,
  notas = {},
  children,
}: {
  demo?: boolean;
  inicial: IReglasEmpresa;
  integraciones?: boolean;
  /** Texto que aparece al activar una regla de sí o no, por su clave. */
  notas?: Record<string, string>;
  children?: React.ReactNode;
}) {
  const [datos, setDatos] = React.useState(inicial);
  const [borrador, setBorrador] = React.useState<Record<string, string>>({});
  const [ocupado, setOcupado] = React.useState(false);

  const valorDe = (r: IReglaEmpresa) => borrador[r.clave] ?? r.valor ?? (integraciones && r.tipo === "FLAG" ? "false" : "");
  const reglas = datos.reglas.filter((r) => (r.ambito === "INTEGRATION") === integraciones);
  const aplica = (r: IReglaEmpresa) => {
    const padre = reglas.find((x) => x.clave === r.dependeDe);
    return !padre || valorDe(padre) === "true";
  };
  const asentado = !integraciones && datos.primerMesAbierto !== null && datos.mes < datos.primerMesAbierto;
  const visibles = reglas.filter(aplica);
  const vacias = visibles.filter((r) => valorDe(r) === "");
  const sinValor = vacias.filter((r) => r.ambito === "PAYROLL");
  const sinArchivo = vacias.filter((r) => r.ambito === "OUTPUT");
  const sinDatos = vacias.filter((r) => r.ambito === "INTEGRATION" && r.dependeDe !== null);
  const cambios = Object.fromEntries(visibles.filter((r) => valorDe(r) !== "" && valorDe(r) !== (r.valor ?? "")).map((r) => [r.clave, valorDe(r)]));
  const hayCambios = Object.keys(cambios).length > 0;
  const grupos = [...new Set(reglas.map((r) => r.grupo))];

  const recibir = (r: IReglasEmpresa | null) => {
    setOcupado(false);
    if (!r) return;
    setDatos(r);
    setBorrador({});
  };
  const cambiarMes = async (mes: string) => {
    if (!mes || mes === datos.mes) return;
    setOcupado(true);
    recibir(await ejecutarAccion(() => reglasEmpresaServerAction(mes)));
  };
  const guardar = async () => {
    setOcupado(true);
    recibir(await ejecutarAccion(() => guardarReglasEmpresaServerAction(datos.mes, cambios), `Reglas guardadas desde ${nombreMes(datos.mes)}.`));
  };

  const ayuda = (r: IReglaEmpresa) =>
    [
      r.descripcion,
      r.desde && r.desde > "1900-01-01" ? `Vigente desde ${fecha(r.desde)}.` : "",
      r.siguiente ? `Cambia a ${mostrar(r, r.siguiente.valor)} desde ${fecha(r.siguiente.desde)}.` : "",
    ]
      .filter(Boolean)
      .join(" ");

  return (
    <Pagina
      eyebrow='Configuración'
      titulo={integraciones ? "Procesos e integraciones" : "Reglas de la empresa"}
      descripcion={
        integraciones
          ? "Avisos por correo, conexiones con otros sistemas y datos de los procesos de su empresa. Cada cambio rige desde el mes elegido."
          : "Reglas propias de su empresa para calcular la nómina. Cada cambio rige desde el mes elegido."
      }
      demo={demo}
      acciones={
        <>
          <Selector
            aria-label='Mes desde el que rige'
            className='w-36'
            disabled={ocupado || hayCambios}
            value={datos.mes.slice(5, 7)}
            opciones={MESES.map((m, i) => ({ valor: String(i + 1).padStart(2, "0"), texto: m }))}
            onChange={(e) => cambiarMes(`${datos.mes.slice(0, 4)}-${e.target.value}`)}
          />
          <Selector
            aria-label='Año desde el que rige'
            className='w-24'
            disabled={ocupado || hayCambios}
            value={datos.mes.slice(0, 4)}
            opciones={Array.from({ length: 5 }, (_, i) => String(Number(inicial.mes.slice(0, 4)) + 1 - i))}
            onChange={(e) => cambiarMes(`${e.target.value}-${datos.mes.slice(5, 7)}`)}
          />
          {hayCambios ? (
            <Boton disabled={ocupado} onClick={() => setBorrador({})}>
              Descartar
            </Boton>
          ) : null}
          <Boton variante='primario' disabled={ocupado || !hayCambios} onClick={guardar}>
            Guardar cambios
          </Boton>
        </>
      }>
      {sinValor.length ? (
        <Aviso tono='advertencia' titulo='Faltan reglas por configurar'>
          No se puede calcular la nómina de {nombreMes(datos.mes)} hasta completar: {sinValor.map((r) => r.nombre).join(", ")}.
        </Aviso>
      ) : null}
      {sinArchivo.length ? (
        <Aviso tono='advertencia' titulo='Faltan datos de los archivos'>
          La nómina se puede calcular, pero no el archivo que los usa: {sinArchivo.map((r) => r.nombre).join(", ")}.
        </Aviso>
      ) : null}
      {sinDatos.length ? (
        <Aviso tono='advertencia' titulo='Faltan datos de lo que está activo'>
          Complete: {sinDatos.map((r) => `${r.nombre} (${r.grupo})`).join(", ")}. Mientras falten, ese aviso o esa conexión no funciona.
        </Aviso>
      ) : null}
      {asentado ? (
        <Aviso titulo='Mes con nómina asentada'>Solo puede completar las reglas sin valor. Los cambios se pueden hacer desde {nombreMes(datos.primerMesAbierto!)}.</Aviso>
      ) : null}
      {grupos.map((g) => (
        <Tarjeta key={g} titulo={g}>
          <Formulario columnas={2}>
            {visibles
              .filter((r) => r.grupo === g)
              .map((r) => {
                const comunes = {
                  value: valorDe(r),
                  disabled: ocupado || (asentado && r.valor !== null),
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setBorrador((b) => ({ ...b, [r.clave]: e.target.value })),
                };
                return (
                  <Campo key={r.clave} etiqueta={r.nombre} ayuda={ayuda(r)} requerido={!integraciones || r.dependeDe !== null}>
                    {r.tipo === "FLAG" ? (
                      <Selector opciones={SI_NO} {...comunes} />
                    ) : (
                      <Entrada
                        type={TIPO_CAMPO[r.tipo] ?? "text"}
                        {...(!TIPO_CAMPO[r.tipo] ? { maxLength: Number(r.maximo) || undefined } : { step: r.tipo === "INTEGER" ? 1 : "any", min: r.minimo ?? undefined, max: r.maximo ?? undefined })}
                        {...comunes}
                      />
                    )}
                  </Campo>
                );
              })}
          </Formulario>
          {visibles
            .filter((r) => r.grupo === g && notas[r.clave] && valorDe(r) === "true")
            .map((r) => (
              <p key={r.clave} className='mt-4 text-sm text-muted-foreground'>
                {notas[r.clave]}
              </p>
            ))}
        </Tarjeta>
      ))}
      {children}
    </Pagina>
  );
}
