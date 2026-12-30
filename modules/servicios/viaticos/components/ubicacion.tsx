"use client";

import * as React from "react";
import { Entrada, Selector } from "@/components/perseo";
import { municipiosServerAction } from "@/app/[locale]/(protected)/servicios/viaticos/actions";
import type { IUbicacion } from "../models/viaticos.interface";

const cacheMunicipios = new Map<number, Promise<IUbicacion[]>>();
export function municipiosDe(departamento: number): Promise<IUbicacion[]> {
  if (!cacheMunicipios.has(departamento))
    cacheMunicipios.set(
      departamento,
      municipiosServerAction(departamento).then((r) => (r.success ? r.data : [])),
    );
  return cacheMunicipios.get(departamento)!;
}

/**
 * Departamento + municipio (códigos DANE). Si el catálogo no está disponible en el backend, permite digitar los códigos.
 */
export function SelectorUbicacion({
  departamentos,
  departamento,
  ciudad,
  alCambiar,
  etiqueta,
}: {
  departamentos: IUbicacion[];
  departamento: number | null;
  ciudad: number | null;
  alCambiar: (departamento: number | null, ciudad: number | null) => void;
  etiqueta: string;
}) {
  const [municipios, setMunicipios] = React.useState<IUbicacion[]>([]);
  React.useEffect(() => {
    let vivo = true;
    if (departamento != null && departamentos.length) void municipiosDe(departamento).then((m) => vivo && setMunicipios(m));
    else setMunicipios([]);
    return () => {
      vivo = false;
    };
  }, [departamento, departamentos.length]);

  const num = (v: string) => (v.trim() === "" ? null : Number(v));
  if (!departamentos.length)
    return (
      <div className='grid grid-cols-2 gap-2'>
        <Entrada aria-label={`${etiqueta}: código de departamento`} placeholder='Cód. depto.' inputMode='numeric' value={departamento ?? ""} onChange={(e) => alCambiar(num(e.target.value), ciudad)} />
        <Entrada aria-label={`${etiqueta}: código de municipio`} placeholder='Cód. municipio' inputMode='numeric' value={ciudad ?? ""} onChange={(e) => alCambiar(departamento, num(e.target.value))} />
      </div>
    );
  return (
    <div className='grid grid-cols-2 gap-2'>
      <Selector
        aria-label={`${etiqueta}: departamento`}
        value={departamento == null ? "" : String(departamento)}
        onChange={(e) => alCambiar(num(e.target.value), null)}
        opciones={[{ valor: "", texto: "Departamento" }, ...departamentos.map((d) => ({ valor: String(d.id), texto: d.nombre }))]}
      />
      <Selector
        aria-label={`${etiqueta}: municipio`}
        value={ciudad == null ? "" : String(ciudad)}
        disabled={departamento == null}
        onChange={(e) => alCambiar(departamento, num(e.target.value))}
        opciones={[
          { valor: "", texto: "Municipio" },
          // Mientras carga la lista, o si el código guardado no está en ella, se conserva el valor.
          ...(ciudad != null && !municipios.some((m) => m.id === ciudad) ? [{ valor: String(ciudad), texto: `Código ${ciudad}` }] : []),
          ...municipios.map((m) => ({ valor: String(m.id), texto: m.nombre })),
        ]}
      />
    </div>
  );
}

/** Nombre del destino para tablas; si no hay catálogo muestra los códigos. */
export function NombreUbicacion({ departamentos, departamento, ciudad }: { departamentos: IUbicacion[]; departamento: number | null; ciudad: number | null }) {
  const [nombre, setNombre] = React.useState<string | null>(null);
  React.useEffect(() => {
    let vivo = true;
    if (departamento != null && ciudad != null && departamentos.length)
      void municipiosDe(departamento).then((m) => vivo && setNombre(m.find((x) => x.id === ciudad)?.nombre ?? null));
    return () => {
      vivo = false;
    };
  }, [departamento, ciudad, departamentos.length]);
  const depto = departamentos.find((d) => d.id === departamento)?.nombre;
  if (departamento == null) return <>—</>;
  return <>{nombre ? `${nombre}${depto ? ` (${depto})` : ""}` : depto ?? `${departamento}-${ciudad ?? ""}`}</>;
}
