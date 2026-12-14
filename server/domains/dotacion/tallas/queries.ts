import "server-only";
import { cache } from "react";
import { tallasRepository } from "./repository";

export const getTallasEmpleados = cache(() => tallasRepository.list());
