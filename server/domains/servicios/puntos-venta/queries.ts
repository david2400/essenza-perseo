import "server-only";
import { cache } from "react";
import { puntoVentaRepository } from "./repository";

export const getPuntosVenta = cache(() => puntoVentaRepository.list());
export const getCreditosPuntosVenta = cache((desde: string, hasta: string) => puntoVentaRepository.creditos(desde, hasta));
