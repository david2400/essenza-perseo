import { redirect } from "@/shared/i18n/routing";

export default async function ArchivosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/archivos/transferencias", locale });
}
