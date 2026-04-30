import "./globals.css";
import { Cairo, IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "../components/ui/Toaster";
import { LocaleAttributes } from "../components/providers/LocaleAttributes";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-headline-latin",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body-latin",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-headline-ar",
  display: "swap",
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body-ar",
  display: "swap",
});

export const metadata = {
  title: "Tawlah",
  description: "SaaS food platform dashboard",
};

export const viewport = {
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${cairo.variable} ${ibmPlexSansArabic.variable}`}
    >
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <LocaleAttributes />
        <Toaster />
        {children}
      </body>
    </html>
  );
}

