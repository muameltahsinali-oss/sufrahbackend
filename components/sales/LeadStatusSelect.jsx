"use client";

import { statusOptionsForLead } from "../../lib/crm/leadTransitions";

/**
 * Dropdown limited to the current status and backend-allowed next statuses.
 */
export default function LeadStatusSelect({
  lead,
  value,
  onChange,
  disabled = false,
  isManager = false,
  t,
  className = "h-9 rounded-xl border border-black/10 bg-white px-2 text-xs text-ink",
}) {
  const options = statusOptionsForLead(lead, { isManager });

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled || options.length <= 1}
      className={className}
      title={options.length <= 1 ? t("sales.lead.status.noNext") : undefined}
    >
      {options.map((status) => (
        <option key={status} value={status}>
          {t(`sales.lead.status.${status}`)}
        </option>
      ))}
    </select>
  );
}
