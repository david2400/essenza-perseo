import { redirect } from "@/shared/i18n/routing";

export default async function ContabilidadPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/contabilidad/configuracion", locale });
}
