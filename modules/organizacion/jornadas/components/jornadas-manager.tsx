"use client";

import * as React from "react";
import { Pagina, Selector, Tarjeta, col, num, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";
import { DIAS_SEMANA, errorHorario, franjas, horasDia, leerHorario } from "@/server/domains/tablas/registros/horario";
import { HorarioSemanal } from "./horario-semanal";

const esFija = (r: Registro) => r.tipo === "Fija";
const esTurnos = (r: Registro) => r.tipo === "Turnos";

/** Jornadas laborales: horas de liquidación, reales, máximo por turno y horario semanal. */
export function JornadasManager({ datos, demo = true }: { datos: Record<"jornadas", Registro[]>; demo?: boolean }) {
  const jornadas = datos.jornadas;
  const [selId, setSelId] = React.useState(String(jornadas[0]?.id ?? ""));
  const sel = jornadas.find((j) => String(j.id) === selId) ?? jornadas[0];
  const dias = leerHorario(sel?.horario);
  const total = dias.reduce((s, d) => s + horasDia(d), 0);

  return (
    <Pagina eyebrow='Organización' titulo='Jornadas' descripcion='Jornadas de trabajo que se asignan al contrato y que usa la programación de turnos.' demo={demo}>
      <Tarjeta>
        <CatalogoRemoto
          tipo='jornadas'
          singular='la jornada'
          filas={jornadas}
          columnasForm={2}
          columnas={[
            col.texto("nombre", "Descripción", { fija: true }),
            col.texto("tipo", "Tipo"),
            col.numero("horasLiquidacion", "Horas liquidación"),
            col.numero("horasReales", "Horas reales"),
            col.numero("horasMaxTurno", "Horas máx. turno"),
            col.texto("dominical", "Día dominical"),
          ]}
          campos={[
            { id: "nombre", etiqueta: "Descripción", requerido: true, completo: true },
            // Como en el PHP, el tipo se elige al crear y después no cambia.
            { id: "tipo", etiqueta: "Tipo de jornada", tipo: "select", opciones: ["Fija", "Turnos", "Por horas"], requerido: true, soloLectura: (r) => r.id !== undefined },
            { id: "vacaciones", etiqueta: "Días que cuentan para vacaciones", tipo: "select", opciones: ["Lunes a sábado", "Lunes a viernes"], requerido: true },
            { id: "horasLiquidacion", etiqueta: "Horas liquidación", tipo: "numero", requerido: true },
            {
              id: "horasReales",
              etiqueta: "Horas reales",
              tipo: "numero",
              requerido: true,
              validar: (v, r) => {
                if (v === undefined || v === null || v === "") return undefined;
                if (!Number.isInteger(Number(v))) return "Escriba un número entero.";
                return Number(v) > Number(r.horasLiquidacion ?? 0) ? "No puede ser mayor que las horas de liquidación." : undefined;
              },
            },
            { id: "dominical", etiqueta: "Día dominical", tipo: "select", opciones: ["No definido", ...DIAS_SEMANA], requerido: true, visible: (r) => !esTurnos(r) },
            { id: "horasMaxTurno", etiqueta: "Horas máximas por turno", tipo: "numero", visible: (r) => !esFija(r) },
            { id: "horasMinTurno", etiqueta: "Horas mínimas por turno", tipo: "numero", visible: (r) => !esFija(r) },
            { id: "promedioSemana", etiqueta: "Horas promedio semana", tipo: "numero", visible: esTurnos },
            { id: "horasMaxSemana", etiqueta: "Horas máximas semana", tipo: "numero", visible: esTurnos },
            { id: "horasMinSemana", etiqueta: "Horas mínimas semana", tipo: "numero", visible: esTurnos },
            { id: "cierre", etiqueta: "Cierre", tipo: "select", opciones: ["Quincenal", "Mensual"], requerido: true },
            { id: "pagarEn", etiqueta: "Pagar en", tipo: "select", opciones: ["1ra quincena", "2da quincena", "Distribuido"] },
            { id: "sumaFestivo", etiqueta: "Sumar festivo", tipo: "switch", ayuda: "Suma el mínimo de horas por día en los festivos.", visible: esTurnos },
            {
              id: "horario",
              etiqueta: "Horario por día",
              completo: true,
              visible: esFija,
              ayuda: "Horas entre 05:00 y 19:59. Deje vacío el día que no se trabaja.",
              validar: errorHorario,
              control: ({ id, valor, alCambiar, invalido, registro }) => <HorarioSemanal id={id} valor={valor} alCambiar={alCambiar} invalido={invalido} dominical={registro.dominical} />,
            },
          ]}
        />
      </Tarjeta>
      <Tarjeta
        titulo='Horario semanal'
        descripcion={`Total semanal: ${num(total)} horas`}
        acciones={<Selector aria-label='Jornada' className='w-60' value={String(sel?.id ?? "")} onChange={(e) => setSelId(e.target.value)} opciones={jornadas.map((j) => ({ valor: String(j.id), texto: String(j.nombre) }))} />}>
        <ul className='flex flex-col gap-2'>
          {dias.map((d, i) => {
            const tramos = franjas(d);
            return (
              <li key={DIAS_SEMANA[i]} className='grid grid-cols-[6rem_1fr_3.5rem] items-center gap-3 text-sm sm:grid-cols-[6rem_14rem_1fr_3.5rem]'>
                <span className='font-medium text-foreground'>{DIAS_SEMANA[i]}</span>
                <span className='tabular-nums text-muted-foreground'>{tramos.length ? tramos.map((t) => t.texto).join(" y ") : "Sin horario"}</span>
                <span className='relative hidden h-2.5 overflow-hidden rounded-full bg-muted sm:block'>
                  {tramos.map((t) => {
                    const izq = (t.ini / 1440) * 100;
                    return <span key={t.ini} className='absolute inset-y-0 rounded-full bg-primary' style={{ left: `${izq}%`, width: `${Math.min(((t.fin - t.ini) / 1440) * 100, 100 - izq)}%` }} />;
                  })}
                </span>
                <span className='text-right tabular-nums text-muted-foreground'>{num(horasDia(d))} h</span>
              </li>
            );
          })}
        </ul>
      </Tarjeta>
    </Pagina>
  );
}
