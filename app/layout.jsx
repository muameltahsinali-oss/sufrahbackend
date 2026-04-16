import "./globals.css";
import { Tajawal } from "next/font/google";
import { Toaster } from "../components/ui/Toaster";
import { LocaleAttributes } from "../components/providers/LocaleAttributes";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

export const metadata = {
  title: "Sufrah",
  description: "SaaS food platform dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${tajawal.variable} min-h-dvh bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100`}
      >
        <LocaleAttributes />
        <Toaster />
        {children}
      </body>
    </html>
  );
}

