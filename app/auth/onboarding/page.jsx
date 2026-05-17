"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "../../../lib/auth";
import { getAuthUser } from "../../../lib/authSession";
import { useI18n } from "../../../lib/i18n/useI18n";
import { menuApi } from "../../../features/menu/menu.api";
import { deriveFromPrimary, expandHex } from "../../../lib/safrahPalette";
import { uploadMenuImage } from "../../../lib/api/menuAssetUpload";
import { useMenuContext } from "../../../store/menuContext";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import { useToastStore } from "../../../components/ui/toastStore";
import OnboardingWizardCard from "../../../components/auth/onboarding/OnboardingWizardCard";
import OnboardingSuccessCard from "../../../components/auth/onboarding/OnboardingSuccessCard";

const DEFAULT_PRIMARY = "#dc2626";
const DEFAULT_TEMPLATE_ID = "fast-food-modern";

const SAMPLE_DATA = [
  {
    category: "الوجبات الرئيسية",
    items: [
      { name: "برغر كلاسيك", price: 4.5, description: "خبز طازج ولحم مشوي يوميًا", contents: "لحم بقري\nخس\nجبن\nصلصة خاصة" },
      { name: "سندويتش دجاج كرسبي", price: 4.2, description: "دجاج مقرمش مع صوص حار خفيف", contents: "دجاج\nخيار مخلل\nمايونيز\nبطاطس" },
    ],
  },
  {
    category: "المشروبات",
    items: [
      { name: "عصير ليمون نعناع", price: 1.8, description: "منعش وطازج", contents: "ليمون\nنعناع\nثلج" },
      { name: "قهوة مثلجة", price: 2.2, description: "تحضير بارد ونكهة متوازنة", contents: "قهوة\nحليب\nثلج" },
    ],
  },
];

async function seedSampleCatalog(menuId) {
  for (const section of SAMPLE_DATA) {
    const categoryJson = await menuApi.createCategory(menuId, { name: section.category });
    const categoryId = categoryJson?.data?.id;
    if (!categoryId) continue;
    for (const item of section.items) {
      await menuApi.createItem(menuId, {
        category_id: categoryId,
        name: item.name,
        price: item.price,
        available: true,
        description: item.description,
        contents: item.contents,
      });
    }
  }
}

