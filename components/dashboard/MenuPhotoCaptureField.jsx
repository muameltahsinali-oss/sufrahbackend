"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

const MAX_PHOTOS = 6;

function fileKey(file) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export default function MenuPhotoCaptureField({
  files = [],
  onChange,
  disabled = false,
  maxPhotos = MAX_PHOTOS,
}) {
  const { t } = useI18n();
  const galleryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);

  const atLimit = files.length >= maxPhotos;

  const addFiles = useCallback(
    (incoming) => {
      const list = Array.from(incoming || []).filter((f) => f?.type?.startsWith("image/"));
      if (!list.length) return;
      const existing = new Set(files.map(fileKey));
      const merged = [...files];
      for (const file of list) {
        if (merged.length >= maxPhotos) break;
        const key = fileKey(file);
        if (existing.has(key)) continue;
        existing.add(key);
        merged.push(file);
      }
      onChange?.(merged);
    },
    [files, maxPhotos, onChange],
  );

  const removeAt = useCallback(
    (index) => {
      onChange?.(files.filter((_, i) => i !== index));
    },
    [files, onChange],
  );

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop();
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  }, []);

  const closeCamera = useCallback(() => {
    stopCamera();
    setCameraError("");
    setCameraOpen(false);
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    if (disabled || atLimit) return;
    setCameraError("");
    setCameraOpen(true);
    setCameraReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    } catch {
      setCameraError(t("ai.input.photo.cameraPermissionDenied"));
    }
  }, [atLimit, disabled, t]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  function captureFromCamera() {
    const video = videoRef.current;
    if (!video || !cameraReady) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `menu-photo-${Date.now()}.jpg`, { type: "image/jpeg" });
        addFiles([file]);
        closeCamera();
      },
      "image/jpeg",
      0.92,
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || atLimit}
          onClick={() => galleryInputRef.current?.click()}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
            <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
            <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t("ai.input.photo.uploadGallery")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || atLimit}
          onClick={() => {
            if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
              void startCamera();
              return;
            }
            cameraInputRef.current?.click();
          }}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="14" r="3.5" stroke="currentColor" strokeWidth="2" />
          </svg>
          {t("ai.input.photo.takePhoto")}
        </Button>
      </div>

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        disabled={disabled || atLimit}
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = "";
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        disabled={disabled || atLimit}
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {atLimit ? (
        <p className="text-xs text-amber-700">{t("ai.input.photo.maxReached", { max: String(maxPhotos) })}</p>
      ) : null}

      {files.length ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {files.map((file, index) => {
            const preview = URL.createObjectURL(file);
            return (
              <div
                key={`${fileKey(file)}-${index}`}
                className="group relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100"
              >
                <img src={preview} alt="" className="h-full w-full object-cover" onLoad={() => URL.revokeObjectURL(preview)} />
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeAt(index)}
                  className={cn(
                    "absolute end-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white opacity-0 transition",
                    "group-hover:opacity-100 focus-visible:opacity-100",
                  )}
                  aria-label={t("ai.input.photo.remove")}
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/80 px-4 py-8 text-center">
          <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-white shadow-sm ring-1 ring-zinc-200">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-zinc-500" fill="none" aria-hidden="true">
              <path d="M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="14" r="3.5" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </div>
          <p className="text-sm font-medium text-zinc-700">{t("ai.input.photo.emptyTitle")}</p>
          <p className="mt-1 text-xs text-zinc-500">{t("ai.input.photo.emptyHint")}</p>
        </div>
      )}

      {files.length ? (
        <p className="text-xs text-zinc-500">
          {t("ai.input.photo.selectedCount", { count: String(files.length), max: String(maxPhotos) })}
        </p>
      ) : null}

      <Modal open={cameraOpen} onClose={closeCamera} title={t("ai.input.photo.cameraTitle")} className="max-w-md">
        <div className="space-y-3">
          {cameraError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{cameraError}</div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-black">
              <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="ghost" onClick={closeCamera}>
              {t("common.cancel")}
            </Button>
            <Button type="button" onClick={captureFromCamera} disabled={!cameraReady || Boolean(cameraError)}>
              {t("ai.input.photo.capture")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
