"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MallRestaurantCard from "./MallRestaurantCard";
import MallBottomNav from "./MallBottomNav";
import MallPageShell from "./shell/MallPageShell";
import MallHero from "./shell/MallHero";
import MallSectionHeader from "./shell/MallSectionHeader";
import MallEmptyState from "./shell/MallEmptyState";
import { resolveMallAsset } from "./mallExperienceUtils";
import { useI18n } from "../../lib/i18n/useI18n";

export default function MallCategoryExperience({ mall, category, restaurants = [] }) {
  const { t } = useI18n();
  const router = useRouter();
  const mallLogo = resolveMallAsset(mall?.logo);
  const mallCover = resolveMallAsset(mall?.cover_image);
  const categoryName = category?.name || "";

  const subtitle = useMemo(
    () => t("mall.public.categoryDiscover", { count: restaurants.length }),
    [restaurants.length, t],
  );

  return (
    <MallPageShell mall={mall}>
      <MallHero
        variant="mall"
        cover={mallCover}
        logo={mallLogo}
        title={categoryName}
        subtitle={subtitle}
        onAnnouncementsClick={() => {}}
        announcementsCount={0}
        announcementsAriaLabel={t("mall.public.announcements")}
        topStart={
          <Link
            href={`/mall/${mall.slug}`}
            className="flex h-10 items-center rounded-full bg-black/30 px-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/45"
          >
            {t("mall.public.backToMallShort")}
          </Link>
        }
      />

      <main className="mx-auto max-w-lg space-y-5 px-4 pt-5">
        <MallSectionHeader
          title={categoryName}
          meta={t("mall.public.restaurantCount", { count: restaurants.length })}
        />

        {restaurants.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {restaurants.map((menu) => (
              <MallRestaurantCard
                key={menu.id}
                menu={menu}
                mallSlug={mall.slug}
                isPopular={Boolean(menu.is_popular)}
              />
            ))}
          </div>
        ) : (
          <MallEmptyState
            message={t("mall.public.categoryEmpty")}
            actionLabel={t("mall.public.backToMallShort")}
            onAction={() => router.push(`/mall/${mall.slug}`)}
          />
        )}
      </main>

      <MallBottomNav
        mallSlug={mall.slug}
        onOrdersClick={() => router.push(`/mall/${mall.slug}`)}
        onAnnouncementsClick={() => router.push(`/mall/${mall.slug}`)}
        activeTab="home"
      />
    </MallPageShell>
  );
}
