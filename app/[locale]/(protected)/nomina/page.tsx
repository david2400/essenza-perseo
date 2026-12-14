import { redirect } from "@/shared/i18n/routing";

export default async function NominaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/nomina/novedades", locale });
}
