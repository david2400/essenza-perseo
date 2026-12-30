"use client";

import * as React from "react";
import Image from "next/image";
import { HiOutlineUser } from "react-icons/hi2";
import { Boton, Campo, notificar } from "@/components/perseo";
import type { IFotoEmpleado } from "../models/empleado.interface";
import { prepararFoto } from "../utils/foto";

/** "Adjuntar foto" del PHP: muestra la guardada o la elegida; se sube al guardar el formulario. */
export function CampoFoto({ actual, nueva, alCambiar }: { actual?: IFotoEmpleado; nueva: File | null; alCambiar: (foto: File | null) => void }) {
  const entrada = React.useRef<HTMLInputElement>(null);
  const [procesando, setProcesando] = React.useState(false);
  const [vista, setVista] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!nueva) {
      setVista(null);
      return;
    }
    const url = URL.createObjectURL(nueva);
    setVista(url);
    return () => URL.revokeObjectURL(url);
  }, [nueva]);

  const elegir = async (archivo: File | undefined) => {
    if (!archivo) return;
    setProcesando(true);
    try {
      alCambiar(await prepararFoto(archivo));
    } catch (error) {
      notificar((error as Error).message, "error");
    } finally {
      setProcesando(false);
    }
  };

  const src = vista ?? actual?.src ?? null;
  const ayuda = nueva
    ? "Se guarda al finalizar el formulario."
    : actual && !actual.disponible
      ? "No se pudo consultar la foto guardada. Si sube una, la reemplaza."
      : "JPG o PNG. Se ajusta el tamaño automáticamente.";

  return (
    <Campo etiqueta='Foto' ayuda={ayuda} className='sm:col-span-2 lg:col-span-3'>
      <div className='flex items-center gap-4'>
        {src ? (
          <Image src={src} alt={nueva ? "Foto elegida" : "Foto guardada"} width={96} height={96} unoptimized className='h-24 w-24 shrink-0 rounded-xl object-cover ring-1 ring-border' />
        ) : (
          <span aria-hidden='true' className='grid h-24 w-24 shrink-0 place-items-center rounded-xl border border-dashed border-border bg-muted text-muted-foreground'>
            <HiOutlineUser className='h-8 w-8' />
          </span>
        )}
        <div className='flex flex-wrap gap-2'>
          <Boton disabled={procesando} onClick={() => entrada.current?.click()}>
            {procesando ? "Procesando…" : src ? "Cambiar foto" : "Subir foto"}
          </Boton>
          {nueva ? <Boton onClick={() => alCambiar(null)}>Descartar</Boton> : null}
        </div>
        <input
          ref={entrada}
          type='file'
          accept='image/jpeg,image/png'
          aria-label='Elegir foto'
          tabIndex={-1}
          className='sr-only'
          onChange={(e) => {
            void elegir(e.target.files?.[0]);
            // Permite volver a elegir el mismo archivo después de descartarlo.
            e.target.value = "";
          }}
        />
      </div>
    </Campo>
  );
}
