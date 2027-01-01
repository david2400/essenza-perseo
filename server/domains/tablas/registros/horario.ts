/**
 * Horario por día de una jornada, guardado en un solo texto para que quepa en un `Registro`: siete días separados por
 * `|`; en cada día, las franjas separadas por coma y, después de `;`, el máximo de horas ("07:00-12:00,14:00-18:00;9").
 */
export interface DiaHorario {
  ini1: string;
  fin1: string;
  ini2: string;
  fin2: string;
  max: string;
}

export const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export const leerHorario = (v: unknown): DiaHorario[] => {
  const dias = String(v ?? "").split("|");
  return DIAS_SEMANA.map((_, i) => {
    const [franjas = "", max = ""] = (dias[i] ?? "").split(";");
    const [a = "", b = ""] = franjas.split(",");
    const [ini1 = "", fin1 = ""] = a.split("-");
    const [ini2 = "", fin2 = ""] = b.split("-");
    return { ini1, fin1, ini2, fin2, max };
  });
};

export const escribirHorario = (dias: DiaHorario[]): string =>
  dias
    .map((d) => {
      const a = d.ini1 || d.fin1 ? `${d.ini1}-${d.fin1}` : "";
      const b = d.ini2 || d.fin2 ? `,${d.ini2}-${d.fin2}` : "";
      return `${a}${b}${d.max ? `;${d.max}` : ""}`;
    })
    .join("|");

const minutos = (h: string) => {
  const [a = 0, b = 0] = h.split(":").map(Number);
  return a * 60 + b;
};
/** Franjas completas de un día, con sus minutos. Si una cruza la medianoche, termina después de 1440. */
export const franjas = (d: DiaHorario) =>
  [[d.ini1, d.fin1], [d.ini2, d.fin2]]
    .filter(([i, f]) => i && f)
    .map(([i, f]) => {
      const ini = minutos(i!);
      const fin = minutos(f!);
      return { ini, fin: fin <= ini ? fin + 1440 : fin, texto: `${i} – ${f}` };
    });
export const horasDia = (d: DiaHorario) => franjas(d).reduce((s, x) => s + (x.fin - x.ini) / 60, 0);

/** Horas que admite el formulario del PHP (Jornada.js, TIME_PATTERN): de 05:00 a 19:59. */
const HORA = /^(0[5-9]|1\d):[0-5]\d$/;

/** Primer error del horario de una jornada fija, o `undefined`. Son las reglas del formulario del PHP (Jornada.js). */
export function errorHorario(v: unknown): string | undefined {
  for (const [i, d] of leerHorario(v).entries()) {
    const dia = DIAS_SEMANA[i];
    const horas = [d.ini1, d.fin1, d.ini2, d.fin2];
    if (horas.some((h) => h && !HORA.test(h))) return `${dia}: las horas van de 05:00 a 19:59, por ejemplo 07:30.`;
    if (!d.ini1 !== !d.fin1 || !d.ini2 !== !d.fin2) return `${dia}: cada jornada necesita hora de inicio y de fin.`;
    if ((d.ini1 && d.ini1 >= d.fin1) || (d.ini2 && d.ini2 >= d.fin2)) return `${dia}: la hora de fin debe ser mayor que la de inicio.`;
    if (d.ini2 && !d.ini1) return `${dia}: llene primero la jornada 1.`;
    if (d.ini2 && d.ini2 <= d.fin1) return `${dia}: la jornada 2 debe empezar después de que termina la jornada 1.`;
  }
  return undefined;
}
