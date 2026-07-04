"use client";

import { cn } from "../ui/cn";
import {
  TemplatePreviewBakery,
  TemplatePreviewClayReveal,
  TemplatePreviewDishEditorial,
  TemplatePreviewFastFood,
  TemplatePreviewLuxuryElite,
  TemplatePreviewPizzaItalian,
} from "../landing/TemplatePreviewFrames";

const TEMPLATE_PREVIEW_BY_ID = {
  "fast-food-modern": TemplatePreviewFastFood,
  "clay-reveal": TemplatePreviewClayReveal,
  "dish-editorial": TemplatePreviewDishEditorial,
  "paper-flip-lite": TemplatePreviewDishEditorial,
  bakery: TemplatePreviewBakery,
  "luxury-elite": TemplatePreviewLuxuryElite,
  "pizza-italian": TemplatePreviewPizzaItalian,
};

export function TemplateStylePreview({ templateId, className }) {
  const Preview = TEMPLATE_PREVIEW_BY_ID[String(templateId || "").trim()];

  if (!Preview) {
    return (
      <div
        className={cn(
          "h-full w-full rounded-[inherit] bg-gradient-to-b from-zinc-200 via-zinc-100 to-white",
          className,
        )}
      />
    );
  }

  return <Preview className={className} />;
}
