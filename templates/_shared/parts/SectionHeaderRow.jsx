"use client";

import EditableText from "../../../components/menu/builder/EditableText";

export default function SectionHeaderRow({
  sectionId,
  title = "",
  actionText = "",
  builder,
  builderEnabled,
  className = "mb-3 mt-5",
}) {
  const safeTitle = String(title || "");
  const safeAction = String(actionText || "");
  return (
    <div className={`${className} flex items-center justify-between gap-3`}>
      <EditableText
        enabled={builderEnabled}
        value={safeTitle}
        className="text-base font-extrabold tracking-tight text-zinc-900"
        onCommit={(v) => {
          if (!sectionId) return;
          builder?.updateSectionProps?.(sectionId, { listTitle: String(v || "") });
        }}
      />
      {safeAction ? (
        <EditableText
          enabled={builderEnabled}
          value={safeAction}
          className="text-sm font-semibold"
          style={{ color: "var(--safrah-primary)" }}
          onCommit={(v) => {
            if (!sectionId) return;
            builder?.updateSectionProps?.(sectionId, { listActionText: String(v || "") });
          }}
          as="span"
        />
      ) : null}
    </div>
  );
}
