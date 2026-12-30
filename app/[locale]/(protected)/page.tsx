/** @format */

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { MenuInicio } from "@/modules/inicio/components/menu-inicio";
import { ResumenInicio } from "@/modules/inicio/components/resumen-inicio";
import { getResumenInicio } from "@/server/domains/inicio/resumen";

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

/** Resumen con datos; si falla, se avisa y la página de inicio sigue mostrando los menús. */
async function Resumen() {
  try {
    return <ResumenInicio resumen={await getResumenInicio()} />;
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='el resumen de inicio' detalle={(e as Error).message} />;
  }
}

/** Página de inicio: saludo, resumen, accesos rápidos y todos los menús con buscador. */
export default async function HomePage() {
  const session = await auth();
  const nombre = session?.user?.name ?? session?.user?.username ?? null;
  return (
    <MenuInicio
      nombre={nombre}
      dashboard={
        <Suspense fallback={<div className='h-40 animate-pulse rounded-xl bg-muted' />}>
          <Resumen />
        </Suspense>
      }
    />
  );
}
