"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Headset, History, Loader2, MessageSquarePlus, Send, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { supportApi } from "../../features/support/support.api";
import { executeAyanAction } from "../../lib/ai/ayan/executeAction";
import {
  applyWizardEvent,
  BUSINESS_TYPES,
  emptyWizardDraft,
  isExplicitMenuWizardResume,
  isExplicitMenuWizardStart,
  isWizardDraftActive,
  looksLikeMenuNameAnswer,
  mergeWizardDraft,
  sanitizeWizardDraftForApi,
  startMenuWizard,
  WIZARD_DRAFT_KEY_PREFIX,
} from "../../lib/ai/ayan/menuWizard.shared";
import { buildPageContext, getContextualQuickPromptEntries } from "../../lib/ai/ayan/pageContext";
import { getAuthUser } from "../../lib/authSession";
import {
  buildAyanHandoffWhatsAppMessage,
  buildSupportWhatsAppUrl,
  resolveSupportWhatsAppNumber,
} from "../../lib/support/contact";
import { useI18n } from "../../lib/i18n/useI18n";
import { useMenuContext } from "../../store/menuContext";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import AyanActionConfirmModal from "./AyanActionConfirmModal";
import AyanHandoffModal from "./AyanHandoffModal";
import AyanMessageContent from "./AyanMessageContent";
import AyanCard from "./AyanCard";
import AyanTemplatePreviewModal from "./AyanTemplatePreviewModal";
import AyanVoiceInput from "./AyanVoiceInput";
import AyanWizardUI from "./AyanWizardUI";

const ACTIVE_MENU_ACTIONS = new Set(["toggle_accepting_orders", "change_template"]);
const MENU_MUTATION_ACTIONS = new Set([
  "create_item",
  "update_item",
  "delete_item",
  "create_category",
  "update_category",
  "delete_category",
]);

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
        "flex h-9 w-9 items-center justify-center rounded-xl border transition sm:h-8 sm:w-8 sm:rounded-lg",
        active
          ? "border-brand/30 bg-brand/10 text-brand"
          : "border-black/8 bg-white text-graphite hover:border-brand/20 hover:bg-brand/5 hover:text-brand",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      {children}
    </button>
  );
}

