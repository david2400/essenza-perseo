"use client";

import * as React from "react";
import { Aviso, Boton, Campo, Confirmar, Pagina, Pill, Selector, Tarjeta, clasesBoton } from "@/components/perseo";
import { copiarConfiguracionServerAction } from "@/app/[locale]/(protected)/configuracion/inicial/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { Link } from "@/shared/i18n/routing";
import type { ICopiaInicial, IEmpresaOrigen, IEstadoInicial, ISeccionInicial } from "../models/inicial.interface";

/** Pantalla donde se completa cada parte; los pasos de los periodos solo se agregan con la copia. */
const PANTALLAS: Record<string, string> = {
  SETTINGS: "/configuracion/reglas",
  PARAMETERS: "/configuracion/parametros",
  LEGAL_VALUES: "/configuracion/valores-ley",
  SOLIDARITY: "/configuracion/valores-ley",
  HOLIDAYS: "/configuracion/valores-ley",
  CONCEPT_ROLES: "/configuracion/conceptos",
  CONCEPT_RULES: "/configuracion/conceptos",
  BUSINESS_UNITS: "/organizacion/estructura",
  CONTRACT_TYPES: "/organizacion/tipos-contrato",
  WITHHOLDING: "/retencion/parametros",
  OUTPUTS: "/configuracion/salidas",
  LISTS: "/configuracion/listas",
};
/** Más nombres que estos no se leen de corrido. */
const MAX_NOMBRES = 6;
const PLANTILLA = "plantilla";

function detalle(s: ISeccionInicial) {
  const sobran = s.faltan.length - MAX_NOMBRES;
  return sobran > 0 ? `${s.faltan.slice(0, MAX_NOMBRES).join(", ")} y ${sobran} más` : s.faltan.join(", ");
}

/** Estado de la configuración de la empresa y copia inicial desde la plantilla o desde otra empresa. */
export function InicialManager({ demo = true, inicial, empresas }: { demo?: boolean; inicial: IEstadoInicial; empresas: IEmpresaOrigen[] | null }) {
  const [estado, setEstado] = React.useState(inicial);
  const [origen, setOrigen] = React.useState(PLANTILLA);
  const [copiado, setCopiado] = React.useState<ICopiaInicial["copiado"] | null>(null);
  const [confirmando, setConfirmando] = React.useState(false);
  const [ocupado, setOcupado] = React.useState(false);

  const pendientes = estado.secciones.filter((s) => s.obligatoria && s.faltan.length);
  const nombreOrigen = origen === PLANTILLA ? "la plantilla inicial" : (empresas?.find((e) => String(e.id) === origen)?.nombre ?? "");

  const copiar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => copiarConfiguracionServerAction(origen === PLANTILLA ? null : Number(origen)));
    setOcupado(false);
    if (!r) return;
    setEstado(r.estado);
    setCopiado(r.copiado);
  };

  const lista = (obligatoria: boolean) => (
    <ul className='divide-y divide-border'>
      {estado.secciones
        .filter((s) => s.obligatoria === obligatoria)
        .map((s) => (
          <li key={s.clave} className='flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap sm:px-5'>
            <div className='min-w-0 flex-1 basis-full sm:basis-auto'>
              <p className='text-sm font-medium text-foreground'>{s.nombre}</p>
              {s.faltan.length ? <p className='text-sm text-muted-foreground'>Falta: {detalle(s)}.</p> : null}
            </div>
            <Pill tono={s.faltan.length ? (obligatoria ? "advertencia" : "neutro") : "exito"}>{s.faltan.length ? "Pendiente" : "Completo"}</Pill>
            {PANTALLAS[s.clave] ? (
              <Link href={PANTALLAS[s.clave]!} className={clasesBoton("secundario", "sm")} aria-label={`Abrir ${s.nombre}`}>
                Abrir
              </Link>
            ) : null}
          </li>
        ))}
    </ul>
  );

  return (
    <Pagina eyebrow='Configuración' titulo='Configuración inicial' descripcion='Lo que su empresa necesita para calcular la nómina. Cada empresa tiene su propia configuración.' demo={demo}>
      {pendientes.length ? (
        <Aviso tono='advertencia' titulo='La configuración no está completa'>
          {pendientes.length === 1 ? "Falta 1 parte obligatoria" : `Faltan ${pendientes.length} partes obligatorias`} para poder calcular la nómina.
        </Aviso>
      ) : (
        <Aviso tono='exito' titulo='La configuración obligatoria está completa' />
      )}

      <Tarjeta titulo='Copiar lo que falta' descripcion='Agrega lo que su empresa no tiene. Lo que ya configuró no cambia, y después puede ajustar cada valor.'>
        <div className='space-y-4'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-end'>
            <Campo etiqueta='Copiar desde' className='sm:w-80'>
              <Selector
                value={origen}
                disabled={ocupado}
                opciones={[{ valor: PLANTILLA, texto: "Plantilla inicial" }, ...(empresas ?? []).map((e) => ({ valor: String(e.id), texto: e.nombre }))]}
                onChange={(e) => setOrigen(e.target.value)}
              />
            </Campo>
            <Boton variante='primario' disabled={ocupado} onClick={() => setConfirmando(true)}>
              {ocupado ? "Copiando…" : "Copiar lo que falta"}
            </Boton>
          </div>
          {empresas === null ? <p className='text-sm text-muted-foreground'>No se pudieron consultar sus otras empresas. Puede usar la plantilla o recargar la página.</p> : null}
          {origen !== PLANTILLA ? (
            <p className='text-sm text-muted-foreground'>No se copian empleados, unidades, cargos, jornadas, cuentas contables, datos de la empresa, correos ni conexiones.</p>
          ) : null}
          {copiado ? (
            <Aviso tono={copiado.length ? "exito" : "info"} titulo={copiado.length ? "Se agregó a su empresa" : "No había nada nuevo para copiar"}>
              {copiado.length ? `${copiado.map((c) => `${c.nombre} (${c.cantidad})`).join(", ")}.` : null}
            </Aviso>
          ) : null}
        </div>
      </Tarjeta>

      <Tarjeta titulo='Obligatorio para calcular la nómina' sinPadding>
        {lista(true)}
      </Tarjeta>
      <Tarjeta titulo='Según lo que use su empresa' sinPadding>
        {lista(false)}
      </Tarjeta>

      <Confirmar
        abierto={confirmando}
        alCambiar={setConfirmando}
        titulo='Copiar la configuración'
        mensaje={`Se agregará a su empresa lo que le falta, tomado de ${nombreOrigen}. Revise los valores antes de calcular la nómina.`}
        textoAccion='Copiar'
        alConfirmar={copiar}
      />
    </Pagina>
  );
}
