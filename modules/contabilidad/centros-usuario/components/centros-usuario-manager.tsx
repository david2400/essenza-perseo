"use client";

import { Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Centros contables que puede afectar cada usuario y centros de costo inactivos. */
export function CentrosUsuarioManager({ datos, demo = true }: { datos: Record<"centros-usuario" | "centros" | "subcentros", Registro[]>; demo?: boolean }) {
  const centros = datos.centros.map((c) => ({ valor: String(c.codigo), texto: `${c.codigo} · ${c.nombre}` }));
  const subcentros = [...new Set(datos.subcentros.map((s) => String(s.nombre)))];
  return (
    <Pagina eyebrow='Contabilidad' titulo='Centros contables por usuario' descripcion='Un usuario sólo registra novedades y consulta información de los centros que tiene asignados.' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Tarjeta titulo='Asignación por usuario'>
          <CatalogoRemoto
            tipo='centros-usuario'
            singular='la asignación'
            filas={datos["centros-usuario"]}
            columnas={[col.texto("usuario", "Usuario"), col.texto("nombre", "Nombre"), col.texto("centroOperacion", "C. operación"), col.texto("centroCosto", "C. costo")]}
            campos={[
              { id: "usuario", etiqueta: "Usuario", requerido: true },
              { id: "nombre", etiqueta: "Nombre", requerido: true },
              { id: "centroOperacion", etiqueta: "Centro de operación", tipo: "select", opciones: centros, requerido: true },
              { id: "centroCosto", etiqueta: "Centro de costo", tipo: "select", opciones: subcentros, requerido: true },
            ]}
          />
        </Tarjeta>
        <Tarjeta titulo='Centros de costo' descripcion='Inactive los centros de costo que ya no deben usarse.'>
          <CatalogoRemoto
            tipo='subcentros'
            singular='el centro de costo'
            filas={datos.subcentros}
            columnas={[col.texto("centro", "C. operación"), col.texto("nombre", "Centro de costo")]}
            campos={[
              { id: "centro", etiqueta: "Centro de operación", tipo: "select", opciones: centros, requerido: true },
              { id: "nombre", etiqueta: "Nombre", requerido: true },
            ]}
          />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
