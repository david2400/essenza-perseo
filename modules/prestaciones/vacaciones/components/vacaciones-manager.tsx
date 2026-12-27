"use client";

import * as React from "react";
import { Pagina, PestanaContenido, Pestanas } from "@/components/perseo";
import { programadasVacacionesServerAction, reintegrosVacacionesServerAction } from "@/app/[locale]/(protected)/prestaciones/vacaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { PendientesVacaciones } from "./pendientes-vacaciones";
import { ProgramacionJefe } from "./programacion-jefe";
import { ProgramadasVacaciones } from "./programadas-vacaciones";
import { ReintegrosVacaciones } from "./reintegros-vacaciones";
import { ReporteAsentadas, ReporteVacaciones } from "./reportes-vacaciones";
import type { ICandidatoReintegro, IEmpleadoVacaciones, IVacacionSinDisfrutar } from "../models/prestacion.interface";

/**
 * Vacaciones (Vacaciones_view.php e informes): pendientes, programadas sin disfrutar, reintegros, reportes y la
 * programación del jefe.
 */
export function VacacionesManager({ demo = true, unidades, empleados }: { demo?: boolean; unidades: { valor: string; texto: string }[]; empleados: IEmpleadoVacaciones[] }) {
  const [programadas, setProgramadas] = React.useState<IVacacionSinDisfrutar[] | null>(null);
  const [reintegros, setReintegros] = React.useState<ICandidatoReintegro[] | null>(null);

  const recargar = React.useCallback(async () => {
    const [p, r] = await Promise.all([ejecutarAccion(() => programadasVacacionesServerAction()), ejecutarAccion(() => reintegrosVacacionesServerAction())]);
    setProgramadas(p ?? []);
    setReintegros(r ?? []);
  }, []);
  React.useEffect(() => {
    void recargar();
  }, [recargar]);

  return (
    <Pagina eyebrow='Prestaciones sociales' titulo='Vacaciones' descripcion='Programación, reintegros, informes y programación de los jefes.' demo={demo}>
      <Pestanas
        defecto='pendientes'
        items={[
          { valor: "pendientes", texto: "Pendientes" },
          { valor: "programadas", texto: "Programadas sin disfrutar", conteo: programadas?.length },
          { valor: "reintegro", texto: "Reintegros", conteo: reintegros?.length },
          { valor: "reporte", texto: "Reporte" },
          { valor: "asentadas", texto: "Asentadas" },
          { valor: "jefe", texto: "Programación del jefe" },
        ]}>
        <PestanaContenido valor='pendientes'>
          <PendientesVacaciones unidades={unidades} empleados={empleados} alGrabar={() => void recargar()} />
        </PestanaContenido>
        <PestanaContenido valor='programadas'>
          <ProgramadasVacaciones filas={programadas} alCambiar={() => void recargar()} />
        </PestanaContenido>
        <PestanaContenido valor='reintegro'>
          <ReintegrosVacaciones filas={reintegros} alCambiar={() => void recargar()} />
        </PestanaContenido>
        <PestanaContenido valor='reporte'>
          <ReporteVacaciones empleados={empleados} />
        </PestanaContenido>
        <PestanaContenido valor='asentadas'>
          <ReporteAsentadas empleados={empleados} />
        </PestanaContenido>
        <PestanaContenido valor='jefe'>
          <ProgramacionJefe />
        </PestanaContenido>
      </Pestanas>
    </Pagina>
  );
}
