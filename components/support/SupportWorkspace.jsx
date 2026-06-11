"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Headphones,
  HelpCircle,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  Ticket,
} from "lucide-react";
import { supportApi } from "../../features/support/support.api";
import { getAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";
import { buildSupportWhatsAppUrl, resolveSupportWhatsAppNumber } from "../../lib/support/contact";
import AyanChatPanel from "./AyanChatPanel";
import SupportTicketCard from "./SupportTicketCard";

const TABS = [
  { id: "contact", icon: Headphones },
  { id: "ayan", icon: Sparkles },
  { id: "faq", icon: HelpCircle },
];

/**
 * @param {object} props
 * @param {'owner'|'tenant'|'mall'|'cashier'} props.audience
 * @param {number|null} [props.menuId]
 * @param {string} [props.menuName]
 */
export default function SupportWorkspace({ audience = "owner", menuId = null, menuName = "" }) {
  const { t, locale, isAr } = useI18n();
  const [tab, setTab] = useState("contact");
  const [settings, setSettings] = useState(null);
  const [faq, setFaq] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const user = getAuthUser();
  const [form, setForm] = useState({
    subject: "",
    message: "",
    contact_phone: user?.phone || "",
    contact_email: user?.email || "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [settingsRes, faqRes, ticketsRes] = await Promise.all([
        supportApi.getSettings(),
        supportApi.getKnowledge({ audience, locale }),
        supportApi.listTickets().catch(() => ({ data: [] })),
      ]);
      setSettings(settingsRes?.data ?? settingsRes);
      setFaq(faqRes?.data ?? faqRes ?? []);
      setTickets(ticketsRes?.data ?? ticketsRes ?? []);
    } catch (e) {
      setError(e?.message || t("support.error.load"));
    } finally {
      setLoading(false);
    }
  }, [audience, locale, t]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      setError(t("support.form.required"));
      return;
    }
    setSubmitting(true);
    setError("");
    setSuccess(false);
    try {
      await supportApi.createTicket({
        audience,
        menu_id: menuId,
        subject: form.subject.trim(),
        message: form.message.trim(),
        contact_phone: form.contact_phone.trim() || undefined,
        contact_email: form.contact_email.trim() || undefined,
      });
      setSuccess(true);
      setForm((f) => ({ ...f, subject: "", message: "" }));
      const ticketsRes = await supportApi.listTickets();
      setTickets(ticketsRes?.data ?? ticketsRes ?? []);
    } catch (err) {
      setError(err?.message || t("support.form.error"));
    } finally {
      setSubmitting(false);
    }
  }

  const hours = isAr ? settings?.support_hours_ar : settings?.support_hours_en;
  const whatsappNumber = resolveSupportWhatsAppNumber(settings);
  const whatsappUrl = buildSupportWhatsAppUrl(
    whatsappNumber,
    isAr ? "مرحباً فريق دعم طاولة، أحتاج مساعدة." : "Hello Tawlah support, I need help.",
  );

  const channelItems = [
    settings?.support_phone
      ? {
          key: "phone",
          label: t("support.contact.phone"),
          value: settings.support_phone,
          href: `tel:${settings.support_phone}`,
          icon: Phone,
        }
      : null,
    whatsappUrl
      ? {
          key: "whatsapp",
          label: t("support.contact.whatsapp"),
          value: settings?.support_whatsapp || settings?.support_phone,
          href: whatsappUrl,
          icon: MessageSquare,
          external: true,
        }
      : null,
    settings?.support_email
      ? {
          key: "email",
          label: t("support.contact.email"),
          value: settings.support_email,
          href: `mailto:${settings.support_email}`,
          icon: Mail,
        }
      : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8" dir={isAr ? "rtl" : "ltr"}>
      <section className="relative overflow-hidden rounded-3xl border border-brand/10 bg-gradient-to-br from-brand/[0.07] via-white to-white p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -top-16 end-0 h-40 w-40 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand ring-1 ring-brand/15">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {t("support.ayan.subtitle")}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("support.title")}</h1>
            <p className="text-sm leading-relaxed text-graphite sm:text-base">{t("support.subtitle")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setTab("ayan")} className="gap-2">
              <Sparkles className="h-4 w-4" aria-hidden />
              {t("support.hero.ayanCta")}
            </Button>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-brand/20 bg-white px-4 text-sm font-semibold text-brand transition hover:bg-brand/5"
              >
                <MessageSquare className="h-4 w-4" aria-hidden />
                {t("support.hero.whatsappCta")}
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-mist/80 p-1.5 ring-1 ring-black/5">
        {TABS.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
              tab === id
                ? "bg-white text-brand shadow-sm ring-1 ring-black/5"
                : "text-graphite hover:bg-white/60 hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{t(`support.tab.${id}`)}</span>
          </button>
        ))}
      </div>

      {error && tab !== "ayan" ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {tab === "contact" ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="border-zinc-200/80 lg:col-span-2">
              <CardHeader>
                <h2 className="text-base font-semibold text-ink">{t("support.contact.quickTitle")}</h2>
              </CardHeader>
              <CardContent className="space-y-3">
                {channelItems.length === 0 && !hours ? (
                  <p className="text-sm text-ash">{t("support.faq.empty")}</p>
                ) : null}
                {channelItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.key}
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 transition hover:border-brand/25 hover:bg-brand/[0.03]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand ring-1 ring-black/5">
                        <Icon className="h-[18px] w-[18px]" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-ash">{item.label}</span>
                        <span className="block truncate text-sm font-semibold text-ink">{item.value}</span>
                      </span>
                    </a>
                  );
                })}
                {hours ? (
                  <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-4">
                    <p className="text-xs font-medium text-ash">{t("support.contact.hours")}</p>
                    <p className="mt-1 text-sm font-medium text-ink">{hours}</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card className="border-zinc-200/80 lg:col-span-3">
              <CardHeader>
                <h2 className="text-base font-semibold text-ink">{t("support.form.title")}</h2>
                <p className="mt-1 text-sm text-ash">{t("support.tickets.subtitle")}</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <FloatingInput
                    label={t("support.form.subject")}
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  />
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-graphite">
                      {t("support.form.message")}
                    </label>
                    <textarea
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      rows={5}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FloatingInput
                      label={t("support.form.phone")}
                      value={form.contact_phone}
                      onChange={(e) => setForm((f) => ({ ...f, contact_phone: e.target.value }))}
                    />
                    <FloatingInput
                      label={t("support.form.email")}
                      type="email"
                      value={form.contact_email}
                      onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))}
                    />
                  </div>
                  {success ? (
                    <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                      {t("support.form.success")}
                    </p>
                  ) : null}
                  <Button type="submit" disabled={submitting} className="gap-2">
                    <Ticket className="h-4 w-4" aria-hidden />
                    {submitting ? t("common.loading") : t("support.form.submit")}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">{t("support.tickets.title")}</h2>
                <p className="mt-0.5 text-sm text-ash">{t("support.tickets.subtitle")}</p>
              </div>
              {tickets.length > 0 ? (
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-graphite">
                  {tickets.length}
                </span>
              ) : null}
            </div>

            {loading ? (
              <p className="text-sm text-ash">{t("common.loading")}</p>
            ) : tickets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-10 text-center">
                <Ticket className="mx-auto h-8 w-8 text-ash/70" aria-hidden />
                <p className="mt-3 text-sm text-graphite">{t("support.tickets.empty")}</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {tickets.slice(0, 8).map((ticket) => (
                  <SupportTicketCard key={ticket.id} ticket={ticket} />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {tab === "ayan" ? (
        <AyanChatPanel
          audience={audience}
          menuId={menuId}
          menuName={menuName}
          embedded
          className="min-h-[520px] overflow-hidden rounded-3xl border border-zinc-200/80 shadow-sm"
        />
      ) : null}

      {tab === "faq" ? (
        <Card className="border-zinc-200/80">
          <CardHeader>
            <h2 className="text-lg font-semibold text-ink">{t("support.faq.title")}</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-sm text-ash">{t("common.loading")}</p>
            ) : faq.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-10 text-center">
                <HelpCircle className="mx-auto h-8 w-8 text-ash/70" aria-hidden />
                <p className="mt-3 text-sm text-graphite">{t("support.faq.empty")}</p>
              </div>
            ) : (
              faq.map((article) => (
                <details
                  key={article.id}
                  className="group rounded-2xl border border-zinc-200/80 bg-white p-4 open:border-brand/20 open:bg-brand/[0.02]"
                >
                  <summary className="cursor-pointer list-none text-sm font-semibold text-ink marker:content-none">
                    <span className="flex items-center justify-between gap-3">
                      {article.title}
                      <span className="text-ash transition group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <p className="mt-3 border-t border-zinc-100 pt-3 text-sm leading-relaxed text-graphite">
                    {article.body}
                  </p>
                </details>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
