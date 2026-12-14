import "server-only";
import { cache } from "react";
import { pagoTesoreriaRepository } from "./repository";

export const getPagosTesoreria = cache(() => pagoTesoreriaRepository.list());
