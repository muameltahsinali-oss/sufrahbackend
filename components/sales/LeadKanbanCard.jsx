"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";

export default function LeadKanbanCard({
  lead,
  checked,
  onToggle,
  statusLabel,
  dragLabel,
  clientsBasePath = "/sales/clients",
  viewClientLabel = "View client",
  convertOpenLabel = "Convert",
  onConvertLead,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `lead-${lead.id}`,
    data: { type: "lead", leadId: lead.id, status: lead.status },
  });

  const style = useMemo(
    () => ({
      transform: CSS.Translate.toString(transform),
      opacity: isDragging ? 0.45 : 1,
    }),
    [transform, isDragging],
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-xl border border-black/10 bg-white p-3 shadow-sm",
        isDragging && "ring-2 ring-black/10",
      )}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium text-ink flex items-center gap-2">
            {lead.restaurant_name}
            {lead.lead_type === "mall" ? (
              <span className="shrink-0 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                Mall 🏬
              </span>
            ) : null}
          </p>
          <p className="truncate text-sm text-graphite">{lead.contact_name || lead.phone || "—"}</p>
        </div>
        <label className="inline-flex items-center gap-1 text-xs text-graphite">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onToggle(lead.id, e.target.checked)}
            onPointerDown={(e) => e.stopPropagation()}
          />
        </label>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-graphite">
        <span className="rounded-full border border-black/10 bg-mist px-2 py-0.5 text-ink">{statusLabel}</span>
        <span>#{lead.id}</span>
      </div>

      {lead.converted_owner_id ? (
        <Link
          href={`${clientsBasePath}/${lead.converted_owner_id}`}
          className="mb-2 inline-flex text-xs font-medium text-ink underline-offset-2 hover:underline"
        >
          {viewClientLabel}
        </Link>
      ) : null}

      {lead.status === "won" && !lead.converted_owner_id && onConvertLead ? (
        <Button type="button" size="sm" variant="secondary" className="mb-2 w-full" onClick={() => onConvertLead(lead)}>
          {convertOpenLabel}
        </Button>
      ) : null}

      <button
        type="button"
        className="inline-flex w-full items-center justify-center rounded-lg border border-black/10 bg-paper px-2 py-1.5 text-xs font-medium text-ink hover:bg-mist"
        {...listeners}
        {...attributes}
      >
        {dragLabel}
      </button>
    </div>
  );
}
