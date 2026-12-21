"use client";

import { Pill } from "@/components/perseo";
import type { IVoBosViatico } from "../models/viaticos.interface";

/** Estado de los tres VoBo (jefe de área, jefe de unidad, nómina). */
export function VoBos({ vobos }: { vobos: IVoBosViatico }) {
  const items: [string, string | null][] = [
    ["Área", vobos.jefeArea],
    ["Unidad", vobos.jefeUnidad],
    ["Nómina", vobos.nomina],
  ];
  return (
    <div className='flex flex-wrap gap-1'>
      {items.map(([t, v]) => (
        <span key={t} title={v ?? "Pendiente"}>
          <Pill tono={v ? "exito" : "neutro"}>{t}</Pill>
        </span>
      ))}
    </div>
  );
}
