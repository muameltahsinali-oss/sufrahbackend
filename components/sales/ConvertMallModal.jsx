"use client";

import { ConvertLeadModal } from "./ConvertLeadModal";

/** @deprecated Use ConvertLeadModal directly */
export function ConvertMallModal({ lead, onClose, onSuccess, convertFn, loadPlans }) {
  return (
    <ConvertLeadModal
      lead={lead}
      onClose={onClose}
      onSuccess={onSuccess}
      convertFn={convertFn}
      loadPlans={loadPlans}
    />
  );
}
