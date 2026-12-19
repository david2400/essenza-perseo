"use client";

import { Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Ciudades y centros de trabajo ARL. */
export function CiudadesManager({ datos, demo = true }: { datos: Record<"ciudades" | "centros-trabajo" | "tarifas-arl", Registro[]>; demo?: boolean }) {
  const tarifas = datos["tarifas-arl"].map((t) => ({ valor: String(t.nombre), texto: `${t.nombre} · ${String(t.porcentaje).replace(".", ",")}%` }));
  return (
    <Pagina eyebrow='Tablas' titulo='Ciudades y centros de trabajo' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Tarjeta titulo='Ciudades'>
          <CatalogoRemoto
            tipo='ciudades'
            singular='la ciudad'
            filas={datos.ciudades}
            columnas={[col.codigo("id", "Código DANE"), col.texto("nombre", "Nombre"), col.texto("departamento", "Departamento"), col.texto("pais", "País")]}
            campos={[
              { id: "id", etiqueta: "Código DANE", requerido: true },
              { id: "nombre", etiqueta: "Nombre", requerido: true },
              { id: "departamento", etiqueta: "Departamento", requerido: true },
              { id: "pais", etiqueta: "País", requerido: true },
            ]}
          />
        </Tarjeta>
        <Tarjeta titulo='Centros de trabajo ARL'>
          <CatalogoRemoto
            tipo='centros-trabajo'
            singular='el centro de trabajo'
            filas={datos["centros-trabajo"]}
            columnas={[col.id(), col.codigo("codigo", "Código"), col.texto("nombre", "Centro de trabajo"), col.texto("tarifa", "Tarifa ARL"), col.texto("ciiu", "Actividad económica")]}
            campos={[
              { id: "codigo", etiqueta: "Código", requerido: true },
              { id: "nombre", etiqueta: "Centro de trabajo", requerido: true },
              { id: "tarifa", etiqueta: "Tarifa ARL", tipo: "select", opciones: tarifas, requerido: true },
              { id: "ciiu", etiqueta: "Actividad económica (CIIU)" },
            ]}
          />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
