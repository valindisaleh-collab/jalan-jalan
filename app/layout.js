import "./globals.css";
import { getData } from "@/lib/sheet";
import { getLang } from "@/lib/lang-server";
import { LangProvider } from "./Lang";
import { Analytics } from "@vercel/analytics/next";

export async function generateMetadata() {
  const { profile } = await getData();
  const lang = await getLang();
  return {
    title: `${profile.name} · ${lang === "en" ? "Food & Travel Journal" : "Jejak Makan & Jalan-jalan"}`,
    description: profile.bio,
    openGraph: { title: profile.name, description: profile.bio, images: profile.cover ? [profile.cover] : [] },
  };
}

export default async function RootLayout({ children }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body><LangProvider lang={lang}>{children}</LangProvider><Analytics /></body>
    </html>
  );
}
