"use client";

import { Pagina, PestanaContenido, Pestanas } from "@/components/perseo";
import type { IEmpleadoBusqueda } from "@/modules/shared/components/buscador-empleado";
import type { ICentroContable, IConceptoContable, IDistribucion, IFilaPlan, IGrupoConceptos, IPlanCuentas } from "@/server/domains/contabilidad/catalogos/types";
import { DistribucionContable } from "./distribucion-contable";
import { GruposConceptos } from "./grupos-conceptos";
import { PlanesCuentas } from "./planes-cuentas";

export interface ICatalogosContables {
  planes: IPlanCuentas[];
  filasPlan: IFilaPlan[];
  grupos: IGrupoConceptos[];
  distribuciones: IDistribucion[];
  conceptos: IConceptoContable[];
  centros: ICentroContable[];
  empleados: IEmpleadoBusqueda[];
}

/** Configuración contable: planes de cuentas, grupos de conceptos y distribución contable. */
export function ConfiguracionContableManager({ catalogos, demo = true }: { catalogos: ICatalogosContables; demo?: boolean }) {
  return (
    <Pagina eyebrow='Contabilidad' titulo='Configuración contable' descripcion='Planes de cuentas que se asignan a los empleados, grupos de conceptos y distribución contable del costo.' demo={demo}>
      <Pestanas
        items={[
          { valor: "puc", texto: "Planes de cuentas" },
          { valor: "acumuladores", texto: "Grupos de conceptos" },
          { valor: "distribucion", texto: "Distribución" },
        ]}>
        <PestanaContenido valor='puc'>
          <PlanesCuentas inicial={catalogos.planes} filas={catalogos.filasPlan} />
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
