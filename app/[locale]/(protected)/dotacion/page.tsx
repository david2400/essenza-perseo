import { redirect } from "@/shared/i18n/routing";

export default async function DotacionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/dotacion/configurar", locale });
}
