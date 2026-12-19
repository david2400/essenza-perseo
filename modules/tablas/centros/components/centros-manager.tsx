"use client";

import * as React from "react";
import { Pagina, Selector, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

/** Centros de operación y sus subcentros de costo. */
export function CentrosManager({ datos, demo = true }: { datos: Record<"centros" | "subcentros" | "unidades", Registro[]>; demo?: boolean }) {
  const [centro, setCentro] = React.useState(String(datos.centros[0]?.codigo ?? ""));
  const sel = datos.centros.find((c) => c.codigo === centro);
  return (
    <Pagina eyebrow='Tablas' titulo='Centros de operación y costo' demo={demo}>
      <div className='grid gap-4 xl:grid-cols-[1fr_26rem]'>
        <Tarjeta titulo='Centros de operación'>
          <CatalogoRemoto
            tipo='centros'
            singular='el centro de operación'
            idCampo='codigo'
            filas={datos.centros}
            columnasForm={2}
            columnas={[col.codigo("codigo", "Código"), col.texto("nombre", "Nombre"), col.texto("unidad", "Unidad"), col.codigo("cuenta", "Cuenta contable"), col.texto("parafiscal", "Código parafiscal"), col.texto("division", "División")]}
            campos={[
              { id: "codigo", etiqueta: "Código", requerido: true },
              { id: "nombre", etiqueta: "Nombre", requerido: true },
              { id: "unidad", etiqueta: "Unidad", tipo: "select", opciones: datos.unidades.map((u) => String(u.nombre)) },
              { id: "cuenta", etiqueta: "Cuenta contable" },
              { id: "parafiscal", etiqueta: "Código parafiscal" },
              { id: "digito", etiqueta: "Dígito contable" },
              { id: "division", etiqueta: "División" },
              { id: "prefijo", etiqueta: "Prefijo de gasto" },
            ]}
          />
        </Tarjeta>
        <Tarjeta
          titulo='Subcentros'
          descripcion={sel ? `${sel.codigo} · ${sel.nombre}` : undefined}
          acciones={<Selector aria-label='Centro de operación' className='w-48' value={centro} onChange={(e) => setCentro(e.target.value)} opciones={datos.centros.map((c) => ({ valor: String(c.codigo), texto: `${c.codigo} · ${c.nombre}` }))} />}>
          <CatalogoRemoto
            key={centro}
            tipo='subcentros'
            singular='el subcentro'
            filas={datos.subcentros.filter((s) => s.centro === centro)}
            columnas={[col.texto("nombre", "Nombre")]}
            campos={[
              { id: "nombre", etiqueta: "Nombre", requerido: true },
              { id: "centro", etiqueta: "Centro de operación", tipo: "select", opciones: datos.centros.map((c) => String(c.codigo)), requerido: true },
            ]}
            buscar='Buscar subcentro'
          />
        </Tarjeta>
      </div>
    </Pagina>
  );
}
