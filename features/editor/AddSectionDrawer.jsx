"use client";

import { useMemo } from "react";

import { Modal } from "../../components/ui/Modal";
import { cn } from "../../components/ui/cn";
import { SectionIcon } from "./SectionIcons";
import {
  SECTION_GROUP_LABEL_KEYS,
  SECTION_GROUP_ORDER,
  SECTION_TYPE_CATALOG,
  canAddSection,
} from "./sectionCatalog";

/**
 * Categorized "Add section" drawer. Shared by:
 *   - the panel "+ Add Section" button (insert at top, addIndex=0)
 *   - the canvas "+" between sections (insert at index N)
 *
 * Already-added unique types render as disabled with an "Already added" pill.
 *
 * @param {Object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {(type:string) => void} props.onAdd
 * @param {Array} props.sections
 * @param {Function} props.t
 */
export default function AddSectionDrawer({ open, onClose, onAdd, sections, t }) {
  const groups = useMemo(() => {
    const list = Array.isArray(sections) ? sections : [];
    const out = SECTION_GROUP_ORDER.map((g) => ({
      id: g,
      label: SECTION_GROUP_LABEL_KEYS[g],
      types: SECTION_TYPE_CATALOG.filter((entry) => entry.group === g).map((entry) => {
        const gate = canAddSection(entry.type, list);
        return {
          ...entry,
          disabled: !gate.ok,
          reason: gate.reason || "",
        };
      }),
    })).filter((g) => g.types.length > 0);
    return out;
  }, [sections]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("editor.addSection.title")}
      description={t("editor.addSection.desc")}
    >
      <div className="space-y-5">
        {groups.map((group) => (
          <section key={group.id}>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              {t(group.label)}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {group.types.map((entry) => {
                const label = t(entry.labelKey);
                const desc = t(entry.descKey);
                return (
                  <button
                    key={entry.type}
                    type="button"
                    disabled={entry.disabled}
                    onClick={() => {
                      if (entry.disabled) return;
                      onAdd(entry.type);
                      onClose();
                    }}
                    className={cn(
                      "group relative flex items-start gap-3 rounded-xl border bg-white p-3 text-left transition",
                      entry.disabled
                        ? "cursor-not-allowed border-zinc-200 opacity-60"
                        : "border-zinc-200 hover:-translate-y-[1px] hover:border-zinc-300 hover:shadow-card",
                    )}
                  >
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
                      <SectionIcon name={entry.icon} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-zinc-900">
                          {label === entry.labelKey ? entry.type : label}
                        </span>
                        {entry.disabled && entry.reason === "alreadyAdded" ? (
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                            {t("editor.sections.alreadyAdded")}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500">
                        {desc === entry.descKey ? "" : desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
}
