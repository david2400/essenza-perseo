import { redirect } from "@/shared/i18n/routing";

export default async function SeguridadSocialPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/seguridad-social/pila", locale });
}
