"use client";

import { Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Frecuencias de pago y motivos de retiro. */
export function FrecuenciasManager({ datos }: { datos: Record<"frecuencias" | "motivos-retiro", Registro[]> }) {
  return (
    <Pagina eyebrow='Tablas' titulo='Frecuencias de pago y motivos de retiro' demo>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Tarjeta titulo='Frecuencias de pago'>
          <CatalogoRemoto
            tipo='frecuencias'
            singular='la frecuencia'
            filas={datos.frecuencias}
            columnas={[col.id(), col.texto("nombre", "Nombre"), col.numero("dias", "Número de días")]}
            campos={[
              { id: "nombre", etiqueta: "Nombre", requerido: true },
              { id: "dias", etiqueta: "Número de días", tipo: "numero", requerido: true },
            ]}
          />
        </Tarjeta>
        <Tarjeta titulo='Motivos de retiro' descripcion='"Otro sí" lo usa el sistema al inactivar el contrato anterior.'>
          <CatalogoRemoto tipo='motivos-retiro' singular='el motivo de retiro' filas={datos["motivos-retiro"]} columnas={[col.id(), col.texto("nombre", "Descripción")]} campos={[{ id: "nombre", etiqueta: "Descripción", requerido: true }]} />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
