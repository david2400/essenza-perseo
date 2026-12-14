import "server-only";
import { cache } from "react";
import { borradorRepository } from "./repository";

export const getBorradoresPila = cache(() => borradorRepository.list());
