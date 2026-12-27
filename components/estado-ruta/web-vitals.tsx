"use client";

import { useReportWebVitals } from "next/web-vitals";

const ACTIVO = process.env.NEXT_PUBLIC_WEB_VITALS === "true";

/**
 * Reporta LCP, INP, CLS, FCP y TTFB de cada página a /api/vitals (queda en el log del
 * servidor). Solo con NEXT_PUBLIC_WEB_VITALS=true: sirve para la línea base de rendimiento y
 * para comprobar mejoras con datos reales, sin agregar dependencias ni servicios externos.
 */
export function WebVitals() {
  useReportWebVitals((m) => {
    if (!ACTIVO) return;
    const cuerpo = JSON.stringify({
      nombre: m.name,
      valor: Math.round(m.name === "CLS" ? m.value * 1000 : m.value),
      calificacion: m.rating,
      ruta: window.location.pathname,
      navegacion: m.navigationType,
    });
    if (!navigator.sendBeacon?.("/api/vitals", cuerpo)) {
      void fetch("/api/vitals", { method: "POST", body: cuerpo, keepalive: true }).catch(() => undefined);
    }
  });
  return null;
}
