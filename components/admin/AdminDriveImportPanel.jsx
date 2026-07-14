"use client";

import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../features/admin/admin.api";
import { ApiError } from "../../lib/api/errors";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";

const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
const DRIVE_IMPORT_MAX_FILES = 100;
const VALID_TYPES = new Set(["item", "category", "icon"]);

function formatApiError(err, fallback) {
  if (!err) return fallback;
  if (err instanceof ApiError && err.message) return err.message;
  if (err?.name === "ApiError" && err.message) return err.message;
  if (typeof err?.message === "string" && err.message.trim()) return err.message.trim();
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

function parseDriveImportCsv(csvContent) {
  const text = String(csvContent || "").trim();
  if (!text) return {};

  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (lines.length < 2) return {};

  const headers = lines[0].split(",").map((col) => col.trim().toLowerCase());
  const filenameIndex = headers.indexOf("filename");
  if (filenameIndex < 0) return {};

  const map = {};
  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(",");
    const filename = String(cols[filenameIndex] || "").trim();
    if (!filename) continue;

    const entry = {};
    headers.forEach((column, index) => {
      if (column === "filename") return;
      const value = String(cols[index] || "").trim();
      if (value) entry[column] = value;
    });

    map[filename] = entry;
    map[filename.toLowerCase()] = entry;
  }

  return map;
}

function escapeDriveQueryValue(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/**
 * List image files in a Drive folder from the browser (avoids long server-side imports
 * that time out behind Cloudflare and surface as a generic "API missing" error).
 * @returns {Promise<Array<{id: string, name: string, mimeType: string}>>}
 */
async function listDriveImagesInFolder(accessToken, folderId) {
  const images = [];
  let pageToken = "";

  do {
    const params = new URLSearchParams({
      q: `'${escapeDriveQueryValue(folderId)}' in parents and trashed=false`,
      fields: "nextPageToken,files(id,name,mimeType)",
      pageSize: "100",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);

    const res = await fetch(`${DRIVE_FILES_URL}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    if (res.status === 401) {
      throw new Error("Google Drive access token expired. Reconnect and try again.");
    }
    if (res.status === 403) {
      throw new Error("No permission to read this Google Drive folder.");
    }
    if (!res.ok) {
      throw new Error(`Failed to list Google Drive folder files (${res.status}).`);
    }

    const payload = await res.json().catch(() => ({}));
    const files = Array.isArray(payload?.files) ? payload.files : [];
    for (const file of files) {
      const mime = String(file?.mimeType || "").toLowerCase();
      if (!mime.startsWith("image/")) continue;
      images.push({
        id: String(file.id || ""),
        name: String(file.name || "image"),
        mimeType: mime,
      });
    }
    pageToken = payload?.nextPageToken ? String(payload.nextPageToken) : "";
  } while (pageToken && images.length < DRIVE_IMPORT_MAX_FILES);

  return images.slice(0, DRIVE_IMPORT_MAX_FILES);
}

async function downloadDriveFileBlob(accessToken, fileId, fileName, mimeType) {
  const params = new URLSearchParams({
    alt: "media",
    supportsAllDrives: "true",
  });
  const res = await fetch(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 401) {
    throw new Error("Google Drive access token expired.");
  }
  if (!res.ok) {
    throw new Error(`Failed to download Google Drive file (${res.status}).`);
  }
  const blob = await res.blob();
  if (!blob || blob.size === 0) {
    throw new Error("Downloaded file is empty.");
  }
  return new File([blob], fileName || "image.jpg", {
    type: mimeType || blob.type || "image/jpeg",
  });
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
  const [progress, setProgress] = useState("");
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
    onError: () => setError(t("admin.mediaLibrary.drive.needConnect")),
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
    setProgress("");

    try {
      let csvMap = {};
      if (csvFile) {
        const csvText = await csvFile.text();
        csvMap = parseDriveImportCsv(csvText);
      }

      setProgress(t("admin.mediaLibrary.drive.listing"));
      const files = await listDriveImagesInFolder(accessToken, folderId);
      if (files.length === 0) {
        throw new Error(t("admin.mediaLibrary.drive.emptyFolder"));
      }

      const libraryRes = await adminApi.listMediaLibrary({});
      const existingKeys = new Set(
        (Array.isArray(libraryRes?.data) ? libraryRes.data : [])
          .map((entry) => {
            const label = String(entry?.label_en || "").trim().toLowerCase();
            const typeKey = String(entry?.type || "").trim();
            return label && typeKey ? `${typeKey}:${label}` : "";
          })
          .filter(Boolean),
      );

      const created = [];
      const skipped = [];
      const errors = [];

      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const fileName = file.name || "image";
        setProgress(
          t("admin.mediaLibrary.drive.progress", {
            current: i + 1,
            total: files.length,
          }),
        );

        const row = csvMap[fileName] || csvMap[fileName.toLowerCase()] || {};
        const type = String(row.type || defaultType);
        if (!VALID_TYPES.has(type)) {
          errors.push({ file: fileName, reason: "Invalid type in CSV metadata." });
          continue;
        }

        let labelEn = String(row.label_en || "").trim();
        if (!labelEn) {
          labelEn = fileName.replace(/\.[^.]+$/, "").trim();
        }
        if (!labelEn) {
          errors.push({ file: fileName, reason: "Missing label." });
          continue;
        }

        const dedupeKey = `${type}:${labelEn.toLowerCase()}`;
        if (existingKeys.has(dedupeKey)) {
          skipped.push({ file: fileName, reason: "duplicate" });
          continue;
        }

        try {
          const imageFile = await downloadDriveFileBlob(
            accessToken,
            file.id,
            fileName,
            file.mimeType,
          );
          const form = new FormData();
          form.set("type", type);
          form.set("file", imageFile);
          form.set("label_en", labelEn);
          if (row.label_ar) form.set("label_ar", String(row.label_ar));
          if (row.tags) form.set("tags", String(row.tags));
          if (row.group_key) form.set("group_key", String(row.group_key));

          const res = await adminApi.createMediaLibraryEntry(form);
          const id = Number(res?.data?.id || 0);
          created.push({ file: fileName, id });
          existingKeys.add(dedupeKey);
        } catch (err) {
          errors.push({
            file: fileName,
            reason: formatApiError(err, "Import failed."),
          });
        }
      }

      const data = {
        created,
        skipped,
        errors,
        summary: {
          created_count: created.length,
          skipped_count: skipped.length,
          error_count: errors.length,
        },
      };
      setReport(data);
      onImported?.(data);
    } catch (err) {
      setError(formatApiError(err, t("admin.api.missing")));
    } finally {
      setImporting(false);
      setProgress("");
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
      {progress ? <p className="text-sm text-graphite">{progress}</p> : null}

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
