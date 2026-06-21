"use client";

import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";

export default function OrderPrimaryAction({ action, busy, onAction, t, className }) {
  if (!action) return null;
  const label = t(action.i18nKey);
  return (
    <Button
      type="button"
      size="sm"
      disabled={busy}
      className={cn(className)}
      onClick={() => onAction(action.status)}
    >
      {label}
    </Button>
  );
}
