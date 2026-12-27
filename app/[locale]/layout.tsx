/** @format */

import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
// import {SessionProvider} from 'next-auth/react';
// import { ReduxProvider } from "@/lib/providers/reduxProvider";
// QueryProvider (lib/query-client.tsx) se retiro: ninguna pantalla usa React Query y su JS
// viajaba en todas las rutas. Si se vuelve a necesitar, envolver solo la seccion que lo use.
import { routing } from "@/shared/i18n/routing";

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  const messages = await getMessages();

  return (
      <NextIntlClientProvider messages={messages} locale={locale}>
        {/* <ReduxProvider> */}
        {/* La barra y el pie van en (protected)/layout.tsx: el login ocupa toda la pantalla. */}
        {children}
        {/* </ReduxProvider> */}
      </NextIntlClientProvider>
  );
}