function ThinkingIndicator({ label }) {
  return (
    <div className="flex items-center gap-2 text-xs text-ash">
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand/70 [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand/70 [animation-delay:120ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand/70 [animation-delay:240ms]" />
      </span>
      <span>{label}</span>
    </div>
  );
}

function resolveAyanErrorMessage(error, t) {
  if (error?.code === "model_overloaded" || error?.retryable) {
    return t("support.ayan.overloadFinal");
  }
  return error?.message || t("support.ayan.error");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendAyanWithRetry(requestBody, { t, onRetrying }) {
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await supportApi.sendAyanMessage(requestBody);
    } catch (error) {
      lastError = error;
      if (!error?.retryable || attempt > 0) {
        throw error;
      }
      onRetrying?.();
      await sleep(2000);
    }
  }
  throw lastError;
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
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const refreshActiveMenu = useMenuContext((s) => s.refreshActiveMenu);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [booting, setBooting] = useState(true);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [supportSettings, setSupportSettings] = useState(null);
  const [error, setError] = useState("");
  const [failedRequest, setFailedRequest] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [pastSessions, setPastSessions] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [suggestedActions, setSuggestedActions] = useState([]);
  const [wizardUi, setWizardUi] = useState(null);
  const [wizardDraft, setWizardDraft] = useState(() => emptyWizardDraft());
  const [templatePreview, setTemplatePreview] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewBusy, setPreviewBusy] = useState(false);
  const bottomRef = useRef(null);
  const user = getAuthUser();
  const wizardDraftKey = `${WIZARD_DRAFT_KEY_PREFIX}_${user?.id || "anon"}`;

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
    return getContextualQuickPromptEntries(page, locale);
  }, [pathname, menuId, menuName, audience, locale]);

  const buildWelcomeMessage = useCallback(() => {
    const name = user?.name || (isAr ? "صديقي" : "there");
    return { role: "assistant", content: t("support.ayan.welcome", { name }) };
  }, [isAr, t, user?.name]);

  const persistWizardDraft = useCallback(
    (draft) => {
      if (typeof window === "undefined") return;
      try {
        if (isWizardDraftActive(draft)) {
          localStorage.setItem(wizardDraftKey, JSON.stringify(draft));
        } else {
          localStorage.removeItem(wizardDraftKey);
        }
      } catch {
        // ignore
      }
    },
    [wizardDraftKey],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(wizardDraftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (isWizardDraftActive(parsed)) {
        setWizardDraft(mergeWizardDraft(emptyWizardDraft(), parsed));
      } else {
        localStorage.removeItem(wizardDraftKey);
        setWizardDraft(emptyWizardDraft());
      }
    } catch {
      localStorage.removeItem(wizardDraftKey);
    }
  }, [wizardDraftKey]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await supportApi.getSettings();
        if (!cancelled) setSupportSettings(res?.data ?? res);
      } catch {
        // optional
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const whatsappAvailable = useMemo(
    () => Boolean(resolveSupportWhatsAppNumber(supportSettings)),
    [supportSettings],
  );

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
    async (text, options = {}) => {
      const trimmed = String(text || "").trim();
      if (!trimmed || busy || booting) return;

      const event = options.wizard_event || null;
      let draftPayload = options.wizard_draft
        ? mergeWizardDraft(emptyWizardDraft(), options.wizard_draft)
        : mergeWizardDraft(emptyWizardDraft(), wizardDraft);

      if (event) {
        draftPayload = applyWizardEvent(draftPayload, event);
      } else if (isExplicitMenuWizardStart(trimmed)) {
        draftPayload = startMenuWizard();
      } else if (isExplicitMenuWizardResume(trimmed)) {
        const stored = sanitizeWizardDraftForApi(draftPayload);
        draftPayload = isWizardDraftActive(stored) ? stored : draftPayload;
      } else if (draftPayload.active && draftPayload.awaiting_name) {
        if (looksLikeMenuNameAnswer(trimmed)) {
          draftPayload = mergeWizardDraft(draftPayload, {
            name: trimmed,
            awaiting_name: false,
            step: "business_type",
          });
        } else {
          draftPayload = emptyWizardDraft();
        }
      }

      draftPayload = sanitizeWizardDraftForApi(draftPayload);
      setWizardDraft(draftPayload);
      persistWizardDraft(draftPayload);

      setError("");
      setFailedRequest(null);
      setBusy(true);
      setSuggestedActions([]);
      setWizardUi(null);
      const userMsg = { role: "user", content: trimmed };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      try {
        const history = messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .slice(-12)
          .map((m) => ({ role: m.role, content: m.content }));

        const res = await sendAyanWithRetry(
          {
            message: trimmed,
            locale,
            audience,
            menu_id: menuId,
            session_id: sessionId,
            history,
            page_context: pageContext,
            workflow_id: options.workflowId || null,
            wizard_draft: isWizardDraftActive(draftPayload) ? draftPayload : null,
            wizard_event: event,
          },
          {
            t,
            onRetrying: () => setError(t("support.ayan.overload")),
          },
        );

        const data = res?.data ?? res;
        const reply = data?.reply || "";
        const card = data?.card || null;
        const proposed = data?.proposed_action || null;
        const navActions = Array.isArray(data?.suggested_actions) ? data.suggested_actions : [];
        const nextWizardUi = isWizardDraftActive(draftPayload) ? data?.wizard_ui || null : null;
        const nextWizardDraft = sanitizeWizardDraftForApi(
          data?.wizard_draft ? mergeWizardDraft(emptyWizardDraft(), data.wizard_draft) : draftPayload,
        );

        setWizardUi(nextWizardUi);
        setWizardDraft(nextWizardDraft);
        persistWizardDraft(nextWizardDraft);

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: reply,
            card,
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
        setError(resolveAyanErrorMessage(e, t));
        setFailedRequest({ text: trimmed, options });
        setMessages((prev) => prev.slice(0, -1));
        setInput(trimmed);
      } finally {
        setBusy(false);
      }
    },
    [
      audience,
      booting,
      busy,
      locale,
      menuId,
      messages,
      pageContext,
      persistWizardDraft,
      refreshSessionList,
      sessionId,
      t,
      wizardDraft,
    ],
  );

  const handleWizardEvent = useCallback(
    (event) => {
      if (busy || booting) return;
      const nextDraft = applyWizardEvent(wizardDraft, event);
      let message = "";

      if (event.type === "select_business_type") {
        const bt = BUSINESS_TYPES.find((b) => b.id === event.value);
        message = isAr
          ? `نوع النشاط: ${bt?.labelAr || event.value}`
          : `Business type: ${bt?.labelEn || event.value}`;
      } else if (event.type === "select_template") {
        message = isAr
          ? `اخترت القالب: ${event.templateId}`
          : `Selected template: ${event.templateId}`;
      } else if (event.type === "yes_no" && event.field === "create_starter_categories") {
        message = event.value
          ? isAr
            ? "نعم، أنشئ تصنيفات أولية"
            : "Yes, create starter categories"
          : isAr
            ? "لا، بدون تصنيفات أولية"
            : "No starter categories";
      } else if (event.type === "yes_no" && event.field === "create_starter_items") {
        message = event.value
          ? isAr
            ? "نعم، أنشئ أصنافاً تجريبية"
            : "Yes, generate example items"
          : isAr
            ? "تخطي الأصناف التجريبية"
            : "Skip example items";
      } else if (event.type === "wizard_cancel") {
        message = isAr ? "ألغيت معالج إنشاء القائمة" : "Cancelled menu creation wizard";
        setWizardUi(null);
        setWizardDraft(emptyWizardDraft());
        persistWizardDraft(emptyWizardDraft());
      } else if (event.type === "wizard_skip") {
        message = isAr ? "تخطي هذه الخطوة" : "Skip this step";
      } else if (event.type === "wizard_back") {
        message = isAr ? "الرجوع للخطوة السابقة" : "Go back to previous step";
      }

      if (!message) return;
      sendMessage(message, { wizard_event: event, wizard_draft: nextDraft });
    },
    [booting, busy, isAr, sendMessage, wizardDraft, persistWizardDraft],
  );

  const handlePreviewTemplate = useCallback(
    async (templateId) => {
      if (!templateId || previewBusy) return;
      setPreviewBusy(true);
      setError("");
      try {
        const res = await supportApi.getAyanTemplatePreview(templateId, locale);
        const preview = res?.data ?? res;
        setTemplatePreview(preview);
        setPreviewOpen(true);
      } catch (e) {
        setError(e?.message || t("support.ayan.error"));
      } finally {
        setPreviewBusy(false);
      }
    },
    [locale, previewBusy, t],
  );

  async function handleConfirmAction() {
    if (!pendingAction) return;
    setActionBusy(true);
    setError("");
    const actionType = pendingAction?.type;
    try {
      const result = await executeAyanAction(pendingAction, user);
      if (ACTIVE_MENU_ACTIONS.has(actionType)) {
        if (result?.id) setActiveMenu(result);
        else void refreshActiveMenu();
      }
      if (MENU_MUTATION_ACTIONS.has(actionType)) {
        const { useMenuStore } = await import("../../store/menuStore");
        await useMenuStore.getState().fetchMenu();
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
      if (actionType === "create_menu_wizard") {
        setWizardDraft(emptyWizardDraft());
        setWizardUi(null);
        persistWizardDraft(emptyWizardDraft());
      }
    } catch (e) {
      setError(e?.message || t("support.ayan.actionFailed"));
    } finally {
      setActionBusy(false);
    }
  }

  function openHandoffChooser() {
    if (handoffBusy || busy || booting) return;
    setHandoffOpen(true);
  }

  async function handleHandoffTicket() {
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
      setHandoffOpen(false);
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

  function handleHandoffWhatsApp() {
    const phone = resolveSupportWhatsAppNumber(supportSettings);
    const text = buildAyanHandoffWhatsAppMessage({
      locale,
      user,
      audience,
      menuId,
      menuName,
      pageContext,
      messages,
    });
    const url = buildSupportWhatsAppUrl(phone, text);
    if (!url) {
      setError(t("support.ayan.handoffWhatsAppUnavailable"));
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    setHandoffOpen(false);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: t("support.ayan.whatsappOpened"),
      },
    ]);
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

  function handleCardAction(action) {
    if (action?.type === "navigate" && action.href) {
      window.location.href = action.href;
      return;
    }
    if (action?.proposed_action) {
      setPendingAction(action.proposed_action);
      setConfirmOpen(true);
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
          "flex flex-col overflow-hidden bg-white",
          embedded
            ? "min-h-[min(520px,72dvh)] w-full rounded-2xl border border-black/8"
            : "fixed inset-0 z-[70] sm:inset-auto sm:bottom-20 sm:end-4 sm:h-[min(560px,85dvh)] sm:w-[min(400px,calc(100vw-2rem))] sm:rounded-2xl sm:border sm:border-black/8 sm:shadow-2xl",
          className,
        )}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="shrink-0 border-b border-black/8 bg-gradient-to-b from-paper/80 to-white px-3 py-3 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-sm shadow-brand/20">
                <Sparkles className="h-4 w-4" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{t("support.ayan.title")}</p>
                <p className="truncate text-[11px] text-ash sm:text-xs">{t("support.ayan.subtitle")}</p>
              </div>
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
                onClick={openHandoffChooser}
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
            <div className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-black/8 bg-paper/60 p-2 sm:max-h-36">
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

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4">
          {booting ? (
            <div className="text-xs text-ash">{t("support.ayan.loadingHistory")}</div>
          ) : null}
          {messages.map((m, idx) => (
            <div
              key={`${idx}-${m.role}`}
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[85%]",
                m.role === "user"
                  ? "ms-auto bg-brand text-white shadow-sm shadow-brand/15"
                  : "border border-black/6 bg-white text-ink shadow-sm",
              )}
            >
              <AyanMessageContent content={m.content} inverted={m.role === "user"} />
              {m.role === "assistant" && m.card ? (
                <AyanCard
                  card={m.card}
                  onAction={handleCardAction}
                  onNavigate={handleSuggestedAction}
                />
              ) : null}
            </div>
          ))}
          {busy ? <ThinkingIndicator label={t("support.ayan.thinking")} /> : null}
          <AyanWizardUI
            wizardUi={wizardUi}
            wizardDraft={wizardDraft}
            disabled={busy || booting}
            onEvent={handleWizardEvent}
            onPreviewTemplate={handlePreviewTemplate}
          />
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

        {error ? (
          <div className="flex shrink-0 items-center justify-between gap-2 px-3 pb-1 sm:px-4">
            <p className="text-xs text-rose-600">{error}</p>
            {failedRequest ? (
              <button
                type="button"
                onClick={() => {
                  const payload = failedRequest;
                  setFailedRequest(null);
                  sendMessage(payload.text, payload.options || {});
                }}
                disabled={busy || booting}
                className="shrink-0 text-xs font-medium text-brand hover:underline disabled:opacity-50"
              >
                {t("site.error.retry")}
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="shrink-0 border-t border-black/5 bg-white">
          <div className="flex gap-2 overflow-x-auto px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quickPrompts.map((entry) => (
              <button
                key={entry.text}
                type="button"
                onClick={() => sendMessage(entry.text, { workflowId: entry.workflowId })}
                disabled={busy || booting}
                className="shrink-0 rounded-full border border-black/10 bg-paper/50 px-3 py-1.5 text-[11px] text-graphite transition hover:border-brand/25 hover:bg-brand/5 hover:text-brand disabled:opacity-50"
              >
                {entry.text}
              </button>
            ))}
          </div>

          <form
            className="border-t border-black/8 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-paper/40 p-1.5 focus-within:border-brand/40 focus-within:ring-2 focus-within:ring-brand/10">
              <AyanVoiceInput
                compact
                disabled={busy || booting}
                onInterim={(text) => setInput(text)}
                onComplete={(text) => {
                  setInput(text);
                  sendMessage(text);
                }}
              />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("support.ayan.placeholder")}
                className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-ash"
                disabled={busy || booting}
                enterKeyHint="send"
              />
              <Button
                type="submit"
                size="sm"
                disabled={busy || booting || !input.trim()}
                className="h-9 shrink-0 rounded-xl px-3 sm:px-4"
                aria-label={t("support.ayan.send")}
              >
                <Send className="h-4 w-4 sm:hidden" strokeWidth={2} />
                <span className="hidden sm:inline">{t("support.ayan.send")}</span>
              </Button>
            </div>
          </form>
        </div>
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

      <AyanHandoffModal
        open={handoffOpen}
        busy={handoffBusy}
        whatsappAvailable={whatsappAvailable}
        onClose={() => setHandoffOpen(false)}
        onChooseTicket={handleHandoffTicket}
        onChooseWhatsApp={handleHandoffWhatsApp}
      />

      <AyanTemplatePreviewModal
        open={previewOpen}
        preview={templatePreview}
        busy={previewBusy || busy}
        onClose={() => setPreviewOpen(false)}
        onSelect={(templateId) => {
          setPreviewOpen(false);
          handleWizardEvent({ type: "select_template", templateId });
        }}
      />
    </>
  );
}
