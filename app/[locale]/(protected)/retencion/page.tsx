import { redirect } from "@/shared/i18n/routing";

export default async function RetencionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/retencion/parametros", locale });
}
