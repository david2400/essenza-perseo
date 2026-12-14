import { redirect } from "@/shared/i18n/routing";

export default async function GestionHumanaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/gestion-humana/contratos", locale });
}
