"use client";

import { Pagina, PestanaContenido, Pestanas, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

type Datos = Record<"puc" | "acumuladores" | "distribucion" | "conceptos" | "centros", Registro[]>;

/** Configuración contable: plan de cuentas por concepto, acumuladores y distribución por empleado. */
export function ConfiguracionContableManager({ datos, demo = true }: { datos: Datos; demo?: boolean }) {
  const conceptos = datos.conceptos.map((c) => String(c.abreviado));
  const centros = datos.centros.map((c) => ({ valor: String(c.codigo), texto: `${c.codigo} · ${c.nombre}` }));
  const nat = ["D", "C"];
  return (
    <Pagina eyebrow='Contabilidad' titulo='Configuración contable' descripcion='Cuentas que afecta cada concepto, acumuladores y distribución del costo por empleado.' demo={demo}>
      <Pestanas
        items={[
          { valor: "puc", texto: "Plan de cuentas (PUC afecta)" },
          { valor: "acumuladores", texto: "Acumuladores" },
          { valor: "distribucion", texto: "Distribución" },
        ]}>
        <PestanaContenido valor='puc'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='puc'
              singular='la cuenta'
              filas={datos.puc}
              columnasForm={2}
              columnas={[
                col.codigo("abreviado", "Concepto"),
                col.texto("nombre", "Nombre"),
                col.codigo("cuenta", "Nro. cuenta"),
                col.texto("naturaleza", "Nat."),
                col.texto("centroOperacion", "C. operación"),
                col.texto("centroCosto", "C. costo"),
                col.codigo("contrapartida", "Contrapartida"),
                col.texto("naturalezaContrapartida", "Nat. contrap."),
              ]}
              campos={[
                { id: "abreviado", etiqueta: "Concepto", tipo: "select", opciones: conceptos, requerido: true },
                { id: "nombre", etiqueta: "Nombre", requerido: true },
                { id: "cuenta", etiqueta: "Nro. cuenta", requerido: true },
                { id: "naturaleza", etiqueta: "Naturaleza", tipo: "select", opciones: nat, requerido: true },
                { id: "centroOperacion", etiqueta: "Centro de operación", tipo: "select", opciones: centros },
                { id: "centroCosto", etiqueta: "Centro de costo" },
                { id: "contrapartida", etiqueta: "Cuenta contrapartida" },
                { id: "naturalezaContrapartida", etiqueta: "Naturaleza contrapartida", tipo: "select", opciones: nat },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='acumuladores'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='acumuladores'
              singular='el acumulador'
              filas={datos.acumuladores}
              columnas={[col.id(), col.texto("nombre", "Acumulador"), col.numero("conceptos", "Conceptos")]}
              campos={[
                { id: "nombre", etiqueta: "Nombre", requerido: true },
                { id: "conceptos", etiqueta: "Nro. conceptos", tipo: "numero", soloLectura: true },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='distribucion'>
          <Tarjeta descripcion='La suma de porcentajes por empleado debe ser 100%.'>
            <CatalogoRemoto
              tipo='distribucion'
              singular='la distribución'
              filas={datos.distribucion}
              columnas={[col.texto("empleado", "Empleado"), col.texto("cedula", "Cédula"), col.texto("centroOperacion", "C. operación"), col.texto("centroCosto", "C. costo"), col.numero("porcentaje", "%")]}
              campos={[
                { id: "cedula", etiqueta: "Cédula", requerido: true },
                { id: "empleado", etiqueta: "Empleado", requerido: true },
                { id: "centroOperacion", etiqueta: "Centro de operación", tipo: "select", opciones: centros, requerido: true },
                { id: "centroCosto", etiqueta: "Centro de costo", requerido: true },
                { id: "porcentaje", etiqueta: "Porcentaje", tipo: "numero", requerido: true },
              ]}
            />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
