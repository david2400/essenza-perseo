import "server-only";
import { cache } from "react";
import { vinculacionRepository } from "./repository";

export const getVinculaciones = cache((propias: boolean = true) => vinculacionRepository.list(propias));
