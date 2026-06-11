"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { supportApi } from "../../features/support/support.api";
import { executeAyanAction } from "../../lib/ai/ayan/executeAction";
import { buildPageContext, getContextualQuickPrompts } from "../../lib/ai/ayan/pageContext";
import { getAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import AyanActionConfirmModal from "./AyanActionConfirmModal";
import AyanVoiceInput from "./AyanVoiceInput";

export default function AyanChatPanel({
  audience = "owner",
  menuId = null,
  menuName = "",
  embedded = true,
  onClose,
  className = "",
}) {
  const { t, locale, isAr } = useI18n();
  const pathname = usePathname();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [suggestedActions, setSuggestedActions] = useState([]);
  const bottomRef = useRef(null);
  const user = getAuthUser();

  const pageContext = useMemo(
    () =>
      buildPageContext({
        pathname,
        menuId,
        menuName,
        audience,
      }),
    [pathname, menuId, menuName, audience],
  );

  const quickPrompts = useMemo(() => {
    const page = buildPageContext({
      pathname,
      menuId,
      menuName,
      audience,
    });
    return getContextualQuickPrompts(page, locale);
  }, [pathname, menuId, menuName, audience, locale]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await supportApi.createChatSession({
          audience,
          menu_id: menuId,
          locale,
        });
        const id = res?.data?.id ?? res?.id;
        if (!cancelled && id) setSessionId(id);
      } catch {
        // optional
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [audience, menuId, locale]);

  useEffect(() => {
    if (!messages.length) {
      const name = user?.name || (isAr ? "صديقي" : "there");
      setMessages([
        {
          role: "assistant",
          content: t("support.ayan.welcome", { name }),
        },
      ]);
    }
  }, [user?.name, isAr, t, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, suggestedActions]);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = String(text || "").trim();
      if (!trimmed || busy) return;

      setError("");
      setBusy(true);
      setSuggestedActions([]);
      const userMsg = { role: "user", content: trimmed };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      try {
        const history = messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .slice(-10)
          .map((m) => ({ role: m.role, content: m.content }));

        const res = await supportApi.sendAyanMessage({
          message: trimmed,
          locale,
          audience,
          menu_id: menuId,
          session_id: sessionId,
          history,
          page_context: pageContext,
        });

        const data = res?.data ?? res;
        const reply = data?.reply || "";
        const proposed = data?.proposed_action || null;
        const navActions = Array.isArray(data?.suggested_actions) ? data.suggested_actions : [];

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: reply,
            proposed_action: proposed,
          },
        ]);

        setSuggestedActions(navActions);

        if (proposed) {
          setPendingAction(proposed);
          setConfirmOpen(true);
        }
      } catch (e) {
        setError(e?.message || t("support.ayan.error"));
        setMessages((prev) => prev.slice(0, -1));
        setInput(trimmed);
      } finally {
        setBusy(false);
      }
    },
    [audience, busy, locale, menuId, messages, pageContext, sessionId, t],
  );

  async function handleConfirmAction() {
    if (!pendingAction) return;
    setActionBusy(true);
    setError("");
    try {
      if (pendingAction.type === "navigate") {
        await executeAyanAction(pendingAction, user);
      } else {
        await executeAyanAction(pendingAction, user);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: t("support.ayan.actionSuccess"),
        },
      ]);
      setConfirmOpen(false);
      setPendingAction(null);
    } catch (e) {
      setError(e?.message || t("support.ayan.actionFailed"));
    } finally {
      setActionBusy(false);
    }
  }

  async function handleHandoff() {
    if (handoffBusy) return;
    setHandoffBusy(true);
    setError("");
    try {
      const snapshot = messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await supportApi.createHandoffTicket({
        locale,
        audience,
        menu_id: menuId,
        messages: snapshot,
        page_context: pageContext,
      });

      const ticket = res?.data?.ticket ?? res?.ticket;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: t("support.ayan.handoffSuccess", {
            id: ticket?.id || "—",
          }),
        },
      ]);
    } catch (e) {
      setError(e?.message || t("support.ayan.handoffFailed"));
    } finally {
      setHandoffBusy(false);
    }
  }

  function handleSuggestedAction(action) {
    if (action?.type === "navigate" && action.href) {
      window.location.href = action.href;
      return;
    }
    if (action?.message) {
      sendMessage(action.message);
    }
  }

  return (
    <>
      <div
        className={cn(
          "flex flex-col overflow-hidden rounded-2xl border border-black/8 bg-white",
          embedded ? "min-h-[420px]" : "fixed bottom-20 end-4 z-[70] h-[min(520px,80vh)] w-[min(400px,calc(100vw-2rem))] shadow-2xl",
          className,
        )}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="flex items-center justify-between border-b border-black/8 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">{t("support.ayan.title")}</p>
            <p className="text-xs text-ash">{t("support.ayan.subtitle")}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleHandoff}
              disabled={handoffBusy || busy}
              className="rounded-lg border border-black/10 px-2 py-1 text-[11px] font-medium text-graphite hover:bg-mist disabled:opacity-50"
            >
              {handoffBusy ? t("common.loading") : t("support.ayan.handoff")}
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-2 py-1 text-xs text-ash hover:bg-mist"
                aria-label={t("common.close")}
              >
                ✕
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, idx) => (
            <div
              key={`${idx}-${m.role}`}
              className={cn(
                "max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
                m.role === "user" ? "ms-auto bg-brand text-white" : "bg-mist text-ink",
              )}
            >
              {m.content}
            </div>
          ))}
          {busy ? (
            <div className="text-xs text-ash">{t("support.ayan.thinking")}</div>
          ) : null}
          {suggestedActions.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {suggestedActions.map((action) => (
                <button
                  key={action.href || action.label}
                  type="button"
                  onClick={() => handleSuggestedAction(action)}
                  className="rounded-full border border-brand/30 bg-brand/5 px-2.5 py-1 text-[11px] font-medium text-brand hover:bg-brand/10"
                >
                  {action.label}
                </button>
              ))}
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        {error ? <p className="px-4 pb-1 text-xs text-rose-600">{error}</p> : null}

        <div className="flex flex-wrap gap-1.5 border-t border-black/5 px-3 py-2">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={busy}
              className="rounded-full border border-black/10 px-2.5 py-1 text-[11px] text-graphite hover:bg-mist disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          className="flex gap-2 border-t border-black/8 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
        >
          <AyanVoiceInput
            disabled={busy}
            onTranscript={(text) => {
              setInput(text);
              sendMessage(text);
            }}
          />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("support.ayan.placeholder")}
            className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand"
            disabled={busy}
          />
          <Button type="submit" disabled={busy || !input.trim()}>
            {t("support.ayan.send")}
          </Button>
        </form>
      </div>

      <AyanActionConfirmModal
        open={confirmOpen}
        action={pendingAction}
        busy={actionBusy}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingAction(null);
        }}
      />
    </>
  );
}
