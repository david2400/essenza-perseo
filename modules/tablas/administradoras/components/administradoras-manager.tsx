"use client";

import { Pagina, PestanaContenido, Pestanas, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

type Tipo = "eps" | "afp" | "cesantias" | "cajas" | "arl";
const TABS: { tipo: Tipo; texto: string; singular: string }[] = [
  { tipo: "eps", texto: "EPS", singular: "la EPS" },
  { tipo: "afp", texto: "AFP", singular: "el fondo de pensiones" },
  { tipo: "cesantias", texto: "Fondos de cesantías", singular: "el fondo de cesantías" },
  { tipo: "cajas", texto: "Cajas de compensación", singular: "la caja de compensación" },
  { tipo: "arl", texto: "ARL", singular: "la ARL" },
];

/** Administradoras de seguridad social y tarifas ARL. */
export function AdministradorasManager({ datos }: { datos: Record<Tipo | "tarifas-arl", Registro[]> }) {
  return (
    <Pagina eyebrow='Tablas' titulo='Administradoras de seguridad social' descripcion='Código de administradora y NIT que se reportan en la planilla PILA.' demo>
      <Pestanas variante='segmentos' items={[...TABS.map((t) => ({ valor: t.tipo, texto: t.texto })), { valor: "tarifas", texto: "Tarifas ARL" }]}>
        {TABS.map((t) => (
          <PestanaContenido key={t.tipo} valor={t.tipo}>
            <Tarjeta>
              <CatalogoRemoto
                tipo={t.tipo}
                singular={t.singular}
                filas={datos[t.tipo]}
                columnas={[col.id(), col.texto("nombre", "Nombre"), col.codigo("codigo", "Código administradora"), col.texto("nit", "NIT")]}
                campos={[
                  { id: "nombre", etiqueta: "Nombre", requerido: true },
                  { id: "codigo", etiqueta: "Código administradora", requerido: true, ayuda: "Código PILA de la administradora." },
                  { id: "nit", etiqueta: "NIT con dígito de verificación", requerido: true },
                ]}
              />
            </Tarjeta>
          </PestanaContenido>
        ))}
        <PestanaContenido valor='tarifas'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='tarifas-arl'
              singular='la tarifa'
              filas={datos["tarifas-arl"]}
              columnas={[col.id(), col.texto("nombre", "Nombre"), col.texto("clase", "Clase"), col.numero("porcentaje", "%")]}
              campos={[
                { id: "nombre", etiqueta: "Nombre", requerido: true },
                { id: "clase", etiqueta: "Clase de riesgo", tipo: "select", opciones: ["I", "II", "III", "IV", "V"], requerido: true },
                { id: "porcentaje", etiqueta: "Porcentaje", tipo: "numero", requerido: true },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
