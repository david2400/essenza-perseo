/**
 * Permite ejecutar archivos .ts con el corredor de pruebas de Node, sin dependencias nuevas:
 * transpila con el typescript del proyecto, resuelve el alias "@/" y anula "server-only".
 */
import { register } from "node:module";

register(new URL("./cargador.mjs", import.meta.url));
