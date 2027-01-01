"use client";

import { Aviso, Pagina, Tarjeta, col, type CampoCatalogo, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";

const APORTES = [
  ["sena", "SENA"],
  ["icbf", "ICBF"],
  ["caja", "Caja"],
  ["salud", "Salud"],
  ["afp", "AFP"],
  ["arl", "ARL"],
  ["prima", "Prima"],
  ["cesantias", "Cesantías"],
  ["vacaciones", "Vacaciones"],
  ["transporte", "Auxilio de transporte"],
  ["integral", "Salario integral"],
] as const;

/** Tipos de contrato y los aportes/prestaciones que liquida cada uno. */
export function TiposContratoManager({ datos, demo = true }: { datos: Record<"tipos-contrato" | "frecuencias", Registro[]>; demo?: boolean }) {
  const frecuencias = datos.frecuencias.filter((f) => f.estado === "A").map((f) => String(f.nombre));
  const campos: CampoCatalogo[] = [
    { id: "nombre", etiqueta: "Descripción", requerido: true, completo: true },
    { id: "tipoLegal", etiqueta: "Tipo legal", tipo: "select", opciones: ["Término indefinido", "Término fijo", "Obra o labor", "Aprendizaje", "Prestación de servicios"], requerido: true },
    { id: "liquidacion", etiqueta: "Tipo de liquidación", tipo: "select", opciones: ["Fija", "Indefinida"], requerido: true },
    { id: "base", etiqueta: "Tipo base salario", tipo: "select", opciones: ["Salario fijo", "Por horas", "Por horas extendido"], requerido: true },
    { id: "codigoCotizante", etiqueta: "Tipo de cotizante PILA" },
    { id: "frecuencia", etiqueta: "Frecuencia de pago", tipo: "select", opciones: frecuencias, requerido: true, ayuda: "Al crear el empleado la frecuencia se toma del tipo de contrato." },
    { id: "exoneracion", etiqueta: "Exoneración de parafiscales", tipo: "select", opciones: ["Sí", "No"], requerido: true },
    ...APORTES.map(([id, etiqueta]): CampoCatalogo => ({ id, etiqueta: `Aplica ${etiqueta}`, tipo: "switch" })),
  ];
  return (
    <Pagina eyebrow='Organización' titulo='Tipos de contrato' descripcion='Cada tipo de contrato define cómo se liquida y qué aportes y prestaciones causa.' demo={demo}>
      <Aviso tono='info'>Los tipos 4 (Aprendiz SENA etapa lectiva) y 21 (Pasante) exigen fecha de inicio de etapa productiva en el contrato del empleado.</Aviso>
      <Tarjeta>
        <CatalogoRemoto
          tipo='tipos-contrato'
          singular='el tipo de contrato'
          filas={datos["tipos-contrato"]}
          columnasForm={2}
          columnas={[
            col.id(),
            col.texto("nombre", "Descripción", { fija: true }),
            col.texto("tipoLegal", "Tipo legal"),
            col.texto("liquidacion", "Tipo liquidación"),
            col.texto("base", "Base salario"),
            col.texto("frecuencia", "Frecuencia"),
            ...APORTES.map(([id, t]) => col.si(id, t)),
            col.texto("exoneracion", "Exoneración parafiscales"),
          ]}
          campos={campos}
        />
      </Tarjeta>
    </Pagina>
  );
}
