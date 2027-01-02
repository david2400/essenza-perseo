/** Mueve la coma dos lugares sin pasar por decimales binarios: 0.07 es 7 y no 7.000000000000001. */
function mover(valor: string, lugares: number): string {
  const n = Number(valor);
  if (valor.trim() === "" || !Number.isFinite(n)) return valor;
  return String(Number((n * 10 ** lugares).toFixed(8)));
}

export const aPorcentaje = (fraccion: string) => mover(fraccion, 2);
export const aFraccion = (porcentaje: string) => mover(porcentaje, -2);
