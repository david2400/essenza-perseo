"use client";

import * as React from "react";
import { Aviso, Boton, Campo, Entrada, Formulario, Interruptor, PanelLateral, Seccion, Selector, type Registro } from "@/components/perseo";
import { ajustesConceptoServerAction, guardarAjustesConceptoServerAction } from "@/app/[locale]/(protected)/configuracion/conceptos/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { IAjustesConcepto, ICampoConcepto, IPapelConcepto } from "../models/conceptos.interface";

/** Nombre y reglas que la empresa le da a un concepto. */
export function AjustesConcepto({ concepto, campos, papeles, alCerrar, alGuardar }: { concepto: Registro | null; campos: ICampoConcepto[]; papeles: IPapelConcepto[]; alCerrar: () => void; alGuardar: () => void }) {
  const [datos, setDatos] = React.useState<IAjustesConcepto | null>(null);
  const [nombre, setNombre] = React.useState("");
  const [borrador, setBorrador] = React.useState<Record<string, string>>({});
  const [ocupado, setOcupado] = React.useState(false);
  const id = concepto ? Number(concepto.numero ?? concepto.id) : null;

  React.useEffect(() => {
    setDatos(null);
    setBorrador({});
    if (id === null) return;
    let vigente = true;
    void ejecutarAccion(() => ajustesConceptoServerAction(id)).then((r) => {
      if (!vigente) return;
      if (!r) return alCerrar();
      setDatos(r);
      setNombre(r.nombre);
    });
    return () => {
      vigente = false;
    };
    // `alCerrar` cambia en cada render del padre; solo importa el concepto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const valorDe = (c: ICampoConcepto) => borrador[c.clave] ?? datos?.reglas[c.clave] ?? (c.tipo === "FLAG" ? "false" : "");
  const poner = (c: ICampoConcepto, v: string) => setBorrador((b) => ({ ...b, [c.clave]: v }));
  const cambios = Object.fromEntries(Object.entries(borrador).filter(([k, v]) => v !== (datos?.reglas[k] ?? (campos.find((c) => c.clave === k)?.tipo === "FLAG" ? "false" : ""))));
  const comun = datos?.nombreComun ?? null;
  const cambiaNombre = comun !== null && nombre.trim() !== datos?.nombre;
  const hayCambios = cambiaNombre || Object.keys(cambios).length > 0;
  const grupos = [...new Set(campos.map((c) => c.grupo))];

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (id === null || !hayCambios) return;
    setOcupado(true);
    const r = await ejecutarAccion(() => guardarAjustesConceptoServerAction(id, cambiaNombre ? nombre.trim() : undefined, cambios), "Se guardaron las reglas del concepto.");
    setOcupado(false);
    if (!r) return;
    alGuardar();
    alCerrar();
  };

  return (
    <PanelLateral
      abierto={concepto !== null}
      alCambiar={(v) => !v && alCerrar()}
      titulo={`Reglas de ${String(concepto?.nombre || concepto?.id || "")}`}
      descripcion='Solo aplican a su empresa y se usan desde el próximo cálculo.'
      ancho='lg'
      pie={
        <>
          <Boton onClick={alCerrar}>Cancelar</Boton>
          <Boton variante='primario' type='submit' form='form-ajustes-concepto' disabled={ocupado || !hayCambios}>
            Guardar
          </Boton>
        </>
      }>
      {datos === null ? (
        <p role='status' className='text-sm text-muted-foreground'>
          Cargando…
        </p>
      ) : (
        <form id='form-ajustes-concepto' onSubmit={guardar} noValidate>
          <fieldset disabled={ocupado} className='min-w-0 space-y-6'>
            {datos.papeles.length ? (
              <Aviso titulo='La nómina usa este concepto para'>
                {datos.papeles.map((p) => papeles.find((x) => x.clave === p)?.nombre ?? p).join(", ")}.
              </Aviso>
            ) : null}
            {comun !== null ? (
              <Campo etiqueta='Nombre en su empresa' htmlFor='ajuste-nombre' ayuda={`Nombre común: ${comun}. Déjelo vacío para volver a usarlo.`}>
                <Entrada id='ajuste-nombre' maxLength={150} value={nombre} placeholder={comun} onChange={(e) => setNombre(e.target.value)} />
              </Campo>
            ) : null}
            {grupos.map((g) => {
              const delGrupo = campos.filter((c) => c.grupo === g);
              return (
                <Seccion key={g} titulo={g}>
                  <Formulario columnas={2}>
                    {delGrupo.map((c) => {
                      const campoId = `ajuste-${c.clave}`;
                      if (c.tipo === "FLAG") return <Interruptor key={c.clave} etiqueta={c.nombre} descripcion={c.descripcion || undefined} marcado={valorDe(c) === "true"} alCambiar={(v) => poner(c, String(v))} disabled={ocupado} />;
                      const comunes = { id: campoId, value: valorDe(c), onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => poner(c, e.target.value) };
                      return (
                        <Campo key={c.clave} htmlFor={campoId} etiqueta={c.nombre} ayuda={c.descripcion || undefined}>
                          {c.tipo === "TEXT" ? (
                            <Entrada maxLength={c.maximo ?? undefined} {...comunes} />
                          ) : c.tipo === "NUMBER" ? (
                            <Entrada type='number' min={0} step={1} {...comunes} />
                          ) : (
                            <Selector vacio='Sin definir' opciones={c.opciones} {...comunes} />
                          )}
                        </Campo>
                      );
                    })}
                  </Formulario>
                </Seccion>
              );
            })}
          </fieldset>
        </form>
      )}
    </PanelLateral>
  );
}
