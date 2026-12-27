"use client";

import * as React from "react";
import { HiOutlineArrowLeft } from "react-icons/hi2";
import { Boton, CeldaPie, Persona, Tabla, Tarjeta, cop, fecha, num, type Columna } from "@/components/perseo";
import { areasPrestacionServerAction, personasAreaPrestacionServerAction } from "@/app/[locale]/(protected)/prestaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import type { ConceptoPrestacion, IAreaPrestacion, IFiltroPrestacion, IPersonaAreaPrestacion } from "@/server/domains/prestaciones/types";

const NOMBRES: Record<ConceptoPrestacion, string> = { SEVERANCE: "Cesantías", INTEREST: "Intereses", PREMIUM: "Prima" };

/**
 * Desglose de un concepto por área y por persona (detalleCesantias / detallePrimas, funciones Cesantias,
 * Intereses, Primas y detallePersona del PHP). Al elegir una persona se abre su detallado.
 */
export function DesgloseAreas({
  concepto,
  filtro,
  unidad,
  alCerrar,
  alElegirPersona,
}: {
  concepto: ConceptoPrestacion;
  filtro: IFiltroPrestacion;
  unidad: { id: number; nombre: string };
  alCerrar: () => void;
  alElegirPersona: (p: IPersonaAreaPrestacion) => void;
}) {
  const [areas, setAreas] = React.useState<IAreaPrestacion[] | null>(null);
  const [area, setArea] = React.useState<IAreaPrestacion | null>(null);
  const [personas, setPersonas] = React.useState<IPersonaAreaPrestacion[] | null>(null);
  const f = React.useMemo(() => ({ ...filtro, unidadId: unidad.id }), [filtro, unidad.id]);

  React.useEffect(() => {
    setAreas(null);
    setArea(null);
    let vigente = true;
    ejecutarAccion(() => areasPrestacionServerAction(concepto, f)).then((r) => vigente && setAreas(r ?? []));
    return () => {
      vigente = false;
    };
  }, [concepto, f]);

  const abrirArea = async (a: IAreaPrestacion) => {
    setArea(a);
    setPersonas(null);
    setPersonas((await ejecutarAccion(() => personasAreaPrestacionServerAction(concepto, a.areaId, f))) ?? []);
  };

  const colAreas: Columna<IAreaPrestacion>[] = [
    { id: "area", titulo: "Área", valor: (a) => a.area },
    { id: "per", titulo: "Personas", valor: (a) => a.personas, celda: (a) => num(a.personas), alinear: "der" },
    { id: "val", titulo: "Valor", valor: (a) => a.valor, celda: (a) => <span className='font-semibold'>{cop(a.valor)}</span>, alinear: "der" },
  ];
  const colPersonas: Columna<IPersonaAreaPrestacion>[] = [
    { id: "nom", titulo: "Funcionario", valor: (p) => `${p.nombre} ${p.cedula}`, celda: (p) => <Persona nombre={p.nombre} detalle={`CC ${p.cedula}`} /> },
    { id: "ini", titulo: "Ini. contrato", valor: (p) => p.inicioContrato, celda: (p) => fecha(p.inicioContrato) },
    { id: "sal", titulo: "Salario", valor: (p) => p.salario, celda: (p) => cop(p.salario), alinear: "der" },
    { id: "can", titulo: "Cantidad", valor: (p) => p.cantidad, celda: (p) => num(p.cantidad), alinear: "der" },
    { id: "val", titulo: "Valor", valor: (p) => p.valor, celda: (p) => <span className='font-semibold'>{cop(p.valor)}</span>, alinear: "der" },
  ];

  return (
    <Tarjeta
      titulo={area ? `${NOMBRES[concepto]} · ${unidad.nombre} · ${area.area}` : `${NOMBRES[concepto]} por área · ${unidad.nombre}`}
      descripcion={area ? "Seleccione un funcionario para ver su detallado." : "Seleccione un área para ver sus funcionarios."}
      acciones={
        <Boton variante='fantasma' icono={HiOutlineArrowLeft} onClick={() => (area ? setArea(null) : alCerrar())}>
          {area ? "Áreas" : "Cerrar"}
        </Boton>
      }
      sinPadding>
      {area ? (
        <Tabla
          columnas={colPersonas}
          filas={personas ?? []}
          clave={(p) => p.empleadoId}
          buscar='Buscar funcionario'
          exportar={`prestacion-${concepto.toLowerCase()}-${area.area}`}
          alSeleccionar={alElegirPersona}
          vacio={personas ? "Sin funcionarios." : "Cargando…"}
          pie={
            personas?.length ? (
              <>
                <CeldaPie colSpan={4}>Total</CeldaPie>
                <CeldaPie alinear='der'>{cop(personas.reduce((s, p) => s + p.valor, 0))}</CeldaPie>
              </>
            ) : undefined
          }
        />
      ) : (
        <Tabla
          columnas={colAreas}
          filas={areas ?? []}
          clave={(a) => `${a.unidadId}-${a.areaId}`}
          alSeleccionar={(a) => void abrirArea(a)}
          vacio={areas ? "Sin áreas con valores." : "Cargando…"}
          pie={
            areas?.length ? (
              <>
                <CeldaPie>Total</CeldaPie>
                <CeldaPie alinear='der'>{num(areas.reduce((s, a) => s + a.personas, 0))}</CeldaPie>
                <CeldaPie alinear='der'>{cop(areas.reduce((s, a) => s + a.valor, 0))}</CeldaPie>
              </>
            ) : undefined
          }
        />
      )}
    </Tarjeta>
  );
}
