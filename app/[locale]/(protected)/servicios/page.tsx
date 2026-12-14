import { redirect } from "@/shared/i18n/routing";

export default async function ServiciosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/servicios/viaticos", locale });
}
