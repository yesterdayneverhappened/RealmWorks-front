import { getLocale } from "@/shared/i18n/get-locale.server";
import { Header } from "@/widgets/headers";
import { bricolage, figtree, fontStacks, geistMono, onest } from "./fonts";
import Providers from "./providers";
import "./globals.scss";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${bricolage.variable} ${figtree.variable} ${onest.variable} ${geistMono.variable}`}
      style={fontStacks}
    >
      <body>
        <Providers locale={locale}>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
