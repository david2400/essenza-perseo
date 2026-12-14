import { redirect } from "@/shared/i18n/routing";

export default async function ConfiguracionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/configuracion/conceptos", locale });
}
