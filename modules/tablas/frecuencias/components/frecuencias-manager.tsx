"use client";

import { Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Frecuencias de pago y motivos de retiro. */
export function FrecuenciasManager({ datos, demo = true }: { datos: Record<"frecuencias" | "motivos-retiro", Registro[]>; demo?: boolean }) {
  return (
    <Pagina eyebrow='Tablas' titulo='Frecuencias de pago y motivos de retiro' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Tarjeta titulo='Frecuencias de pago'>
          <CatalogoRemoto
            tipo='frecuencias'
            singular='la frecuencia'
            filas={datos.frecuencias}
            columnas={[col.id(), col.texto("nombre", "Nombre"), col.texto("codigo", "Frecuencia"), col.numero("dias", "Días base"), col.numero("diasPago", "Días para pago"), col.si("novedades", "Para novedades")]}
            campos={[
              { id: "nombre", etiqueta: "Nombre", requerido: true },
              { id: "codigo", etiqueta: "Frecuencia", tipo: "select", opciones: ["Quincenal", "Mensual", "Mensual mes en curso"], requerido: true },
              { id: "dias", etiqueta: "Días base", tipo: "numero", requerido: true },
              { id: "diasPago", etiqueta: "Días para pago", tipo: "numero" },
              { id: "novedades", etiqueta: "Disponible para novedades", tipo: "switch" },
            ]}
          />
        </Tarjeta>
        <Tarjeta titulo='Motivos de retiro' descripcion='"Otro sí" lo usa el sistema al inactivar el contrato anterior.'>
          <CatalogoRemoto tipo='motivos-retiro' singular='el motivo de retiro' filas={datos["motivos-retiro"]} columnas={[col.id(), col.texto("nombre", "Descripción"), col.texto("efecto", "Efecto legal")]}
            campos={[
              { id: "nombre", etiqueta: "Descripción", requerido: true },
              { id: "efecto", etiqueta: "Efecto legal", tipo: "select", opciones: ["Renuncia voluntaria", "Sin justa causa", "Justa causa o mutuo acuerdo", "Vencimiento plazo fijo sin preaviso"], requerido: true },
            ]}
          />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
