import "./globals.css";
import { Cairo, El_Messiri, IBM_Plex_Sans_Arabic, Inter, Noto_Naskh_Arabic, Space_Grotesk, Amiri } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "../components/ui/Toaster";
import { LocaleAttributes } from "../components/providers/LocaleAttributes";
import SessionCookieSync from "../components/providers/SessionCookieSync";
import AppErrorBoundary from "../components/observability/AppErrorBoundary";
import WebVitalsReporter from "../components/observability/WebVitalsReporter";

/** Sync with store key in store/localeStore.js (zustand persist). */
const LOCALE_STORAGE_BOOT = `(function(){try{var r=localStorage.getItem("safrah_locale_v1");if(!r)return;var p=JSON.parse(r);var l=(p&&p.state&&p.state.locale)||"en";var rtl=l==="ar"||l==="ku";var h=document.documentElement;h.lang=l;h.dir=rtl?"rtl":"ltr";}catch(e){}})();`;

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

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri-ar",
  display: "swap",
});

const elMessiri = El_Messiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-el-messiri-ar",
  display: "swap",
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-naskh-ar",
  display: "swap",
});

export const metadata = {
  title: "Tawlah",
  description: "SaaS food platform dashboard",
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.webp", sizes: "512x512", type: "image/webp" },
    ],
    shortcut: "/favicon-32x32.png",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport = {
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${cairo.variable} ${ibmPlexSansArabic.variable} ${amiri.variable} ${elMessiri.variable} ${notoNaskhArabic.variable}`}
    >
      <head>
        <script
          id="safrah-locale-boot"
          dangerouslySetInnerHTML={{ __html: LOCALE_STORAGE_BOOT }}
        />
      </head>
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <LocaleAttributes />
        <Suspense fallback={null}>
          <SessionCookieSync />
        </Suspense>
        <Toaster />
        <WebVitalsReporter />
        <AppErrorBoundary>{children}</AppErrorBoundary>
      </body>
    </html>
  );
}

