"use client";

import { Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Frecuencias de pago y motivos de retiro. */
export function FrecuenciasManager({ datos, demo = true }: { datos: Record<"frecuencias" | "motivos-retiro" | "tipos-periodo", Registro[]>; demo?: boolean }) {
  return (
    <Pagina eyebrow='Tablas' titulo='Frecuencias, tipos de periodo y motivos de retiro' demo={demo}>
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
        <Tarjeta titulo='Tipos de periodo' descripcion='Catálogo global: crearlo o modificarlo requiere el permiso de administración de catálogos de la plataforma.'>
          <CatalogoRemoto
            tipo='tipos-periodo'
            singular='el tipo de periodo'
            filas={datos["tipos-periodo"]}
            columnas={[col.id(), col.texto("codigo", "Código"), col.texto("nombre", "Nombre"), col.numero("legado", "Id legado")]}
            campos={[
              { id: "codigo", etiqueta: "Código", requerido: true, ayuda: "Máximo 10 caracteres." },
              { id: "nombre", etiqueta: "Nombre", requerido: true, ayuda: "Máximo 100 caracteres." },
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
