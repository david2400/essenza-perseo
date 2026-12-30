/** @format */

import { HiOutlineExclamationTriangle } from "react-icons/hi2";
import { Aviso } from "@/components/perseo/ui";
import { BotonReintentar } from "./boton-reintentar";

/** Error al leer datos en el servidor (perseo_java no respondió o devolvió error). */
export function ErrorCarga({ recurso, detalle }: { recurso: string; detalle?: string }) {
  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-10 sm:px-6'>
      <Aviso tono='peligro' icono={HiOutlineExclamationTriangle} titulo={`No fue posible cargar ${recurso}.`}>
        <p>{detalle ?? "Intente de nuevo en unos minutos."}</p>
        <div className='mt-3'>
          <BotonReintentar />
        </div>
      </Aviso>
    </section>
  );
}
