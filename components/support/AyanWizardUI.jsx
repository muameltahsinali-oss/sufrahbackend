"use client";

import { BUSINESS_TYPES, isWizardDraftActive } from "../../lib/ai/ayan/menuWizard.shared";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";

function Chip({ active, children, onClick, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
        active
          ? "border-brand bg-brand text-white"
          : "border-black/10 bg-white text-graphite hover:border-brand/30 hover:bg-brand/5",
        disabled && "opacity-50",
      )}
    >
      {children}
    </button>
  );
}

export default function AyanWizardUI({
  wizardUi,
  wizardDraft,
  disabled = false,
  onEvent,
  onPreviewTemplate,
}) {
  const { t, isAr } = useI18n();
  const draft = wizardDraft || {};
  const wizardActive = isWizardDraftActive(draft);
  const active = Boolean(wizardUi || wizardActive);

  if (!active) return null;

  const templates =
    wizardUi?.type === "template_catalog" ? wizardUi.templates || [] : [];
  const recommendedId = wizardUi?.recommended_id;

  return (
    <div className="space-y-3 rounded-xl border border-brand/15 bg-brand/[0.03] p-3">
      {active ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            disabled={disabled || draft.step === "name"}
            onClick={() => onEvent?.({ type: "wizard_back" })}
          >
            {t("support.ayan.wizard.back")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => onEvent?.({ type: "wizard_skip" })}
          >
            {t("support.ayan.wizard.skip")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => onEvent?.({ type: "wizard_cancel" })}
          >
            {t("support.ayan.wizard.cancel")}
          </Button>
        </div>
      ) : null}

      {wizardActive && (draft.step === "business_type" || wizardUi?.type === "business_type_picker") && (
        <div>
          <p className="mb-2 text-xs font-medium text-ink">{t("support.ayan.wizard.pickBusiness")}</p>
          <div className="flex flex-wrap gap-1.5">
            {BUSINESS_TYPES.map((bt) => (
              <Chip
                key={bt.id}
                active={draft.business_type === bt.id}
                disabled={disabled}
                onClick={() => onEvent?.({ type: "select_business_type", value: bt.id })}
              >
                {isAr ? bt.labelAr : bt.labelEn}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {wizardUi?.type === "template_catalog" && templates.length > 0 ? (
        <div>
          {wizardUi.recommendation_text ? (
            <p className="mb-2 text-xs text-graphite">
              {t("support.ayan.wizard.recommend", {
                name: wizardUi.recommendation_text.name,
              })}
            </p>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white text-start shadow-sm transition",
                  draft.template === tpl.id ? "border-brand ring-2 ring-brand/15" : "border-black/8",
                  tpl.id === recommendedId && "border-brand/40",
                )}
              >
                {tpl.previewImage ? (
                  <div className="bg-mist">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tpl.previewImage}
                      alt={tpl.previewAlt || tpl.name}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="space-y-1 p-2.5">
                  <p className="text-xs font-semibold text-ink">{tpl.name}</p>
                  <p className="line-clamp-2 text-[10px] text-ash">{tpl.recommendedFor || tpl.description}</p>
                  <p className="text-[10px] text-graphite">
                    {tpl.experienceType} · {tpl.layoutType}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onPreviewTemplate?.(tpl.id)}
                      className="rounded-lg border border-black/10 px-2 py-1 text-[10px] font-medium text-graphite hover:bg-mist"
                    >
                      {t("support.ayan.wizard.preview")}
                    </button>
                    <button
                      type="button"
                      disabled={disabled || tpl.allowed === false}
                      onClick={() => onEvent?.({ type: "select_template", templateId: tpl.id })}
                      className="rounded-lg bg-brand px-2 py-1 text-[10px] font-medium text-white hover:bg-brand/90 disabled:opacity-50"
                    >
                      {t("support.ayan.wizard.select")}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {wizardActive && draft.step === "categories" && (
        <div>
          <p className="mb-2 text-xs font-medium text-ink">{t("support.ayan.wizard.starterCategories")}</p>
          <div className="flex gap-2">
            <Chip
              disabled={disabled}
              onClick={() => onEvent?.({ type: "yes_no", field: "create_starter_categories", value: true })}
            >
              {t("common.yes")}
            </Chip>
            <Chip
              disabled={disabled}
              onClick={() => onEvent?.({ type: "yes_no", field: "create_starter_categories", value: false })}
            >
              {t("common.no")}
            </Chip>
          </div>
        </div>
      )}

      {wizardActive && draft.step === "items" && (
        <div>
          <p className="mb-2 text-xs font-medium text-ink">{t("support.ayan.wizard.starterItems")}</p>
          <div className="flex gap-2">
            <Chip
              disabled={disabled}
              onClick={() => onEvent?.({ type: "yes_no", field: "create_starter_items", value: true })}
            >
              {t("support.ayan.wizard.generateExamples")}
            </Chip>
            <Chip
              disabled={disabled}
              onClick={() => onEvent?.({ type: "yes_no", field: "create_starter_items", value: false })}
            >
              {t("support.ayan.wizard.skipItems")}
            </Chip>
          </div>
        </div>
      )}

      {wizardUi?.type === "wizard_review" && wizardUi.review ? (
        <div className="rounded-xl border border-black/8 bg-white p-3 text-xs">
          <p className="mb-2 font-semibold text-ink">{t("support.ayan.wizard.reviewTitle")}</p>
          <dl className="space-y-1 text-graphite">
            <div className="flex justify-between gap-2">
              <dt>{t("support.ayan.wizard.fieldName")}</dt>
              <dd className="font-medium text-ink">{wizardUi.review.name}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>{t("support.ayan.wizard.fieldBusiness")}</dt>
              <dd className="font-medium text-ink">{wizardUi.review.business_type}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>{t("support.ayan.wizard.fieldTemplate")}</dt>
              <dd className="font-medium text-ink">{wizardUi.review.template}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>{t("support.ayan.wizard.fieldCategories")}</dt>
              <dd className="font-medium text-ink">{wizardUi.review.categories_count}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>{t("support.ayan.wizard.fieldItems")}</dt>
              <dd className="font-medium text-ink">{wizardUi.review.items_count}</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
