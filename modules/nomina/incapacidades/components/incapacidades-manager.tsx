"use client";

import * as React from "react";
import { Pagina, PestanaContenido, Pestanas } from "@/components/perseo";
import type { IAdministradora, IEmpleadoIc } from "../models/incapacidad.interface";
import { CtxIc } from "./comun";
import { ReporteCartera } from "./reporte-cartera";
import { GrabarPagos } from "./grabar-pagos";
import { CruzarPagos } from "./cruzar-pagos";
import { GestionCartera } from "./gestion-cartera";

/**
 * Cartera de incapacidades (Incapacidad_controller::cartera del PHP): cobro a EPS y ARL de lo pagado en nómina.
 * Pestañas: reporte IC, grabar pagos, cruzar pagos y grabar las novedades, gestión de cartera.
 */
export function IncapacidadesManager({ demo = true, empleados, administradoras }: { demo?: boolean; empleados: IEmpleadoIc[]; administradoras: IAdministradora[] }) {
  const ctx = React.useMemo(() => {
    const porId = new Map(empleados.map((e) => [e.id, e]));
    return { empleados, administradoras, nombre: (id: number, cedula?: string) => porId.get(id)?.nombre ?? cedula ?? String(id) };
  }, [empleados, administradoras]);
  return (
    <CtxIc.Provider value={ctx}>
      <Pagina eyebrow='Nómina' titulo='Cartera de incapacidades' descripcion='Pagos de EPS y ARL por incapacidades y licencias, cruce contra lo pagado en nómina y gestión del saldo por cobrar.' demo={demo}>
        <Pestanas
          defecto='reporte'
          items={[
            { valor: "reporte", texto: "Reporte IC" },
            { valor: "grabar", texto: "Grabar pagos" },
            { valor: "cruzar", texto: "Cruzar pagos y grabar novedades" },
            { valor: "gestion", texto: "Gestión cartera IC" },
          ]}>
          <PestanaContenido valor='reporte'>
            <ReporteCartera />
          </PestanaContenido>
          <PestanaContenido valor='grabar'>
            <GrabarPagos />
          </PestanaContenido>
          <PestanaContenido valor='cruzar'>
            <CruzarPagos />
          </PestanaContenido>
          <PestanaContenido valor='gestion'>
            <GestionCartera />
          </PestanaContenido>
        </Pestanas>
      </Pagina>
    </CtxIc.Provider>
  );
}
