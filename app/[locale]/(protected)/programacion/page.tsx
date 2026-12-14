import { redirect } from "@/shared/i18n/routing";

export default async function ProgramacionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/programacion/horario", locale });
}
