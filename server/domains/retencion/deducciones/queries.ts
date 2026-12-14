import "server-only";
import { cache } from "react";
import { deduccionRepository } from "./repository";

export const getDeduccionesRetencion = cache(() => deduccionRepository.list());
