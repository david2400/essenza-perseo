"use client";

import { Aviso, Pagina, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Municipios (solo consulta, de parametros) y centros de trabajo ARL. `ciudades` es null si parametros no responde. */
export function CiudadesManager({ datos, ciudades, demo = true }: { datos: Record<"centros-trabajo" | "tarifas-arl", Registro[]>; ciudades: Registro[] | null; demo?: boolean }) {
  const tarifas = datos["tarifas-arl"].map((t) => ({ valor: String(t.nombre), texto: `${t.nombre} · ${String(t.porcentaje).replace(".", ",")}%` }));
  return (
    <Pagina eyebrow='Tablas' titulo='Ciudades y centros de trabajo' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Tarjeta titulo='Ciudades'>
          {ciudades ? (
          <CatalogoRemoto
            tipo='ciudades'
            singular='la ciudad'
            filas={ciudades}
            sin={["crear", "editar", "inactivar", "activar"]}
            nota='Son los municipios del catálogo general de parámetros. Aquí solo se consultan.'
            columnas={[col.codigo("id", "Código DANE"), col.texto("nombre", "Nombre"), col.texto("departamento", "Departamento"), col.texto("pais", "País")]}
            campos={[]}
          />
          ) : (
            <Aviso tono='advertencia'>No fue posible consultar los municipios. Intente de nuevo en unos minutos.</Aviso>
          )}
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
