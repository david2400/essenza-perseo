import { redirect } from "@/shared/i18n/routing";

export default async function OrganizacionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/organizacion/estructura", locale });
}
