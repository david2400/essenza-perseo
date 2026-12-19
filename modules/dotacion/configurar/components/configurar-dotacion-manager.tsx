"use client";

import { Pagina, PestanaContenido, Pestanas, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

type Datos = Record<"dotaciones" | "tipos-dotacion" | "articulos" | "tipos-articulo" | "proveedores", Registro[]>;
const nombres = (rs: Registro[]) => rs.filter((r) => r.estado === "A").map((r) => String(r.nombre));

/** Configuración de dotaciones, artículos y proveedores. */
export function ConfigurarDotacionManager({ datos, demo = true }: { datos: Datos; demo?: boolean }) {
  return (
    <Pagina eyebrow='Dotación' titulo='Configurar dotación' descripcion='Dotaciones que se entregan por cargo, sus artículos y proveedores.' demo={demo}>
      <Pestanas
        items={[
          { valor: "dotaciones", texto: "Dotaciones" },
          { valor: "tipos-dotacion", texto: "Tipos de dotación" },
          { valor: "articulos", texto: "Artículos" },
          { valor: "tipos-articulo", texto: "Tipos de artículo" },
          { valor: "proveedores", texto: "Proveedores" },
        ]}>
        <PestanaContenido valor='dotaciones'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='dotaciones'
              singular='la dotación'
              filas={datos.dotaciones}
              columnas={[col.codigo("codigo", "Código"), col.texto("tipo", "Tipo de dotación"), col.texto("nombre", "Nombre"), col.dinero("valor", "Valor dotación"), col.numero("articulos", "Artículos")]}
              campos={[
                { id: "codigo", etiqueta: "Código", requerido: true },
                { id: "tipo", etiqueta: "Tipo de dotación", tipo: "select", opciones: nombres(datos["tipos-dotacion"]), requerido: true },
                { id: "nombre", etiqueta: "Nombre", requerido: true },
                { id: "valor", etiqueta: "Valor", tipo: "numero" },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='tipos-dotacion'>
          <Tarjeta>
            <CatalogoRemoto tipo='tipos-dotacion' singular='el tipo de dotación' filas={datos["tipos-dotacion"]} columnas={[col.id(), col.texto("nombre", "Nombre")]} campos={[{ id: "nombre", etiqueta: "Nombre", requerido: true }]} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='articulos'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='articulos'
              singular='el artículo'
              filas={datos.articulos}
              columnas={[col.id(), col.texto("nombre", "Artículo"), col.texto("tipo", "Tipo"), col.dinero("valor", "Valor unitario")]}
              campos={[
                { id: "nombre", etiqueta: "Artículo", requerido: true },
                { id: "tipo", etiqueta: "Tipo de artículo", tipo: "select", opciones: nombres(datos["tipos-articulo"]), requerido: true },
                { id: "valor", etiqueta: "Valor unitario", tipo: "numero" },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='tipos-articulo'>
          <Tarjeta>
            <CatalogoRemoto tipo='tipos-articulo' singular='el tipo de artículo' filas={datos["tipos-articulo"]} columnas={[col.id(), col.texto("nombre", "Nombre")]} campos={[{ id: "nombre", etiqueta: "Nombre", requerido: true }]} />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='proveedores'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='proveedores'
              singular='el proveedor'
              filas={datos.proveedores}
              columnas={[col.id(), col.texto("nombre", "Razón social"), col.texto("nit", "NIT"), col.texto("telefono", "Teléfono")]}
              campos={[
                { id: "nombre", etiqueta: "Razón social", requerido: true },
                { id: "nit", etiqueta: "NIT", requerido: true },
                { id: "telefono", etiqueta: "Teléfono" },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
