"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Headset, History, Loader2, MessageSquarePlus, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { supportApi } from "../../features/support/support.api";
import { executeAyanAction } from "../../lib/ai/ayan/executeAction";
import { buildPageContext, getContextualQuickPrompts } from "../../lib/ai/ayan/pageContext";
import { getAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import AyanActionConfirmModal from "./AyanActionConfirmModal";
import AyanMessageContent from "./AyanMessageContent";
import AyanVoiceInput from "./AyanVoiceInput";

function mapStoredMessage(message) {
  return {
    role: message.role,
    content: message.content,
    proposed_action: message.metadata?.proposed_action ?? message.proposed_action ?? null,
  };
}

function IconActionButton({ onClick, disabled, active, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg border transition",
        active
          ? "border-brand/30 bg-brand/10 text-brand"
          : "border-black/10 text-graphite hover:bg-mist hover:text-ink",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      {children}
    </button>
  );
}

function formatSessionDate(value, locale) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en" : "ar-IQ", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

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
  const [booting, setBooting] = useState(true);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [pastSessions, setPastSessions] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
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

  const buildWelcomeMessage = useCallback(() => {
    const name = user?.name || (isAr ? "صديقي" : "there");
    return { role: "assistant", content: t("support.ayan.welcome", { name }) };
  }, [isAr, t, user?.name]);

  const refreshSessionList = useCallback(async () => {
    try {
      const listRes = await supportApi.listChatSessions({
        audience,
        menu_id: menuId,
        limit: 20,
      });
      const sessions = listRes?.data ?? listRes ?? [];
      setPastSessions(Array.isArray(sessions) ? sessions : []);
    } catch {
      // optional
    }
  }, [audience, menuId]);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      setBooting(true);
      setError("");

      try {
        const listRes = await supportApi.listChatSessions({
          audience,
          menu_id: menuId,
          limit: 20,
        });
        const sessions = listRes?.data ?? listRes ?? [];
        if (cancelled) return;

        setPastSessions(Array.isArray(sessions) ? sessions : []);

        const recent = (Array.isArray(sessions) ? sessions : []).find((s) => s.messages_count > 0);
        if (recent?.id) {
          const sessionRes = await supportApi.getChatSession(recent.id);
          const data = sessionRes?.data ?? sessionRes;
          const loaded = (data?.messages || []).map(mapStoredMessage);
          if (!cancelled && loaded.length) {
            setSessionId(recent.id);
            setMessages(loaded);
            return;
          }
        }

        const created = await supportApi.createChatSession({
          audience,
          menu_id: menuId,
          locale,
        });
        const id = created?.data?.id ?? created?.id;
        if (!cancelled) {
          if (id) setSessionId(id);
          setMessages([buildWelcomeMessage()]);
        }
      } catch {
        if (!cancelled) {
          setMessages([buildWelcomeMessage()]);
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [audience, menuId, locale, buildWelcomeMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, suggestedActions, historyOpen]);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = String(text || "").trim();
      if (!trimmed || busy || booting) return;

      setError("");
      setBusy(true);
      setSuggestedActions([]);
      const userMsg = { role: "user", content: trimmed };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      try {
        const history = messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .slice(-12)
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
        refreshSessionList();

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
    [audience, booting, busy, locale, menuId, messages, pageContext, refreshSessionList, sessionId, t],
  );

  async function handleConfirmAction() {
    if (!pendingAction) return;
    setActionBusy(true);
    setError("");
    try {
      await executeAyanAction(pendingAction, user);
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

  async function startNewChat() {
    if (busy || booting) return;
    setError("");
    setSuggestedActions([]);
    try {
      const created = await supportApi.createChatSession({
        audience,
        menu_id: menuId,
        locale,
      });
      const id = created?.data?.id ?? created?.id;
      if (id) {
        setSessionId(id);
        setMessages([buildWelcomeMessage()]);
        setHistoryOpen(false);
        await refreshSessionList();
      }
    } catch (e) {
      setError(e?.message || t("support.ayan.error"));
    }
  }

  async function loadSession(id) {
    if (!id || busy || booting) return;
    setError("");
    setSuggestedActions([]);
    try {
      const sessionRes = await supportApi.getChatSession(id);
      const data = sessionRes?.data ?? sessionRes;
      const loaded = (data?.messages || []).map(mapStoredMessage);
      setSessionId(id);
      setMessages(loaded.length ? loaded : [buildWelcomeMessage()]);
      setHistoryOpen(false);
    } catch (e) {
      setError(e?.message || t("support.ayan.error"));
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
        <div className="border-b border-black/8 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">{t("support.ayan.title")}</p>
              <p className="text-xs text-ash">{t("support.ayan.subtitle")}</p>
            </div>
            <div className="flex items-center gap-1">
              <IconActionButton
                onClick={() => setHistoryOpen((v) => !v)}
                active={historyOpen}
                label={t("support.ayan.history")}
              >
                <History className="h-4 w-4" strokeWidth={2} />
              </IconActionButton>
              <IconActionButton
                onClick={startNewChat}
                disabled={busy || booting}
                label={t("support.ayan.newChat")}
              >
                <MessageSquarePlus className="h-4 w-4" strokeWidth={2} />
              </IconActionButton>
              <IconActionButton
                onClick={handleHandoff}
                disabled={handoffBusy || busy || booting}
                label={t("support.ayan.handoff")}
              >
                {handoffBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                ) : (
                  <Headset className="h-4 w-4" strokeWidth={2} />
                )}
              </IconActionButton>
              {onClose ? (
                <IconActionButton onClick={onClose} label={t("common.close")}>
                  <X className="h-4 w-4" strokeWidth={2} />
                </IconActionButton>
              ) : null}
            </div>
          </div>

          {historyOpen ? (
            <div className="mt-3 max-h-36 space-y-1 overflow-y-auto rounded-xl border border-black/8 bg-mist/40 p-2">
              {pastSessions.length === 0 ? (
                <p className="px-1 py-2 text-xs text-ash">{t("support.ayan.noHistory")}</p>
              ) : (
                pastSessions.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => loadSession(session.id)}
                    className={cn(
                      "flex w-full flex-col rounded-lg px-2 py-1.5 text-start hover:bg-white",
                      sessionId === session.id && "bg-white ring-1 ring-brand/20",
                    )}
                  >
                    <span className="text-[11px] font-medium text-ink">
                      {formatSessionDate(session.updated_at || session.created_at, locale)}
                    </span>
                    <span className="line-clamp-1 text-[11px] text-ash">
                      {session.preview || t("support.ayan.messagesCount", { count: session.messages_count || 0 })}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {booting ? (
            <div className="text-xs text-ash">{t("support.ayan.loadingHistory")}</div>
          ) : null}
          {messages.map((m, idx) => (
            <div
              key={`${idx}-${m.role}`}
              className={cn(
                "max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
                m.role === "user" ? "ms-auto bg-brand text-white" : "bg-mist text-ink",
              )}
            >
              <AyanMessageContent content={m.content} inverted={m.role === "user"} />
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
              disabled={busy || booting}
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
            disabled={busy || booting}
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
            disabled={busy || booting}
          />
          <Button type="submit" disabled={busy || booting || !input.trim()}>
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
