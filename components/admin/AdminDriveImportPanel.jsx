"use client";

import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../features/admin/admin.api";
import { ApiError } from "../../lib/api/errors";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";

const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const FOLDER_MIME = "application/vnd.google-apps.folder";

function formatApiError(err, fallback) {
  if (err instanceof ApiError && err.message) return err.message;
  return fallback;
}

function isDriveFolder(doc) {
  if (!doc) return false;
  if (doc.mimeType === FOLDER_MIME) return true;
  // Folder picks often omit mimeType; image/file picks include an image mime or type.
  if (doc.mimeType && String(doc.mimeType).startsWith("image/")) return false;
  if (doc.type === "photo" || doc.type === "file" || doc.type === "document") return false;
  return !doc.mimeType;
}

function AdminDriveImportPanelInner({ defaultType = "item", onImported }) {
  const { t } = useI18n();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "";
  const appId = process.env.NEXT_PUBLIC_GOOGLE_APP_ID || "";

  const [accessToken, setAccessToken] = useState("");
  const [folderId, setFolderId] = useState("");
  const [folderName, setFolderName] = useState("");
  const [csvFile, setCsvFile] = useState(null);
  const [pickerReady, setPickerReady] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);

  useEffect(() => {
    if (!apiKey || typeof window === "undefined") return undefined;

    function loadPicker() {
      if (!window.gapi?.load) return;
      window.gapi.load("picker", () => setPickerReady(true));
    }

    if (window.gapi?.load) {
      loadPicker();
      return undefined;
    }

    const existing = document.querySelector("script[data-gapi-picker]");
    if (existing) {
      existing.addEventListener("load", loadPicker);
      return () => existing.removeEventListener("load", loadPicker);
    }

    const script = document.createElement("script");
    script.src = "https://apis.google.com/js/api.js";
    script.async = true;
    script.defer = true;
    script.dataset.gapiPicker = "1";
    script.onload = loadPicker;
    document.body.appendChild(script);

    return undefined;
  }, [apiKey]);

  const connectDrive = useGoogleLogin({
    scope: DRIVE_SCOPE,
    onSuccess: (response) => {
      setAccessToken(response.access_token || "");
      setError("");
    },
    onError: () => setError(t("admin.api.missing")),
  });

  const openPicker = useCallback(() => {
    if (!accessToken || !pickerReady || !window.google?.picker) return;

    const view = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS_IMAGES)
      .setIncludeFolders(true)
      .setSelectFolderEnabled(true);

    const builder = new window.google.picker.PickerBuilder()
      .addView(view)
      .setOAuthToken(accessToken)
      .setDeveloperKey(apiKey)
      .setTitle(t("admin.mediaLibrary.drive.pickFolder"))
      .setCallback((data) => {
        if (data?.action !== window.google.picker.Action.PICKED) return;
        const doc = data.docs?.[0];
        if (!doc?.id) return;
        if (!isDriveFolder(doc)) {
          setError(t("admin.mediaLibrary.drive.pickFolderNotFile"));
          return;
        }
        setFolderId(String(doc.id));
        setFolderName(String(doc.name || doc.id));
        setError("");
      });

    if (appId) builder.setAppId(appId);
    builder.build().setVisible(true);
  }, [accessToken, apiKey, appId, pickerReady, t]);

  async function runImport() {
    if (!accessToken) {
      setError(t("admin.mediaLibrary.drive.needConnect"));
      return;
    }
    if (!folderId) {
      setError(t("admin.mediaLibrary.drive.needFolder"));
      return;
    }

    setImporting(true);
    setError("");
    setReport(null);

    try {
      const form = new FormData();
      form.set("access_token", accessToken);
      form.set("folder_id", folderId);
      form.set("default_type", defaultType);
      if (csvFile) form.set("csv", csvFile);

      const res = await adminApi.importMediaLibraryFromDrive(form);
      const data = res?.data || {};
      setReport(data);
      onImported?.(data);
    } catch (err) {
      setError(formatApiError(err, t("admin.api.missing")));
    } finally {
      setImporting(false);
    }
  }

  if (!apiKey) {
    return (
      <p className="text-sm text-ash">{t("admin.mediaLibrary.drive.missingConfig")}</p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => connectDrive()}>
          {accessToken ? t("admin.mediaLibrary.drive.connected") : t("admin.mediaLibrary.drive.connect")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={!accessToken || !pickerReady}
          onClick={openPicker}
        >
          {t("admin.mediaLibrary.drive.pickFolder")}
        </Button>
        {!pickerReady ? (
          <span className="self-center text-xs text-ash">{t("admin.mediaLibrary.drive.pickerLoading")}</span>
        ) : null}
      </div>

      <p className="text-xs text-ash">{t("admin.mediaLibrary.drive.pickFolderHint")}</p>

      {folderId ? (
        <p className="text-sm text-graphite">{t("admin.mediaLibrary.drive.folderSelected", { name: folderName || folderId })}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
        />
        <a
          href="/templates/media-library-drive-import.csv"
          download
          className="text-sm font-medium text-brand hover:underline"
        >
          {t("admin.mediaLibrary.drive.csvTemplate")}
        </a>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {report?.summary ? (
        <div className="rounded-xl border border-black/8 bg-mist/20 px-4 py-3 text-sm text-graphite">
          <p>{t("admin.mediaLibrary.drive.reportCreated", { count: report.summary.created_count ?? 0 })}</p>
          <p>{t("admin.mediaLibrary.drive.reportSkipped", { count: report.summary.skipped_count ?? 0 })}</p>
          <p>{t("admin.mediaLibrary.drive.reportErrors", { count: report.summary.error_count ?? 0 })}</p>
          {Array.isArray(report.errors) && report.errors.length > 0 ? (
            <ul className="mt-2 max-h-32 list-disc overflow-y-auto ps-5 text-xs text-red-700">
              {report.errors.map((row) => (
                <li key={`${row.file}-${row.reason}`}>
                  {row.file}: {row.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <Button type="button" loading={importing} disabled={importing || !accessToken || !folderId} onClick={runImport}>
        {importing ? t("admin.mediaLibrary.drive.importing") : t("admin.mediaLibrary.drive.import")}
      </Button>
    </div>
  );
}

/**
 * @param {object} props
 * @param {"item"|"category"|"icon"} [props.defaultType]
 * @param {(report: object) => void} [props.onImported]
 */
export default function AdminDriveImportPanel({ defaultType = "item", onImported }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const { t } = useI18n();

  if (!clientId) {
    return <p className="text-sm text-ash">{t("admin.mediaLibrary.drive.missingConfig")}</p>;
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AdminDriveImportPanelInner defaultType={defaultType} onImported={onImported} />
    </GoogleOAuthProvider>
  );
}
