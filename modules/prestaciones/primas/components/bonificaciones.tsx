"use client";

import * as React from "react";
import { HiOutlineCheck, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Boton, Campo, Casilla, CeldaPie, Entrada, Persona, Selector, Tabla, Tarjeta, cop, fecha, notificar, num, type Columna, Indicacion } from "@/components/perseo";
import { candidatosBonificacionServerAction, grabarBonificacionServerAction } from "@/app/[locale]/(protected)/prestaciones/actions";
import { ejecutarAccion } from "@/modules/shared/utils/feedback";
import { ANIOS } from "@/modules/prestaciones/consultas";
import type { ICandidatoBonificacion } from "@/server/domains/prestaciones/types";

/**
 * Quinquenios (concepto 95) y primas extralegales (concepto 96) del PHP: se consultan los candidatos, se marcan
 * los que se pagan (con su valor editable) y se graban como novedad con la fecha que afecta.
 */
export function Bonificaciones({ clase }: { clase: "quinquenio" | "extralegal" }) {
  const [anio, setAnio] = React.useState(String(new Date().getFullYear()));
  const [semestre, setSemestre] = React.useState("2");
  const [filas, setFilas] = React.useState<ICandidatoBonificacion[] | null>(null);
  const [marcados, setMarcados] = React.useState<Set<number>>(new Set());
  const [valores, setValores] = React.useState<Record<number, string>>({});
  const [fechaAfecta, setFechaAfecta] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);
  const extralegal = clase === "extralegal";

  const consultar = async () => {
    setOcupado(true);
    const r = await ejecutarAccion(() => candidatosBonificacionServerAction(clase, Number(anio), extralegal ? Number(semestre) : undefined));
    setOcupado(false);
    setFilas(r ?? []);
    setMarcados(new Set());
    setValores(Object.fromEntries((r ?? []).map((c) => [c.empleadoId, String(c.valor)])));
  };

  const valorDe = (c: ICandidatoBonificacion) => Number(valores[c.empleadoId] ?? c.valor);
  const seleccion = (filas ?? []).filter((c) => marcados.has(c.empleadoId));
  const alternar = (id: number) => setMarcados((m) => (m.has(id) ? new Set([...m].filter((x) => x !== id)) : new Set([...m, id])));

  const grabar = async () => {
    if (!fechaAfecta) return notificar("Debe indicar la fecha que afecta", "error");
    if (seleccion.length === 0) return notificar("Seleccione al menos un funcionario", "error");
    setOcupado(true);
    const r = await ejecutarAccion(() =>
      grabarBonificacionServerAction(clase, { fechaAfecta, anio: Number(anio), semestre: extralegal ? Number(semestre) : undefined, items: seleccion.map((c) => ({ empleadoId: c.empleadoId, valor: valorDe(c) })) }),
    );
    setOcupado(false);
    if (r) {
      notificar(r.mensaje || `${r.creadas} novedad(es) grabadas.`);
      void consultar();
    }
  };

  const todos = filas !== null && filas.length > 0 && marcados.size === filas.length;
  const columnas: Columna<ICandidatoBonificacion>[] = [
    {
      id: "sel",
      titulo: <Casilla aria-label='Seleccionar todos' checked={todos} onChange={() => setMarcados(todos ? new Set() : new Set((filas ?? []).map((c) => c.empleadoId)))} />,
      celda: (c) => <Casilla aria-label={`Seleccionar ${c.nombre}`} checked={marcados.has(c.empleadoId)} onChange={() => alternar(c.empleadoId)} />,
      ancho: "2.5rem",
    },
    { id: "n", titulo: "Funcionario", valor: (c) => `${c.nombre} ${c.cedula}`, celda: (c) => <Persona nombre={c.nombre} detalle={`CC ${c.cedula}`} /> },
    { id: "i", titulo: "Ini. contrato", valor: (c) => c.inicioContrato, celda: (c) => fecha(c.inicioContrato) },
    { id: "a", titulo: "Años", valor: (c) => c.anios, celda: (c) => num(c.anios), alinear: "der" },
    { id: "s", titulo: "Salario", valor: (c) => c.salario, celda: (c) => cop(c.salario), alinear: "der" },
    {
      id: "v",
      titulo: "Valor",
      valor: (c) => valorDe(c),
      alinear: "der",
      celda: (c) => <Entrada aria-label={`Valor para ${c.nombre}`} type='number' min={0} className='h-8 w-36 text-right' value={valores[c.empleadoId] ?? ""} onChange={(e) => setValores((v) => ({ ...v, [c.empleadoId]: e.target.value }))} />,
    },
  ];

  return (
    <Tarjeta
      titulo={extralegal ? "Primas extralegales" : "Quinquenios"}
      descripcion={extralegal ? "Funcionarios con prima extralegal del semestre (corte 20 de diciembre en el segundo semestre)." : "Funcionarios que cumplen 5, 10, 15… años en el año. Valor: salario × 2 (2,5 desde 20 años) × 1,1767."}
      sinPadding>
      <div className='flex flex-wrap items-end gap-3 border-b p-4'>
        <Campo etiqueta='Año' htmlFor={`${clase}-anio`} className='w-28'>
          <Selector id={`${clase}-anio`} value={anio} onChange={(e) => setAnio(e.target.value)} opciones={ANIOS} />
        </Campo>
        {extralegal ? (
          <Campo etiqueta='Semestre' htmlFor={`${clase}-sem`} className='w-36'>
            <Selector id={`${clase}-sem`} value={semestre} onChange={(e) => setSemestre(e.target.value)} opciones={[{ valor: "1", texto: "Enero – junio" }, { valor: "2", texto: "Julio – diciembre" }]} />
          </Campo>
        ) : null}
        <Boton variante='secundario' icono={HiOutlineMagnifyingGlass} onClick={consultar} disabled={ocupado}>
          Consultar
        </Boton>
        <div className='ml-auto flex items-end gap-3'>
          <Campo etiqueta='Fecha que afecta' requerido htmlFor={`${clase}-fecha`}>
            <Entrada id={`${clase}-fecha`} type='date' value={fechaAfecta} onChange={(e) => setFechaAfecta(e.target.value)} />
          </Campo>
          <Boton variante='primario' icono={HiOutlineCheck} onClick={grabar} disabled={ocupado || seleccion.length === 0}>
            Grabar ({seleccion.length})
          </Boton>
        </div>
      </div>
      {filas || ocupado ? null : (
        <Indicacion titulo='Consulte los funcionarios' className='m-4'>
          {extralegal ? "Elija el año y el semestre" : "Elija el año"} y pulse Consultar. Después marque a quiénes se les graba el pago.
        </Indicacion>
      )}
      {filas ? (
        <Tabla
          columnas={columnas}
          filas={filas}
          clave={(c) => c.empleadoId}
          buscar='Buscar funcionario'
          exportar={`${clase}-${anio}`}
          vacio='No hay funcionarios para el periodo.'
          pie={
            <>
              <CeldaPie colSpan={5}>Seleccionados</CeldaPie>
              <CeldaPie alinear='der'>{cop(seleccion.reduce((s, c) => s + valorDe(c), 0))}</CeldaPie>
            </>
          }
        />
      ) : (
        <p className='p-4 text-sm text-muted-foreground'>Consulte el periodo para ver los funcionarios.</p>
      )}
    </Tarjeta>
  );
}
