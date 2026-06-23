"use client";

import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";

const TYPE_LABELS = {
  update_item: { en: "Update item", ar: "تحديث صنف" },
  create_item: { en: "Create item", ar: "إضافة صنف" },
  delete_item: { en: "Delete item", ar: "حذف صنف" },
  create_category: { en: "Create category", ar: "إضافة تصنيف" },
  update_category: { en: "Rename category", ar: "تعديل تصنيف" },
  delete_category: { en: "Delete category", ar: "حذف تصنيف" },
  toggle_accepting_orders: { en: "Toggle orders", ar: "تغيير استقبال الطلبات" },
  change_template: { en: "Change template", ar: "تغيير القالب" },
  create_menu_wizard: { en: "Create menu", ar: "إنشاء قائمة" },
};

export default function AyanActionConfirmModal({ open, action, busy, onConfirm, onCancel }) {
  const { t, isAr, locale } = useI18n();

  if (!open || !action) return null;

  const preview = action.preview || {};
  const before = preview.before || {};
  const after = preview.after || {};
  const typeLabel = TYPE_LABELS[action.type]?.[locale] || action.type;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" dir={isAr ? "rtl" : "ltr"}>
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <h3 className="text-base font-semibold text-ink">{t("support.ayan.confirmTitle")}</h3>
        <p className="mt-1 text-sm text-ash">{t("support.ayan.confirmDesc")}</p>

        {action.diagnostic ? (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            {t("support.ayan.diagnosticFix")}
          </p>
        ) : null}

        <div className="mt-4 space-y-2 rounded-xl bg-mist/60 p-3 text-sm">
          <p className="font-medium text-ink">
            {t("support.ayan.actionType")}: {typeLabel}
          </p>
          {Object.keys(after).map((key) => (
            <div key={key} className="flex justify-between gap-2 border-t border-black/5 pt-2">
              <span className="text-ash">{key}</span>
              <span className="text-ink text-end">
                {before[key] != null ? (
                  <>
                    {String(before[key])} → <strong>{String(after[key] ?? "—")}</strong>
                  </>
                ) : (
                  <strong>{String(after[key] ?? "—")}</strong>
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-2 justify-end">
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onConfirm} disabled={busy}>
            {busy ? t("common.loading") : t("support.ayan.confirmBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
