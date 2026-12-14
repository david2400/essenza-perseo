import "server-only";
import { cache } from "react";
import { catalogoRepository } from "./repository";

export const getCatalogos = cache(() => catalogoRepository.todos());
