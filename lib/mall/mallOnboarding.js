/**
 * Whether the mall owner should be forced into the onboarding wizard.
 * @param {{ name?: string, logo?: string, description?: string, settings?: { onboarding_completed?: boolean } } | null | undefined} mall
 */
export function mallNeedsOnboarding(mall) {
  if (!mall) return false;
  if (mall.settings?.onboarding_completed === true) return false;

  const hasName = Boolean(String(mall.name || "").trim());
  const hasLogo = Boolean(String(mall.logo || "").trim());

  // Name + logo means the mall is already set up (settings or partial onboarding).
  if (hasName && hasLogo) return false;

  return true;
}

/**
 * Mark settings as onboarding-complete when basic mall identity exists.
 * @param {object} mall
 */
export function withMallOnboardingFlags(mall) {
  const hasName = Boolean(String(mall?.name || "").trim());
  const hasLogo = Boolean(String(mall?.logo || "").trim());
  const alreadyComplete = mall?.settings?.onboarding_completed === true;

  if (alreadyComplete || !(hasName && hasLogo)) {
    return mall?.settings || {};
  }

  return {
    ...(mall.settings || {}),
    onboarding_completed: true,
    onboarding_completed_at: mall.settings?.onboarding_completed_at || new Date().toISOString(),
  };
}
