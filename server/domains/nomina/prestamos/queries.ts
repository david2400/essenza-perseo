import "server-only";
import { cache } from "react";
import { prestamoRepository } from "./repository";

export const getConceptosPrestamo = cache(() => prestamoRepository.conceptos());
