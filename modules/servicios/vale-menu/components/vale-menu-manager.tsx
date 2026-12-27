"use client";

import { Pagina, PestanaContenido, Pestanas } from "@/components/perseo";
import { AutorizacionMenu } from "./autorizacion-menu";
import { ContabilizacionMenu } from "./contabilizacion-menu";
import { EntregaMenu } from "./entrega-menu";
import { NovedadesMenu } from "./novedades-menu";
import { ReportesMenu } from "./reportes-menu";
import type { ICentroMenu, IEmpleadoMenu, IParametroContableMenu, IValeMenu } from "../models/vale-menu.interface";

/** Vale menú del restaurante: autorización por días, entrega, contabilización y reportes, como en el PHP. */
export function ValeMenuManager({
  demo = true,
  centros,
  empleados,
  entregasHoy,
  parametros,
  centrosNovedad,
}: {
  demo?: boolean;
  centros: ICentroMenu[];
  empleados: IEmpleadoMenu[];
  entregasHoy: IValeMenu[];
  parametros: IParametroContableMenu[];
  centrosNovedad: string[];
}) {
  return (
    <Pagina eyebrow='Servicios' titulo='Vale menú' descripcion='Autorización de vales por día, entrega en el restaurante, causación contable y reportes.' demo={demo}>
      <Pestanas
        items={[
          { valor: "autorizar", texto: "Autorización" },
          { valor: "entregar", texto: "Entrega", conteo: entregasHoy.length },
          { valor: "contabilidad", texto: "Contabilización" },
          { valor: "novedades", texto: "Novedades de nómina" },
          { valor: "reportes", texto: "Reportes" },
        ]}>
        <PestanaContenido valor='autorizar'>
          <AutorizacionMenu empleados={empleados} centros={centros} />
        </PestanaContenido>
        <PestanaContenido valor='entregar'>
          <EntregaMenu empleados={empleados} inicial={entregasHoy} />
        </PestanaContenido>
        <PestanaContenido valor='contabilidad' className='flex flex-col gap-4'>
          <ContabilizacionMenu inicial={parametros} centros={centros} />
        </PestanaContenido>
        <PestanaContenido valor='novedades'>
          <NovedadesMenu centros={centrosNovedad} />
        </PestanaContenido>
        <PestanaContenido valor='reportes'>
          <ReportesMenu />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
