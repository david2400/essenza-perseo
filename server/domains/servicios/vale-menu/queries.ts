import "server-only";
import { cache } from "react";
import { valeMenuRepository } from "./repository";

export const getValeMenu = cache(() => valeMenuRepository.obtener());
