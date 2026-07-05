"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";

function MenusContent() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const showCreate = searchParams.get("new") === "1";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState([]);
  const [transferred, setTransferred] = useState([]);
  const [creating, setCreating] = useState(showCreate);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await resellerApi.listMenus();
      setDrafts(Array.isArray(res?.data?.drafts) ? res.data.drafts : []);
      setTransferred(Array.isArray(res?.data?.transferred) ? res.data.transferred : []);
    } catch (e) {
      setError(e?.message || t("reseller.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    if (saving || !name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await resellerApi.createMenu({ name: name.trim() });
      const id = res?.data?.id;
      setName("");
      setCreating(false);
      await load();
      if (id) router.push(`/reseller/menus/${id}/workspace`);
    } catch (e) {
      setError(e?.message || t("reseller.menus.error.create"));
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id) {
    if (!window.confirm(t("reseller.menus.confirmDelete"))) return;
    try {
      await resellerApi.deleteMenu(id);
      await load();
    } catch (e) {
      setError(e?.message || t("reseller.error.load"));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("reseller.menus.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("reseller.menus.subtitle")}</p>
        </div>
        <Button type="button" onClick={() => setCreating(true)}>{t("reseller.menus.create")}</Button>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}

      {creating ? (
        <Card>
          <CardHeader><h2 className="font-semibold text-ink">{t("reseller.menus.create")}</h2></CardHeader>
          <CardContent>
            <form onSubmit={onCreate} className="flex flex-wrap items-end gap-3">
              <div className="min-w-[240px] flex-1">
                <FloatingInput id="menu-name" label={t("reseller.menus.field.name")} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <Button type="submit" loading={saving} disabled={!name.trim()}>{t("common.save")}</Button>
              <Button type="button" variant="secondary" onClick={() => setCreating(false)}>{t("common.cancel")}</Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-graphite">{t("reseller.menus.drafts")}</h2>
        {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}
        {!loading && drafts.length === 0 ? <p className="text-sm text-graphite">{t("reseller.menus.emptyDrafts")}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          {drafts.map((menu) => (
            <div key={menu.id} className="rounded-xl border border-black/10 p-4">
              <h3 className="font-semibold text-ink">{menu.name}</h3>
              <p className="mt-1 text-xs text-graphite">{t("reseller.menus.status.draft")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/reseller/menus/${menu.id}/workspace`} className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white">{t("reseller.menus.edit")}</Link>
                <Link href={`/reseller/menus/${menu.id}/transfer`} className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-semibold">{t("reseller.menus.transfer")}</Link>
                <button type="button" onClick={() => onDelete(menu.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700">{t("common.delete")}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-graphite">{t("reseller.menus.transferred")}</h2>
        {!loading && transferred.length === 0 ? <p className="text-sm text-graphite">{t("reseller.menus.emptyTransferred")}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          {transferred.map((menu) => (
            <div key={menu.id} className="rounded-xl border border-black/10 p-4">
              <h3 className="font-semibold text-ink">{menu.name}</h3>
              <p className="mt-1 text-xs text-graphite">{menu.transferred_at ? new Date(menu.transferred_at).toLocaleDateString() : ""}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/reseller/menus/${menu.id}/transfer`} className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-semibold">{t("reseller.menus.viewTransfer")}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ResellerMenusPage() {
  return (
    <Suspense fallback={<p className="text-sm text-graphite">…</p>}>
      <MenusContent />
    </Suspense>
  );
}
