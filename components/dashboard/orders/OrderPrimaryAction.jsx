"use client";

import { Button } from "../../ui/Button";

export default function OrderPrimaryAction({ action, busy, onAction, t }) {
  if (!action) return null;
  const label = t(action.i18nKey);
  return (
    <Button type="button" size="sm" disabled={busy} onClick={() => onAction(action.status)}>
      {label}
    </Button>
  );
}
