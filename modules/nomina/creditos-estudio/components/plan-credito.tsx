"use client";

import { CeldaPie, Datos, Tabla, cop, fecha, type Columna } from "@/components/perseo";
import type { ICuotaPlan, IPlanCredito } from "../models/credito.interface";

const columnas: Columna<ICuotaPlan>[] = [
  { id: "n", titulo: "#", valor: (c) => c.numero, alinear: "centro", ancho: "3rem" },
  { id: "clase", titulo: "Clase", valor: (c) => c.clase },
  { id: "fecha", titulo: "Fecha", valor: (c) => c.fecha, celda: (c) => fecha(c.fecha) },
  { id: "valor", titulo: "Cuota", valor: (c) => c.valor, celda: (c) => cop(c.valor), alinear: "der" },
  { id: "interes", titulo: "Interés", valor: (c) => c.interes, celda: (c) => cop(c.interes), alinear: "der" },
  { id: "saldo", titulo: "Saldo", valor: (c) => c.saldo, celda: (c) => cop(c.saldo), alinear: "der" },
];

/** Liquidación del crédito (tabla de amortización que devuelve el backend). */
export function PlanCredito({ plan, abono }: { plan: IPlanCredito; abono?: boolean }) {
  const total = plan.cuotas.reduce((s, c) => s + c.valor, 0);
  const interes = plan.cuotas.reduce((s, c) => s + c.interes, 0);
  return (
    <div className='space-y-3'>
      <Datos
        columnas={abono ? 4 : 3}
        items={[
          { etiqueta: "Última nómina", valor: fecha(plan.ultimaNomina) },
          { etiqueta: "Próxima nómina", valor: fecha(plan.proximaNomina) },
          { etiqueta: abono ? "Saldo a refinanciar" : "Valor del crédito", valor: cop(plan.valor) },
          ...(abono
            ? [
                { etiqueta: "Abono a capital", valor: cop(plan.abonoCapital) },
                { etiqueta: "Abono a interés", valor: cop(plan.abonoInteres) },
              ]
            : []),
        ]}
      />
      <Tabla
        densa
        columnas={columnas}
        filas={plan.cuotas}
        clave={(c) => c.numero}
        porPagina={30}
        exportar='plan-credito-estudio'
        vacio='El crédito queda sin cuotas pendientes.'
        pie={
          <>
            <CeldaPie colSpan={3}>Total</CeldaPie>
            <CeldaPie alinear='der'>{cop(total)}</CeldaPie>
            <CeldaPie alinear='der'>{cop(interes)}</CeldaPie>
            <CeldaPie />
          </>
        }
      />
    </div>
  );
}
