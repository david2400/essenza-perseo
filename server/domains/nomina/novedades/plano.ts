/** Lee el plano de descuentos: identificación, valor y, en algunos conceptos, factura. */
export function lineasPlano(contenido: string, separador: string) {
  return contenido
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l, i) => ({ fila: i + 1, texto: l.trim() }))
    .filter((l) => l.texto)
    .map(({ fila, texto }) => {
      const [llave = "", valor = "", factura = ""] = texto.split(separador).map((x) => x.trim());
      // Como en el PHP, puntos y comas son separadores de miles y no decimales.
      const n = Number(valor.replace(/[.,]/g, ""));
      return { fila, llave: llave.replace(/[.,]/g, ""), valor: Number.isFinite(n) ? n : 0, factura };
    });
}
