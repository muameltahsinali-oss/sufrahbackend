"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { ApiError } from "../../lib/api/errors";
import { completeAuthLogin } from "../../lib/auth/postLogin";
import { useI18n } from "../../lib/i18n/useI18n";
import { useUserPlanStore } from "../../store/userPlanStore";
import { useDashboardUxStore } from "../../store/dashboardUxStore";

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function GoogleAuthButton({ nextPath, onError, disabled = false }) {
  const router = useRouter();
  const { t } = useI18n();
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);
  const setAuthOnboardingCompletedFor = useDashboardUxStore((s) => s.setAuthOnboardingCompletedFor);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);
  const googleHostRef = useRef(null);
  const [buttonWidth, setButtonWidth] = useState(0);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;

    const syncWidth = () => {
      const width = Math.floor(node.getBoundingClientRect().width);
      setButtonWidth(Math.max(width, 280));
    };

    syncWidth();
    const observer = new ResizeObserver(syncWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  async function handleSuccess(credentialResponse) {
    const idToken = credentialResponse?.credential;
    if (!idToken || loading) return;

    setLoading(true);
    onError?.("");

    try {
      const json = await api.post("/auth/google", { id_token: idToken }, { skipAuth: true });
      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token) throw new Error(t("auth.google.fail"));

      const targetPath = await completeAuthLogin({
        token,
        user,
        nextPath,
        setFromApiUser,
        setAuthOnboardingCompletedFor,
      });

      router.push(targetPath);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        onError?.(t("auth.google.tooManyRequests"));
      } else {
        onError?.(err?.message || t("auth.google.fail"));
      }
    } finally {
      setLoading(false);
    }
  }

  const triggerGoogleSignIn = useCallback(() => {
    if (loading || disabled || buttonWidth <= 0) return;

    const host = googleHostRef.current;
    if (!host) return;

    const roleButton = host.querySelector('[role="button"]');
    if (roleButton instanceof HTMLElement) {
      roleButton.click();
      return;
    }

    const iframe = host.querySelector("iframe");
    if (iframe instanceof HTMLElement) {
      iframe.parentElement?.click();
    }
  }, [buttonWidth, disabled, loading]);

  if (!clientId) {
    return null;
  }

  return (
    <div ref={containerRef} className="w-full space-y-2">
      <button
        type="button"
        onClick={triggerGoogleSignIn}
        disabled={loading || disabled || buttonWidth <= 0}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:pointer-events-none disabled:opacity-60"
      >
        <GoogleGlyph />
        <span>{loading ? t("auth.google.signingIn") : t("auth.google.continue")}</span>
      </button>

      {/* GIS requires a numeric pixel width; keep the real button in DOM but off-screen. */}
      <div
        ref={googleHostRef}
        className="fixed left-[-9999px] top-0 h-12 overflow-hidden opacity-0"
        aria-hidden="true"
      >
        {buttonWidth > 0 ? (
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => onError?.(t("auth.google.fail"))}
            useOneTap={false}
            theme="outline"
            size="large"
            width={buttonWidth}
            text="continue_with"
            shape="rectangular"
          />
        ) : null}
      </div>
    </div>
  );
}
