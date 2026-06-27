"use client";

import MenuRenderer from "./MenuRenderer";
import { useLocaleStore } from "../../store/localeStore";

export default function PublicMenuClient({ data }) {
  const locale = useLocaleStore((s) => s.locale);
  return (
    <div key={locale} className="min-h-dvh animate-in fade-in duration-300">
      <MenuRenderer data={data} />
    </div>
  );
}
