/** @format */

/**
 * Recibe las métricas de components/estado-ruta/web-vitals.tsx y las deja en el log como una
 * línea JSON por métrica (CLS va multiplicado por 1000). No guarda nada ni responde datos.
 */
export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_WEB_VITALS !== "true") return new Response(null, { status: 204 });
  try {
    const texto = (await req.text()).slice(0, 500);
    const m = JSON.parse(texto) as Record<string, unknown>;
    const linea = {
      nombre: String(m.nombre ?? "").slice(0, 10),
      valor: Number(m.valor) || 0,
      calificacion: String(m.calificacion ?? "").slice(0, 20),
      ruta: String(m.ruta ?? "").slice(0, 200),
      navegacion: String(m.navegacion ?? "").slice(0, 20),
    };
    console.info(`[web-vitals] ${JSON.stringify(linea)}`);
  } catch {
    // Cuerpo inválido: se ignora.
  }
  return new Response(null, { status: 204 });
}
