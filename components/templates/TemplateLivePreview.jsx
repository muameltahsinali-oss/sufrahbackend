"use client";

import { Suspense, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import MenuRenderer from "../menu/MenuRenderer";
import { cn } from "../ui/cn";
import {
  buildTemplatePreviewData,
} from "../../lib/templates/buildTemplatePreviewData";
import { useI18n } from "../../lib/i18n/useI18n";

const VIEWPORT_W = 390;
const VIEWPORT_H = 844;

function useInViewport(rootMargin = "120px") {
  const [visible, setVisible] = useState(false);
  const observerRef = useRef(null);

  const ref = useCallback(
    (node) => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (!node || visible) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            observerRef.current = null;
          }
        },
        { rootMargin, threshold: 0.01 },
      );
      observer.observe(node);
      observerRef.current = observer;
    },
    [visible, rootMargin],
  );

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return { ref, visible };
}

function useScaleToFit(containerRef, baseW, baseH) {
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const update = () => {
      const w = node.clientWidth || baseW;
      const h = node.clientHeight || baseH;
      const scaleW = w / baseW;
      const scaleH = h / baseH;
      setScale(Math.min(scaleW, scaleH));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, [containerRef, baseW, baseH]);

  return scale;
}

function PreviewPlaceholder({ className }) {
  return (
    <div
      className={cn(
        "h-full w-full animate-pulse bg-gradient-to-b from-zinc-200 via-zinc-100 to-white",
        className,
      )}
    />
  );
}

function PreviewRenderer({
  templateId,
  menuName,
  primaryColor,
  logo,
  locale,
  interactive = false,
}) {
  const previewData = useMemo(
    () =>
      buildTemplatePreviewData(templateId, {
        menuName,
        primaryColor,
        logo,
        locale,
      }),
    [templateId, menuName, primaryColor, logo, locale],
  );

  return (
    <div className={cn(!interactive && "pointer-events-none select-none")}>
      <Suspense fallback={<PreviewPlaceholder className="min-h-[480px]" />}>
        <MenuRenderer
          data={previewData}
          previewTemplate={templateId}
          previewSettings={previewData.menu.settings}
          draftSettingsOnly
          hideChrome
          previewMode
          builder={{ enabled: true, preview: true }}
        />
      </Suspense>
    </div>
  );
}

function CardPreview({ templateId, menuName, primaryColor, logo, locale, className }) {
  const containerRef = useRef(null);
  const { ref: inViewRef, visible } = useInViewport();
  const scale = useScaleToFit(containerRef, VIEWPORT_W, VIEWPORT_H);

  const setContainerRef = useCallback(
    (node) => {
      containerRef.current = node;
      inViewRef(node);
    },
    [inViewRef],
  );

  return (
    <div
      ref={setContainerRef}
      className={cn("relative h-full w-full overflow-hidden bg-zinc-50", className)}
    >
      {visible ? (
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: VIEWPORT_W,
            height: VIEWPORT_H,
            transform: `scale(${scale})`,
          }}
        >
          <PreviewRenderer
            templateId={templateId}
            menuName={menuName}
            primaryColor={primaryColor}
            logo={logo}
            locale={locale}
          />
        </div>
      ) : (
        <PreviewPlaceholder />
      )}
    </div>
  );
}

function PhoneFramePreview({
  templateId,
  menuName,
  primaryColor,
  logo,
  locale,
  className,
  heightClass = "h-[min(72vh,680px)]",
  eager = false,
}) {
  const { ref, visible: inViewVisible } = useInViewport("0px");
  const visible = eager || inViewVisible;

  return (
    <div ref={ref} className={cn("mx-auto w-full max-w-[360px]", className)}>
      <div className="rounded-[2.4rem] border-[10px] border-zinc-800 bg-zinc-800 p-1 shadow-2xl">
        <div
          className={cn(
            "overflow-y-auto overflow-x-hidden overscroll-contain rounded-[1.7rem] bg-white [scrollbar-gutter:stable]",
            heightClass,
          )}
        >
          {visible ? (
            <PreviewRenderer
              templateId={templateId}
              menuName={menuName}
              primaryColor={primaryColor}
              logo={logo}
              locale={locale}
              interactive
            />
          ) : (
            <PreviewPlaceholder className="min-h-[480px]" />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Live template preview using the real MenuRenderer + mock data.
 *
 * @param {object} props
 * @param {string} props.templateId
 * @param {'card'|'modal'|'full'} [props.variant]
 * @param {string} [props.menuName]
 * @param {string} [props.primaryColor]
 * @param {string} [props.logo]
 * @param {string} [props.className]
 */
function TemplateLivePreviewInner({
  templateId,
  variant = "card",
  menuName,
  primaryColor,
  logo,
  className,
}) {
  const { locale } = useI18n();
  const resolvedId = String(templateId || "fast-food-modern").trim();

  if (variant === "modal") {
    return (
      <PhoneFramePreview
        templateId={resolvedId}
        menuName={menuName}
        primaryColor={primaryColor}
        logo={logo}
        locale={locale}
        className={className}
        heightClass="h-[min(72vh,680px)]"
        eager
      />
    );
  }

  if (variant === "full") {
    return (
      <PhoneFramePreview
        templateId={resolvedId}
        menuName={menuName}
        primaryColor={primaryColor}
        logo={logo}
        locale={locale}
        className={className}
        heightClass="h-[min(82vh,780px)]"
        eager
      />
    );
  }

  return (
    <CardPreview
      templateId={resolvedId}
      menuName={menuName}
      primaryColor={primaryColor}
      logo={logo}
      locale={locale}
      className={className}
    />
  );
}

const TemplateLivePreview = memo(TemplateLivePreviewInner);
export default TemplateLivePreview;
