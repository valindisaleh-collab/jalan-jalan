import "./globals.css";
import { getData } from "@/lib/store";

export async function generateMetadata() {
  const { profile } = await getData();
  return {
    title: `${profile.name} — Jejak Perjalanan & Rekomendasi`,
    description: profile.bio,
    openGraph: { title: profile.name, description: profile.bio, images: profile.cover ? [profile.cover] : [] },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
