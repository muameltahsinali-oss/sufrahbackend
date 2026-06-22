"use client";

import MenuRenderer from "./MenuRenderer";
import { useLocaleStore } from "../../store/localeStore";

export default function PublicMenuClient({ data }) {
  const locale = useLocaleStore((s) => s.locale);
  return <MenuRenderer key={locale} data={data} />;
}
