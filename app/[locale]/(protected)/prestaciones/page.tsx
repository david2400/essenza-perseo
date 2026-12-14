import { redirect } from "@/shared/i18n/routing";

export default async function PrestacionesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/prestaciones/cesantias", locale });
}
