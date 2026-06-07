"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { menuApi } from "../../../features/menu/menu.api";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

export default function MallQrPage() {
  const canvasRef = useRef(null);
  const [size, setSize] = useState(320);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mallData, setMallData] = useState(null);

  useEffect(() => {
    menuApi.getMallSettings()
      .then(res => {
        setMallData(res?.mall || null);
      })
      .catch(err => {
        console.error(err);
        setError(err.message || "فشل تحميل بيانات المول");
      });
  }, []);

  const url = useMemo(() => {
    if (!mallData?.slug) return "";
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/mall/${encodeURIComponent(mallData.slug)}`;
  }, [mallData?.slug]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setError("");
      if (!url || !canvasRef.current) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        await QRCode.toCanvas(canvasRef.current, url, {
          width: size,
          margin: 2,
          errorCorrectionLevel: "M",
        });
      } catch (e) {
        if (!cancelled) setError(e?.message || "حدث خطأ أثناء توليد رمز QR");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [url, size]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `mall-qr-${mallData?.slug || "code"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="max-w-3xl space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">رمز الاستجابة السريعة (QR Code) للمول</h1>
        <p className="mt-1 text-sm text-gray-500">
          قم بتنزيل وطباعة رمز QR هذا ليتمكن زوار المول من مسحه والوصول إلى كافة مطاعم المول المتاحة.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">توليد رمز QR</div>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">{error}</div>}
          
          <div className="flex flex-col items-center justify-center gap-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6">
            {!mallData ? (
              <div className="animate-pulse flex flex-col items-center gap-2">
                <div className="h-48 w-48 bg-gray-200 rounded-xl" />
                <div className="h-4 w-32 bg-gray-200 rounded mt-4" />
              </div>
            ) : (
              <>
                <canvas ref={canvasRef} className="rounded-xl shadow-sm" />
                <div className="text-center">
                  <p className="text-xs text-gray-500 font-mono" dir="ltr">{url}</p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Button onClick={download} disabled={!mallData || loading}>
              تنزيل الصورة (PNG)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
