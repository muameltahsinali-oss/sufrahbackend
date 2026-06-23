"use client";

import { useRouter } from "next/navigation";
import MallHero from "../../../components/mall/shell/MallHero";
import { operatingStatusLabel } from "../../../components/mall/mallExperienceUtils";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function MallMenuHeader({ menu, settings, mallSlug, onSearchClick, compact = false }) {
  const router = useRouter();
  const { t } = useI18n();

  const logo = resolveAssetUrl(settings?.logo || menu?.settings?.logo);
  const cover = resolveAssetUrl(
    menu?.cover_image || menu?.cover || settings?.cover || settings?.cover_image,
  );
  const status = operatingStatusLabel(menu, t);

  return (
    <MallHero
      variant="restaurant"
      compact={compact}
      cover={cover}
      logo={logo}
      title={menu?.name}
      status={status}
      onBack={() => (mallSlug ? router.push(`/mall/${mallSlug}`) : router.back())}
      onSearch={onSearchClick}
      backAriaLabel={t("mall.menu.back")}
      searchAriaLabel={t("mall.menu.search")}
    />
  );
}
