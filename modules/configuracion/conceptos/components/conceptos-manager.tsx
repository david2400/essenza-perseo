"use client";

import * as React from "react";
import { Pagina, Pill, Selector, Tarjeta, col, type CampoCatalogo, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

const AFECTA: [string, string][] = [
  ["constituyeSalario", "Constituye salario"],
  ["afectaCesantias", "Afecta cesantías"],
  ["afectaPrima", "Afecta prima"],
  ["afectaVacaciones", "Afecta vacaciones"],
  ["afectaSeguridadSocial", "Afecta seguridad social"],
];

/** Conceptos de nómina (devengos y deducciones) y su comportamiento en la liquidación. */
export function ConceptosManager({ datos }: { datos: Record<"conceptos", Registro[]> }) {
  const [tipo, setTipo] = React.useState("");
  const campos: CampoCatalogo[] = [
    { id: "id", etiqueta: "Código", requerido: true },
    { id: "abreviado", etiqueta: "Abreviado", requerido: true },
    { id: "nombre", etiqueta: "Nombre", requerido: true, completo: true },
    { id: "tipo", etiqueta: "Tipo", tipo: "select", opciones: ["Devengo", "Deducción"], requerido: true },
    { id: "prioridad", etiqueta: "Prioridad", tipo: "numero" },
    { id: "nit", etiqueta: "NIT tercero" },
    { id: "cuenta", etiqueta: "Cuenta contable" },
    { id: "grupo", etiqueta: "Grupo", tipo: "select", opciones: ["Devengados", "Deducciones", "Aportes", "Provisiones"] },
    ...AFECTA.map(([id, etiqueta]): CampoCatalogo => ({ id, etiqueta, tipo: "switch" })),
  ];
  return (
    <Pagina eyebrow='Configuración' titulo='Conceptos de nómina' descripcion='Cada concepto define si es devengo o deducción, su prioridad y cómo afecta prestaciones y aportes.' demo>
      <Tarjeta>
        <CatalogoRemoto
          tipo='conceptos'
          singular='el concepto'
          filas={datos.conceptos.filter((c) => !tipo || c.tipo === tipo)}
          columnasForm={2}
          porPagina={15}
          exportar='conceptos-nomina'
          barra={<Selector aria-label='Tipo' className='w-36' value={tipo} onChange={(e) => setTipo(e.target.value)} opciones={["Devengo", "Deducción"]} vacio='Todos' />}
          columnas={[
            col.codigo("id", "Id"),
            col.texto("abreviado", "Abreviado"),
            { id: "tipo", titulo: "Tipo", valor: (r) => String(r.tipo), celda: (r) => <Pill tono={r.tipo === "Devengo" ? "exito" : "peligro"}>{String(r.tipo)}</Pill> },
            col.texto("nombre", "Nombre"),
            col.si("constituyeSalario", "Salario"),
            col.numero("prioridad", "Prioridad"),
            col.texto("nit", "NIT tercero"),
            col.codigo("cuenta", "Cuenta"),
            col.texto("grupo", "Grupo"),
          ]}
          campos={campos}
        />
      </Tarjeta>
    </Pagina>
  );
}
