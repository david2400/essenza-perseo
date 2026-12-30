"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HiOutlineArrowPath } from "react-icons/hi2";
import { Boton } from "@/components/perseo/ui";

/** Vuelve a pedir los datos de la página al servidor, sin recargar la aplicación. */
export function BotonReintentar() {
  const router = useRouter();
  const [pendiente, iniciar] = React.useTransition();
  return (
    <Boton icono={HiOutlineArrowPath} disabled={pendiente} onClick={() => iniciar(() => router.refresh())}>
      {pendiente ? "Reintentando…" : "Reintentar"}
    </Boton>
  );
}
