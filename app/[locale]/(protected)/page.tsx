/** @format */

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { MenuInicio } from "@/modules/inicio/components/menu-inicio";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Titles" });
  return {
    title: t("home"),
    description: "Todos los módulos de Essenza Perseo en un solo lugar.",
  };
}

/**
 * Pagina de inicio: saludo, accesos rapidos y todos los menus con buscador. Cuando exista un
 * resumen con datos de perseo_java se pasa en `dashboard` envuelto en Suspense (ver astra-notify).
 */
export default async function HomePage() {
  const session = await auth();
  const nombre = session?.user?.name ?? session?.user?.username ?? null;
  return <MenuInicio nombre={nombre} />;
}
