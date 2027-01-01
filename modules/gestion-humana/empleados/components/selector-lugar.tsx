"use client";

import * as React from "react";
import { Selector } from "@/components/perseo";
import { ciudadesPaisServerAction } from "@/app/[locale]/(protected)/empleados/actions";
import { SelectorUbicacion } from "@/modules/servicios/viaticos/components/ubicacion";
import type { IUbicacion } from "@/server/domains/servicios/viaticos/types";
import type { ICiudadPais, IPais } from "../models/empleado.interface";

type Carga = { pais: string; estado: "cargando" | "lista" | "error"; ciudades: ICiudadPais[] };

/**
 * Lugar de nacimiento o de expedición: en Colombia, departamento y municipio (códigos DANE); en otro país, la ciudad del
 * catálogo de parametros. Si parametros no tiene otros países se ve igual que el resto de selectores de ciudad.
 */
export function SelectorLugar({
  etiqueta,
  departamentos,
  paises,
  pais,
  departamento,
  ciudad,
  alCambiar,
}: {
  etiqueta: string;
  departamentos: IUbicacion[];
  paises: IPais[];
  /** Id de parametros; vacío = Colombia. */
  pais: string;
  departamento: number | null;
  ciudad: number | null;
  alCambiar: (pais: string, departamento: number | null, ciudad: number | null) => void;
}) {
  const [carga, setCarga] = React.useState<Carga>({ pais: "", estado: "lista", ciudades: [] });
  React.useEffect(() => {
    if (!pais) return;
    let vivo = true;
    setCarga({ pais, estado: "cargando", ciudades: [] });
    void ciudadesPaisServerAction(pais)
      .then((r) => vivo && setCarga({ pais, estado: r.success ? "lista" : "error", ciudades: r.success ? r.data : [] }))
      .catch(() => vivo && setCarga({ pais, estado: "error", ciudades: [] }));
    return () => {
      vivo = false;
    };
  }, [pais]);

  const enColombia = (
    <SelectorUbicacion etiqueta={etiqueta} departamentos={departamentos} departamento={departamento} ciudad={ciudad} alCambiar={(d, c) => alCambiar("", d, c)} />
  );
  const otros = paises.filter((p) => !p.nacional);
  if (!pais && !otros.length) return enColombia;

  const cargando = carga.pais !== pais || carga.estado === "cargando";
  const ciudades = carga.pais === pais ? carga.ciudades : [];
  const vacio = cargando ? "Cargando ciudades…" : carga.estado === "error" ? "No se pudieron consultar" : ciudades.length ? "Ciudad" : "Sin ciudades en el catálogo";
  return (
    <div className='flex flex-col gap-2'>
      <Selector
        aria-label={`${etiqueta}: país`}
        value={pais}
        onChange={(e) => alCambiar(e.target.value, null, null)}
        opciones={[
          { valor: "", texto: paises.find((p) => p.nacional)?.nombre ?? "Colombia" },
          ...(pais && !otros.some((p) => p.id === pais) ? [{ valor: pais, texto: `País ${pais}` }] : []),
          ...otros.map((p) => ({ valor: p.id, texto: p.nombre })),
        ]}
      />
      {pais ? (
        <Selector
          aria-label={`${etiqueta}: ciudad`}
          value={ciudad === null ? "" : String(ciudad)}
          disabled={cargando}
          onChange={(e) => alCambiar(pais, null, e.target.value ? Number(e.target.value) : null)}
          opciones={[
            { valor: "", texto: vacio },
            // Mientras carga la lista, o si la ciudad guardada está inactiva, se conserva el valor.
            ...(ciudad !== null && !ciudades.some((c) => c.id === String(ciudad)) ? [{ valor: String(ciudad), texto: cargando ? vacio : `Código ${ciudad}` }] : []),
            ...ciudades.map((c) => ({ valor: c.id, texto: c.nombre })),
          ]}
        />
      ) : (
        enColombia
      )}
    </div>
  );
}
