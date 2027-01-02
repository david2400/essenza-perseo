import "server-only";
import { cache } from "react";
import { ajustesConceptoRepository } from "./repository";

export const getPapelesConceptos = cache(() => ajustesConceptoRepository.papeles());
