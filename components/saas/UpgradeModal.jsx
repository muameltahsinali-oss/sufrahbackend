"use client";

import { useRouter } from "next/navigation";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

function LockIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      className={cn("inline-block h-5 w-5 max-h-5 max-w-5 shrink-0 text-current", className)}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 11V8a5 5 0 0 1 10 0v3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 15v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {string[]} [props.benefits]
 * @param {'pro'|'premium'} [props.ctaPlan]
 */
export default function UpgradeModal({
  open,
  onClose,
  title,
  description,
  benefits,
  ctaPlan = "pro",
}) {
  const router = useRouter();
  const { t } = useI18n();
  const resolvedTitle = title ?? t("upgrade.defaultTitle");
  const resolvedDesc = description ?? t("upgrade.defaultDesc");
  const resolvedBenefits =
    benefits ?? [t("upgrade.defaultB0"), t("upgrade.defaultB1"), t("upgrade.defaultB2")];
  const brand = ctaPlan === "premium" ? t("upgrade.brand.premium") : t("upgrade.brand.pro");

  return (
    <Modal
      open={open}
      title={resolvedTitle}
      description={resolvedDesc}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          <LockIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-200" />
          <div>
            <div className="font-semibold">{brand}</div>
            <ul className="mt-2 list-inside list-disc space-y-1 text-amber-900/90 dark:text-amber-100/90">
              {resolvedBenefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("upgrade.notNow")}
          </Button>
          <Button
            type="button"
            onClick={() => {
              onClose();
              router.push("/dashboard/billing");
            }}
          >
            {t("upgrade.viewPlans")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
