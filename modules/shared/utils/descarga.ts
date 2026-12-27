/** Entrega al navegador un archivo plano recibido en base64 desde perseo_java, sin alterar su codificación. */
export function descargarBase64(nombre: string, base64: string, tipo = "text/plain") {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}
