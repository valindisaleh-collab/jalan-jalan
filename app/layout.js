import "./globals.css";
import { getData } from "@/lib/sheet";
import { getLang } from "@/lib/lang-server";
import { LangProvider } from "./Lang";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import Track from "./Track";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata() {
  const { profile } = await getData();
  const lang = await getLang();
  return {
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: "./" },
    title: `${profile.siteName || profile.name} · ${lang === "en" ? "Food & Travel Journal" : "Jejak Makan & Jalan-jalan"}`,
    description: profile.bio,
    openGraph: { title: profile.name, description: profile.bio, images: profile.cover ? [profile.cover] : [] },
  };
}

export default async function RootLayout({ children }) {
  const lang = await getLang();
  const { profile } = await getData();
  const ga = profile.gaId;
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
        <Analytics />
        {ga && (
          <>
            {/* Google Analytics: ID dari tab Profil, baris google_analytics */}
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`}</Script>
            <Track />
          </>
        )}
      </body>
    </html>
  );
}
