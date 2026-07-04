"use client";

import { cn } from "../ui/cn";
import {
  TemplatePreviewBakery,
  TemplatePreviewBentoCafe,
  TemplatePreviewClayReveal,
  TemplatePreviewDishEditorial,
  TemplatePreviewFastFood,
  TemplatePreviewLuxuryElite,
  TemplatePreviewSocialStory,
} from "../landing/TemplatePreviewFrames";

const TEMPLATE_PREVIEW_BY_ID = {
  "fast-food-modern": TemplatePreviewFastFood,
  "clay-reveal": TemplatePreviewClayReveal,
  "dish-editorial": TemplatePreviewDishEditorial,
  "social-story": TemplatePreviewSocialStory,
  "bento-cafe": TemplatePreviewBentoCafe,
  "paper-flip-lite": TemplatePreviewDishEditorial,
  bakery: TemplatePreviewBakery,
  "luxury-elite": TemplatePreviewLuxuryElite,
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
