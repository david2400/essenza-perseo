"use client";

import { Pagina, PestanaContenido, Pestanas, Tarjeta, col, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";
import type { IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import type { ICentroContable, IConceptoContable, IDistribucion, IGrupoConceptos } from "@/server/domains/contabilidad/catalogos/types";
import { DistribucionContable } from "./distribucion-contable";
import { GruposConceptos } from "./grupos-conceptos";

type Datos = Record<"puc" | "conceptos" | "centros", Registro[]>;
export interface ICatalogosContables {
  grupos: IGrupoConceptos[];
  distribuciones: IDistribucion[];
  conceptos: IConceptoContable[];
  centros: ICentroContable[];
  empleados: IEmpleadoBusqueda[];
}

/** Configuración contable: plan de cuentas por concepto, grupos de conceptos y distribución contable. */
export function ConfiguracionContableManager({ datos, catalogos, demo = true }: { datos: Datos; catalogos: ICatalogosContables; demo?: boolean }) {
  const conceptos = datos.conceptos.map((c) => String(c.abreviado));
  const centros = datos.centros.map((c) => ({ valor: String(c.codigo), texto: `${c.codigo} · ${c.nombre}` }));
  const nat = ["D", "C"];
  return (
    <Pagina eyebrow='Contabilidad' titulo='Configuración contable' descripcion='Cuentas que afecta cada concepto, grupos de conceptos y distribución contable del costo.' demo={demo}>
      <Pestanas
        items={[
          { valor: "puc", texto: "Plan de cuentas (PUC afecta)" },
          { valor: "acumuladores", texto: "Grupos de conceptos" },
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
          <GruposConceptos inicial={catalogos.grupos} />
        </PestanaContenido>
        <PestanaContenido valor='distribucion'>
          <DistribucionContable inicial={catalogos.distribuciones} conceptos={catalogos.conceptos} centros={catalogos.centros} empleados={catalogos.empleados} />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
