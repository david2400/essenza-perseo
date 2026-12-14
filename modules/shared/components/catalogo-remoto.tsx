"use client";

import { Catalogo, type CatalogoProps } from "@/components/perseo/catalogo";
import type { TipoRegistro } from "@/server/domains/tablas/registros/types";
import { useCatalogoRemoto } from "../hooks/use-catalogo-remoto";

/** `Catalogo` que guarda y activa/inactiva mediante las server actions del catálogo `tipo`. */
export function CatalogoRemoto({ tipo, ...props }: Omit<CatalogoProps, "alGuardar" | "alCambiarEstado"> & { tipo: TipoRegistro }) {
  const remoto = useCatalogoRemoto(tipo, props.singular, props.idCampo);
  return <Catalogo {...props} alGuardar={remoto.alGuardar} alCambiarEstado={remoto.alCambiarEstado} />;
}
