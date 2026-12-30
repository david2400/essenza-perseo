const LADO_MAXIMO = 800;

/**
 * Deja la foto lista para guardar: JPG de máximo 800 px por lado. Las del celular pesan varios MB y access_control
 * acepta 1 MB. También corrige la orientación y quita los metadatos (ubicación, equipo).
 */
export async function prepararFoto(archivo: File): Promise<File> {
  const imagen = await createImageBitmap(archivo).catch(() => {
    throw new Error("No se pudo leer la imagen. Use una foto JPG o PNG.");
  });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.max(1, Math.round(imagen.width * escala));
  lienzo.height = Math.max(1, Math.round(imagen.height * escala));
  const dibujo = lienzo.getContext("2d");
  if (!dibujo) throw new Error("El navegador no pudo procesar la foto.");
  // JPG no tiene transparencia: sin fondo, un PNG transparente quedaría negro.
  dibujo.fillStyle = "#ffffff";
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.85));
  if (!blob) throw new Error("El navegador no pudo procesar la foto.");
  return new File([blob], "foto.jpg", { type: "image/jpeg" });
}
