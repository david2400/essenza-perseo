import { redirect } from "@/shared/i18n/routing";

export default async function TablasPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/tablas/administradoras", locale });
}
