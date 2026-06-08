"use client";

import { Star } from "lucide-react";
import TemplateRatingCard from "./TemplateRatingCard";

export default function RatingsPage({ runtime }) {
  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-32 font-sans" dir="rtl">
        <header className="sticky top-0 z-40 bg-white px-4 py-4 flex items-center justify-center border-b border-slate-100">
            <h1 className="text-base font-extrabold text-slate-900">التقييمات</h1>
        </header>

        <div className="max-w-md mx-auto px-5 py-6">
            <TemplateRatingCard menuId={runtime.menu?.id} variant="mall-browse" />
        </div>
    </div>
  );
}
