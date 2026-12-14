import "server-only";

import { DOCUMENTOS_NEL } from "@/server/demo/obligaciones";
import type { IDocumentoNel } from "./types";

/** Documentos de nómina electrónica (DIAN). perseo_java: módulo electronic_payroll. */
let documentos: IDocumentoNel[] = [...DOCUMENTOS_NEL];

export const nominaElectronicaRepository = {
  async list(): Promise<IDocumentoNel[]> {
    return documentos;
  },
  async transmitir(): Promise<IDocumentoNel[]> {
    documentos = documentos.map((d) => (d.estado === "Pendiente" ? { ...d, estado: "Aceptado", mensaje: "Documento validado por la DIAN." } : d));
    return documentos;
  },
};
