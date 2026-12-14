import { redirect } from "@/shared/i18n/routing";

export default async function InformesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/informes/novedades", locale });
}
