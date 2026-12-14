import "server-only";
import { cache } from "react";
import { cesantiaRepository } from "./repository";

export const getCesantias = cache(() => cesantiaRepository.list());
