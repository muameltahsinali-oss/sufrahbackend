"use client";

import { useMemo } from "react";
import { DndContext, PointerSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { canTransitionLeadStatus } from "../../lib/crm/leadTransitions";
import LeadKanbanCard from "./LeadKanbanCard";

function KanbanColumn({
  status,
  title,
  leads,
  totalCount,
  hasMore,
  onLoadMore,
  loadMoreLabel,
  loadingMore,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  selectAllLabel,
  dragLabel,
  clientsBasePath,
  viewClientLabel,
  convertOpenLabel,
  onConvertLead,
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  const allChecked = leads.length > 0 && leads.every((lead) => selectedIds.includes(lead.id));
  const badge = totalCount != null ? `${leads.length}/${totalCount}` : String(leads.length);

  return (
    <section
      ref={setNodeRef}
      className={`w-[280px] shrink-0 rounded-2xl border border-black/10 bg-paper p-3 ${isOver ? "ring-2 ring-black/10" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <span className="rounded-full border border-black/10 bg-white px-2 py-0.5 text-xs text-graphite">{badge}</span>
      </div>
      {leads.length > 0 ? (
        <label className="mb-2 inline-flex items-center gap-2 text-xs text-graphite">
          <input type="checkbox" checked={allChecked} onChange={(e) => onToggleSelectAll(status, e.target.checked)} />
          {selectAllLabel}
        </label>
      ) : null}
      <div className="space-y-2">
        {leads.map((lead) => (
          <LeadKanbanCard
            key={lead.id}
            lead={lead}
            checked={selectedIds.includes(lead.id)}
            onToggle={onToggleSelect}
            statusLabel={title}
            dragLabel={dragLabel}
            clientsBasePath={clientsBasePath}
            viewClientLabel={viewClientLabel}
            convertOpenLabel={convertOpenLabel}
            onConvertLead={onConvertLead}
          />
        ))}
      </div>
      {hasMore && onLoadMore ? (
        <button
          type="button"
          onClick={() => onLoadMore(status)}
          disabled={loadingMore}
          className="mt-2 w-full rounded-lg border border-black/10 bg-white px-2 py-1.5 text-xs font-medium text-ink hover:bg-mist disabled:opacity-60"
        >
          {loadingMore ? "…" : loadMoreLabel}
        </button>
      ) : null}
    </section>
  );
}

export default function LeadsKanban({
  leads,
  statuses,
  columnMeta = {},
  onLoadMoreColumn,
  loadingColumn = "",
  loadMoreLabel = "Load more",
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onDropLead,
  selectAllLabel,
  dragLabel,
  clientsBasePath,
  viewClientLabel,
  convertOpenLabel,
  onConvertLead,
  isManager = false,
  onInvalidDrop,
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const grouped = useMemo(() => {
    const map = {};
    statuses.forEach((status) => {
      map[status.id] = [];
    });
    leads.forEach((lead) => {
      if (!map[lead.status]) {
        map[lead.status] = [];
      }
      map[lead.status].push(lead);
    });
    return map;
  }, [leads, statuses]);

  function handleDragEnd(event) {
    const activeData = event?.active?.data?.current;
    const targetStatus = String(event?.over?.id || "");
    if (!activeData || activeData.type !== "lead" || !targetStatus) return;
    if (activeData.status === targetStatus) return;
    if (!canTransitionLeadStatus(activeData.status, targetStatus, { isManager })) {
      onInvalidDrop?.({ id: activeData.leadId, status: activeData.status }, targetStatus);
      return;
    }
    onDropLead(activeData.leadId, targetStatus);
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max gap-3">
          {statuses.map((status) => (
            <KanbanColumn
              key={status.id}
              status={status.id}
              title={status.label}
              leads={grouped[status.id] || []}
              totalCount={columnMeta[status.id]?.total}
              hasMore={columnMeta[status.id]?.has_more}
              onLoadMore={onLoadMoreColumn}
              loadMoreLabel={loadMoreLabel}
              loadingMore={loadingColumn === status.id}
              selectedIds={selectedIds}
              onToggleSelect={onToggleSelect}
              onToggleSelectAll={onToggleSelectAll}
              selectAllLabel={selectAllLabel}
              dragLabel={dragLabel}
              clientsBasePath={clientsBasePath}
              viewClientLabel={viewClientLabel}
              convertOpenLabel={convertOpenLabel}
              onConvertLead={onConvertLead}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}
