import "server-only";
import { cache } from "react";
import { contableRepository } from "./repository";

export const getAccionesContables = cache(() => contableRepository.acciones());
export const getLogContable = cache(() => contableRepository.log());
