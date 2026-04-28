"use client";

import SectionShell from "../../../components/menu/builder/SectionShell";

/**
 * Iterates `settings.sections`, filters disabled, and wraps each rendered
 * section with `SectionShell` (only when builder.enabled).
 *
 * @param {Object} props
 * @param {Array}  props.sections   normalized sections list
 * @param {Function(section, index): React.ReactNode} props.renderSection - returns rendered jsx (or null)
 * @param {Object} [props.builder]
 * @param {React.ReactNode} [props.fallback] - rendered when sections list is empty
 */
export default function SectionsPipe({ sections, renderSection, builder, fallback }) {
  const builderEnabled = Boolean(builder?.enabled);
  const list = Array.isArray(sections) ? sections.filter((s) => s && s.enabled !== false) : [];

  if (list.length === 0 && fallback) return fallback;

  return list.map((sec, idx) => {
    const content = renderSection(sec, idx);
    if (!content) return null;
    if (builderEnabled) {
      return (
        <SectionShell key={String(sec.id)} section={sec} index={idx} builder={builder}>
          {content}
        </SectionShell>
      );
    }
    return <div key={String(sec.id)}>{content}</div>;
  });
}