export default function AuthOnboardingPage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const setAuthOnboardingCompletedFor = useDashboardUxStore((s) => s.setAuthOnboardingCompletedFor);
  const setOnboardingEntryFor = useDashboardUxStore((s) => s.setOnboardingEntryFor);
  const markOnboardingStepFor = useDashboardUxStore((s) => s.markOnboardingStepFor);
  const markProgress = useDashboardUxStore((s) => s.markProgress);
  const authCompletedByUser = useDashboardUxStore((s) => s.authOnboardingCompletedByUser);

  const [sessionReady, setSessionReady] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [menuName, setMenuName] = useState("");
  const [primaryColor, setPrimaryColor] = useState(DEFAULT_PRIMARY);
  const [addSamples, setAddSamples] = useState(true);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [successMenu, setSuccessMenu] = useState(null);

  const currentUser = useMemo(() => getAuthUser(), []);
  const currentUserId = currentUser?.id ? String(currentUser.id) : "";
  const menuUrl = useMemo(() => {
    if (!successMenu?.slug || typeof window === "undefined") return "";
    return `${window.location.origin}/${encodeURIComponent(successMenu.slug)}`;
  }, [successMenu?.slug]);

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    };
  }, [logoPreviewUrl]);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/auth/login");
      return;
    }
    if (!currentUserId) {
      router.replace("/dashboard");
      return;
    }
    if (String(currentUser?.role || "").toLowerCase() !== "owner") {
      router.replace("/dashboard");
      return;
    }
    const alreadyCompleted = Boolean(authCompletedByUser?.[currentUserId]);
    if (alreadyCompleted) {
      router.replace("/dashboard");
      return;
    }

    (async () => {
      try {
        const menusJson = await menuApi.listMenus();
        const hasMenus = Array.isArray(menusJson?.data) && menusJson.data.length > 0;
        if (hasMenus) {
          setAuthOnboardingCompletedFor(currentUserId, true);
          router.replace("/dashboard");
          return;
        }
      } catch {
        // allow flow to continue and let submit path handle failures.
      } finally {
        setSessionReady(true);
      }
    })();
  }, [authCompletedByUser, currentUser?.role, currentUserId, router, setAuthOnboardingCompletedFor]);

  const handlePickLogo = useCallback((event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setLogoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setLogoFile(file);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (creating) return;
    if (!currentUserId) return;
    const trimmedName = menuName.trim();
    if (!trimmedName) {
      setError(t("auth.onboarding.err.menuNameRequired"));
      return;
    }
    setCreating(true);
    setError("");
    let createdMenuId = null;
    try {
      const safePrimary = expandHex(primaryColor) || DEFAULT_PRIMARY;
      const palette = deriveFromPrimary(safePrimary);
      const created = await menuApi.createMenu({
        name: trimmedName,
        template: DEFAULT_TEMPLATE_ID,
        settings: {
          primaryColor: palette.primary,
          secondaryColor: palette.secondary,
          accentColor: palette.accent,
        },
      });
      let nextMenu = created?.data;
      createdMenuId = nextMenu?.id ? Number(nextMenu.id) : null;
      if (!createdMenuId) throw new Error(t("auth.onboarding.err.createMenu"));

      let logoUrl = "";
      if (logoFile) {
        logoUrl = await uploadMenuImage(createdMenuId, "logo", logoFile);
      }

      nextMenu = (
        await menuApi.updateMenu(createdMenuId, {
          slug: null,
          settings: {
            ...(nextMenu?.settings && typeof nextMenu.settings === "object" ? nextMenu.settings : {}),
            primaryColor: palette.primary,
            secondaryColor: palette.secondary,
            accentColor: palette.accent,
            ...(logoUrl ? { logo: logoUrl } : {}),
          },
        })
      )?.data;

      if (addSamples) {
        await seedSampleCatalog(createdMenuId);
      }

      if (!nextMenu?.slug) {
        const ensured = await menuApi.updateMenu(createdMenuId, { slug: null });
        nextMenu = ensured?.data ?? nextMenu;
      }

      setActiveMenu(nextMenu);
      setOnboardingEntryFor(currentUserId, "wizard");
      markOnboardingStepFor(currentUserId, "wizardStarted", true);
      markOnboardingStepFor(currentUserId, "wizardCompleted", true);
      setAuthOnboardingCompletedFor(currentUserId, true);
      markProgress("restaurantInfo");
      markProgress("templateChosen");
      setSuccessMenu(nextMenu);
      pushToast({
        title: t("auth.onboarding.success.toastTitle"),
        message: t("auth.onboarding.success.toastMessage"),
        variant: "success",
      });
    } catch (submitError) {
      if (createdMenuId) {
        try {
          await menuApi.deleteMenu(createdMenuId);
        } catch {
          // ignore rollback failure
        }
      }
      setError(submitError?.message || t("auth.onboarding.err.createMenu"));
    } finally {
      setCreating(false);
    }
  }, [
    addSamples,
    creating,
    currentUserId,
    logoFile,
    markOnboardingStepFor,
    menuName,
    primaryColor,
    pushToast,
    setActiveMenu,
    setAuthOnboardingCompletedFor,
    setOnboardingEntryFor,
    markProgress,
    t,
  ]);

  const handleCopyLink = useCallback(async () => {
    if (!menuUrl) return;
    try {
      await navigator.clipboard.writeText(menuUrl);
      pushToast({
        title: t("auth.onboarding.success.copyDoneTitle"),
        message: t("auth.onboarding.success.copyDoneMessage"),
        variant: "success",
      });
    } catch {
      pushToast({
        title: t("auth.onboarding.success.copyFailTitle"),
        message: t("auth.onboarding.success.copyFailMessage"),
        variant: "danger",
      });
    }
  }, [menuUrl, pushToast, t]);

  if (!sessionReady) {
    return <div className="flex flex-1 items-center justify-center text-sm text-zinc-600">{t("common.loading")}</div>;
  }

  if (successMenu) {
    return (
      <OnboardingSuccessCard
        menuName={successMenu?.name}
        menuUrl={menuUrl}
        onCopyLink={handleCopyLink}
        onViewMenu={() => {
          if (!menuUrl) return;
          window.open(menuUrl, "_blank", "noopener,noreferrer");
        }}
        onGoDashboard={() => router.push("/dashboard")}
      />
    );
  }

  return (
    <OnboardingWizardCard
      menuName={menuName}
      primaryColor={primaryColor}
      addSamples={addSamples}
      logoPreviewUrl={logoPreviewUrl}
      creating={creating}
      error={error}
      onMenuNameChange={setMenuName}
      onPrimaryColorChange={setPrimaryColor}
      onAddSamplesChange={setAddSamples}
      onLogoPick={handlePickLogo}
      onSubmit={handleSubmit}
    />
  );
}
