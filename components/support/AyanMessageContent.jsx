"use client";

import { Fragment } from "react";
import { cn } from "../ui/cn";

function normalizeMarkdown(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\*\*\s*\*\*/g, "")
    .replace(/:\s*\*\*\s+/g, ": ")
    .replace(/\s+\*\*\s*$/gm, "")
    .replace(/^\*\s+\*\*/gm, "• ")
    .replace(/^\*\s+/gm, "• ")
    .trim();
}

function parseInline(text) {
  const parts = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: "bold", value: match[1] });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }

  return parts.length ? parts : [{ type: "text", value: text }];
}

function InlineContent({ text, inverted }) {
  return (
    <>
      {parseInline(text).map((part, i) =>
        part.type === "bold" ? (
          <strong key={i} className={cn("font-semibold", inverted && "text-white")}>
            {part.value}
          </strong>
        ) : (
          <Fragment key={i}>{part.value}</Fragment>
        ),
      )}
    </>
  );
}

export default function AyanMessageContent({ content, inverted = false, className = "" }) {
  const normalized = normalizeMarkdown(content);
  if (!normalized) return null;

  const lines = normalized.split("\n");
  const blocks = [];
  let listItems = [];

  function flushList() {
    if (!listItems.length) return;
    blocks.push({ type: "ul", items: [...listItems] });
    listItems = [];
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (/^[•\-]\s+/.test(line)) {
      listItems.push(line.replace(/^[•\-]\s+/, ""));
      continue;
    }

    flushList();
    blocks.push({ type: "p", text: line });
  }
  flushList();

  return (
    <div className={cn("space-y-2 break-words [overflow-wrap:anywhere]", className)}>
      {blocks.map((block, idx) => {
        if (block.type === "ul") {
          return (
            <ul key={idx} className="list-disc space-y-1 ps-4 marker:text-current/70">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <InlineContent text={item} inverted={inverted} />
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx}>
            <InlineContent text={block.text} inverted={inverted} />
          </p>
        );
      })}
    </div>
  );
}
