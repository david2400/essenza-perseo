import "server-only";
import { cache } from "react";
import { creditoRepository } from "./repository";

export const getCreditosEstudio = cache(() => creditoRepository.list());
