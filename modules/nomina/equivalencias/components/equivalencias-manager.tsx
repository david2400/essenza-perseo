"use client";

import { Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Equivalencias de conceptos para el retroactivo: concepto origen → concepto de retroactivo. */
export function EquivalenciasManager({ datos, demo = true }: { datos: Record<"equivalencias" | "conceptos", Registro[]>; demo?: boolean }) {
  const conceptos = datos.conceptos.filter((c) => c.estado === "A").map((c) => `${c.id} · ${c.nombre}`);
  return (
    <Pagina eyebrow='Movimientos de nómina' titulo='Equivalencias de conceptos' descripcion='Concepto de retroactivo que se genera por cada concepto origen al aplicar un ajuste salarial.' demo={demo}>
      <Tarjeta>
        <CatalogoRemoto
          tipo='equivalencias'
          singular='la equivalencia'
          filas={datos.equivalencias}
          columnas={[col.texto("origen", "Concepto origen"), col.texto("equivalencia", "Concepto retroactivo")]}
          campos={[
            { id: "origen", etiqueta: "Concepto origen", tipo: "select", opciones: conceptos, requerido: true },
            { id: "equivalencia", etiqueta: "Concepto retroactivo", tipo: "select", opciones: conceptos, requerido: true },
          ]}
        />
      </Tarjeta>
    </Pagina>
  );
}
