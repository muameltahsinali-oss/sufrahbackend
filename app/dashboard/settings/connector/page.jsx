"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { Button } from "../../../../components/ui/Button";
import { connectorApi, TIC_MSI_DOWNLOAD_URL } from "../../../../features/connector/connector.api";
import { useMenuContext } from "../../../../store/menuContext";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { getAuthUser } from "../../../../lib/authSession";

export default function ConnectorSettingsPage() {
  const { t } = useI18n();
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrated = useMenuContext((s) => s.hydrated);
  const authUser = getAuthUser();
  const isOwner = authUser?.role === "owner";

  const [loading, setLoading] = useState(false);
  const [installations, setInstallations] = useState([]);
  const [pairing, setPairing] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);

  const menuId = activeMenu?.id;

  const loadInstallations = useCallback(async () => {
    if (!menuId) return;
    setError("");
    try {
      const res = await connectorApi.listInstallations(menuId);
      setInstallations(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("connector.err.load"));
    }
  }, [menuId, t]);

  useEffect(() => {
    loadInstallations();
    const timer = setInterval(loadInstallations, 30000);
    return () => clearInterval(timer);
  }, [loadInstallations]);

  useEffect(() => {
    if (!pairing?.qr_payload) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(JSON.stringify(pairing.qr_payload), { width: 220, margin: 2 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [pairing]);

  useEffect(() => {
    if (!pairing?.expires_at) {
      setCountdown(0);
      return;
    }
    const tick = () => {
      const sec = Math.max(0, Math.floor((new Date(pairing.expires_at).getTime() - Date.now()) / 1000));
      setCountdown(sec);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [pairing]);

  const createPairingCode = async () => {
    if (!menuId) return;
    setLoading(true);
    setError("");
    try {
      const res = await connectorApi.createPairingCode(menuId);
      setPairing(res?.data ?? null);
    } catch (e) {
      setError(e?.message || t("connector.err.pairing"));
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!pairing?.code) return;
    try {
      await navigator.clipboard.writeText(pairing.code);
    } catch {
      /* ignore */
    }
  };

  const onlineCount = useMemo(
    () => installations.filter((i) => i.is_online).length,
    [installations]
  );

  if (!isOwner) {
    return (
      <div className="p-6">
        <p className="text-zinc-600">{t("connector.ownerOnly")}</p>
      </div>
    );
  }

  if (!hydrated) return null;

  if (!menuId) {
    return (
      <div className="p-6">
        <p className="text-zinc-600">{t("connector.selectMenu")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">{t("connector.title")}</h1>
        <p className="mt-1 text-sm text-zinc-600">{t("connector.subtitle")}</p>
      </div>

      {error ? <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t("connector.downloadTitle")}</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-zinc-600">{t("connector.downloadDesc")}</p>
          <a
            href={TIC_MSI_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-4 text-sm font-medium text-white shadow-sm hover:brightness-[0.92]"
          >
            {t("connector.downloadBtn")}
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t("connector.pairTitle")}</h2>
          <Button onClick={createPairingCode} disabled={loading}>
            {loading ? t("connector.generating") : t("connector.createCode")}
          </Button>
        </CardHeader>
        <CardContent>
          {pairing ? (
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR" className="h-[220px] w-[220px] rounded-lg border border-zinc-200" />
              ) : null}
              <div className="space-y-3 text-center sm:text-start">
                <p className="text-sm text-zinc-600">{t("connector.codeHint")}</p>
                <p className="font-mono text-3xl font-bold tracking-widest text-zinc-900">{pairing.code}</p>
                <p className="text-xs text-zinc-500">
                  {t("connector.expiresIn", { sec: countdown })}
                </p>
                <Button variant="secondary" onClick={copyCode}>
                  {t("connector.copyCode")}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-500">{t("connector.pairEmpty")}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t("connector.statusTitle")}</h2>
          <p className="text-sm text-zinc-500">
            {t("connector.statusSummary", { online: onlineCount, total: installations.length })}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {installations.length === 0 ? (
            <p className="text-sm text-zinc-500">{t("connector.noInstallations")}</p>
          ) : (
            installations.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-zinc-900">{item.name || item.machine_fingerprint || "TIC"}</p>
                  <p className="text-xs text-zinc-500">
                    {item.connector_version ? `v${item.connector_version}` : "—"}
                    {item.last_heartbeat_at ? ` · ${new Date(item.last_heartbeat_at).toLocaleString()}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    item.is_online ? "bg-emerald-100 text-emerald-800" : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {item.is_online ? t("connector.online") : t("connector.offline")}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
