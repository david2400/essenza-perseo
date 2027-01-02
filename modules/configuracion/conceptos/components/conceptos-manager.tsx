"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HiOutlineAdjustmentsHorizontal } from "react-icons/hi2";
import { BotonIcono, Pagina, PestanaContenido, Pestanas, Pill, Selector, Tarjeta, col, type CampoCatalogo, type Registro } from "@/components/perseo";
import { CatalogoRemoto } from "@/modules/shared";
import type { IPapelesConceptos } from "../models/conceptos.interface";
import { AjustesConcepto } from "./ajustes-concepto";
import { PapelesConceptos } from "./papeles-conceptos";

const AFECTA: [string, string][] = [
  ["gravable", "Gravable (retención)"],
  ["baseSeguridadSocial", "Base de seguridad social"],
  ["baseParafiscal", "Base parafiscal"],
];
const TIPOS = ["Devengo", "Deducción", "Aporte empresa", "Provisión"];
const CATEGORIAS = ["Salario", "Hora extra", "Recargo", "Bonificación", "Comisión", "Auxilio", "Incapacidad", "Licencia", "Vacaciones", "Ausencia", "Salud", "Pensión", "ARL", "Parafiscal", "Retención", "Embargo", "Préstamo", "Anticipo", "Prestación social", "Otro"];
const CALCULOS = ["Fijo", "Porcentaje de una base", "Fórmula por horas", "Manual desde novedad", "Automático desde saldo"];
const BASES = ["IBC seguridad social", "Base parafiscal", "Total devengado", "Total devengado gravable", "Concepto específico"];

/** Conceptos de nómina (devengos y deducciones) y su comportamiento en la liquidación. */
export function ConceptosManager({ datos, papeles: iniciales, demo = true }: { datos: Record<"conceptos", Registro[]>; papeles: IPapelesConceptos; demo?: boolean }) {
  const router = useRouter();
  const [tipo, setTipo] = React.useState("");
  const [papeles, setPapeles] = React.useState(iniciales);
  const [porAjustar, setPorAjustar] = React.useState<Registro | null>(null);
  // El catálogo vuelve a tomar las filas cuando cambia el arreglo: sin memo perdería lo recién guardado.
  const filas = React.useMemo(() => datos.conceptos.filter((c) => !tipo || c.tipo === tipo), [datos.conceptos, tipo]);
  const campos: CampoCatalogo[] = [
    { id: "id", etiqueta: "Código", requerido: true, ayuda: "No se puede cambiar después de crear el concepto." },
    { id: "tipo", etiqueta: "Tipo", tipo: "select", opciones: TIPOS, requerido: true, ayuda: "No se puede cambiar después de crear el concepto." },
    { id: "nombre", etiqueta: "Nombre", requerido: true, completo: true },
    { id: "descripcion", etiqueta: "Descripción", tipo: "area", completo: true },
    { id: "categoria", etiqueta: "Categoría", tipo: "select", opciones: CATEGORIAS, requerido: true },
    { id: "prioridad", etiqueta: "Prioridad", tipo: "numero", requerido: true },
    { id: "calculo", etiqueta: "Tipo de cálculo", tipo: "select", opciones: CALCULOS, requerido: true },
    { id: "base", etiqueta: "Base de cálculo", tipo: "select", opciones: BASES },
    { id: "conceptoBase", etiqueta: "Concepto base (si la base es un concepto específico)" },
    ...AFECTA.map(([id, etiqueta]): CampoCatalogo => ({ id, etiqueta, tipo: "switch" })),
  ];
  return (
    <Pagina eyebrow='Configuración' titulo='Conceptos de nómina' descripcion='Cada concepto define si es devengo o deducción, su prioridad y cómo afecta prestaciones y aportes.' demo={demo}>
      <Pestanas
        items={[
          { valor: "conceptos", texto: "Conceptos" },
          { valor: "papeles", texto: "Uso en la nómina", conteo: papeles.faltan.length || undefined },
        ]}>
        <PestanaContenido valor='conceptos'>
          <Tarjeta>
            <CatalogoRemoto
              tipo='conceptos'
              soloConsulta={(r) => r.global === true}
              estadoEnConsulta
              nota='Los conceptos comunes existen en todas las empresas. El nombre, el estado y las reglas que les dé aquí solo aplican a la suya.'
              singular='el concepto'
              filas={filas}
              acciones={(r) => <BotonIcono icono={HiOutlineAdjustmentsHorizontal} etiqueta='Reglas en la empresa' onClick={() => setPorAjustar(r)} />}
              columnasForm={2}
              porPagina={15}
              exportar='conceptos-nomina'
              barra={<Selector aria-label='Tipo' className='w-36' value={tipo} onChange={(e) => setTipo(e.target.value)} opciones={TIPOS} vacio='Todos' />}
              columnas={[
                col.codigo("id", "Código"),
                { id: "tipo", titulo: "Tipo", valor: (r) => String(r.tipo), celda: (r) => <Pill tono={r.tipo === "Devengo" ? "exito" : r.tipo === "Deducción" ? "peligro" : "info"}>{String(r.tipo)}</Pill> },
                { id: "nombre", titulo: "Nombre", valor: (r) => String(r.nombre ?? ""), celda: (r) => <span className="inline-flex items-center gap-2">{String(r.nombre ?? "")}{r.global ? <Pill tono="neutro" punto={false}>Común</Pill> : null}</span> },
                col.texto("categoria", "Categoría"),
                col.texto("calculo", "Cálculo"),
                col.numero("prioridad", "Prioridad"),
                col.si("gravable", "Gravable"),
                col.si("baseSeguridadSocial", "Base SS"),
                col.si("baseParafiscal", "Base parafiscal"),
              ]}
              campos={campos}
            />
          </Tarjeta>
        </PestanaContenido>
        <PestanaContenido valor='papeles'>
          <Tarjeta>
            <PapelesConceptos datos={papeles} conceptos={datos.conceptos} alCambiar={setPapeles} />
          </Tarjeta>
        </PestanaContenido>
      </Pestanas>
      <AjustesConcepto concepto={porAjustar} campos={papeles.campos} papeles={papeles.papeles} alCerrar={() => setPorAjustar(null)} alGuardar={() => router.refresh()} />
    </Pagina>
  );
}
