"use client";

import { useCallback, useEffect, useState } from "react";
import { supportApi } from "../../features/support/support.api";
import { getAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";
import { buildSupportWhatsAppUrl, resolveSupportWhatsAppNumber } from "../../lib/support/contact";
import AyanChatPanel from "./AyanChatPanel";

const TABS = ["contact", "ayan", "faq"];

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

  return (
    <div className="mx-auto max-w-5xl space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t("support.title")}</h1>
        <p className="mt-1 text-sm text-ash">{t("support.subtitle")}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === id ? "bg-brand text-white" : "bg-mist text-graphite hover:bg-black/5",
            )}
          >
            {t(`support.tab.${id}`)}
          </button>
        ))}
      </div>

      {error && tab !== "ayan" ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : null}

      {tab === "contact" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{t("support.contact.channels")}</h2>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {settings?.support_phone ? (
                <div>
                  <p className="text-ash">{t("support.contact.phone")}</p>
                  <a href={`tel:${settings.support_phone}`} className="font-medium text-brand">
                    {settings.support_phone}
                  </a>
                </div>
              ) : null}
              {whatsappUrl ? (
                <div>
                  <p className="text-ash">{t("support.contact.whatsapp")}</p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-brand"
                  >
                    {settings?.support_whatsapp || settings?.support_phone}
                  </a>
                </div>
              ) : null}
              {settings?.support_email ? (
                <div>
                  <p className="text-ash">{t("support.contact.email")}</p>
                  <a href={`mailto:${settings.support_email}`} className="font-medium text-brand">
                    {settings.support_email}
                  </a>
                </div>
              ) : null}
              {hours ? (
                <div>
                  <p className="text-ash">{t("support.contact.hours")}</p>
                  <p className="font-medium text-ink">{hours}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{t("support.form.title")}</h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <FloatingInput
                  label={t("support.form.subject")}
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                />
                <div>
                  <label className="mb-1 block text-xs font-medium text-graphite">
                    {t("support.form.message")}
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    rows={5}
                    className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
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
                {success ? (
                  <p className="text-sm text-emerald-600">{t("support.form.success")}</p>
                ) : null}
                <Button type="submit" disabled={submitting}>
                  {submitting ? t("common.loading") : t("support.form.submit")}
                </Button>
              </form>
            </CardContent>
          </Card>

          {tickets.length > 0 ? (
            <Card className="lg:col-span-2">
              <CardHeader>
                <h2 className="text-base font-semibold">{t("support.tickets.title")}</h2>
              </CardHeader>
              <CardContent className="space-y-3">
                {tickets.slice(0, 5).map((ticket) => (
                  <div key={ticket.id} className="rounded-xl border border-black/8 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-ink">{ticket.subject}</p>
                      <span className="rounded-full bg-mist px-2 py-0.5 text-xs text-graphite">
                        {ticket.status}
                      </span>
                    </div>
                    <p className="mt-1 text-ash line-clamp-2">{ticket.message}</p>
                    {ticket.admin_reply ? (
                      <p className="mt-2 rounded-lg bg-brand/5 p-2 text-ink">
                        <span className="font-medium">{t("support.tickets.reply")}: </span>
                        {ticket.admin_reply}
                      </p>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {tab === "ayan" ? (
        <AyanChatPanel
          audience={audience}
          menuId={menuId}
          menuName={menuName}
          embedded
          className="min-h-[520px]"
        />
      ) : null}

      {tab === "faq" ? (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold">{t("support.faq.title")}</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-sm text-ash">{t("common.loading")}</p>
            ) : faq.length === 0 ? (
              <p className="text-sm text-ash">{t("support.faq.empty")}</p>
            ) : (
              faq.map((article) => (
                <details key={article.id} className="rounded-xl border border-black/8 p-3">
                  <summary className="cursor-pointer text-sm font-medium text-ink">
                    {article.title}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-ash">{article.body}</p>
                </details>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
