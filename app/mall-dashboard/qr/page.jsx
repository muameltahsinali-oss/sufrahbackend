"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { menuApi } from "../../../features/menu/menu.api";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

function RestaurantQrCard({ restaurant, mallSlug }) {
  const canvasRef = useRef(null);
  const url = useMemo(() => {
    if (!restaurant?.slug || !mallSlug || typeof window === "undefined") return "";
    return `${window.location.origin}/${encodeURIComponent(restaurant.slug)}?mall=${encodeURIComponent(mallSlug)}&source=qr`;
  }, [restaurant?.slug, mallSlug]);

  useEffect(() => {
    if (!url || !canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, url, { width: 160, margin: 2, errorCorrectionLevel: "M" }).catch(() => {});
  }, [url]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `restaurant-qr-${restaurant.slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 flex flex-col items-center gap-2">
      <canvas ref={canvasRef} className="rounded-lg bg-white" />
      <p className="text-sm font-semibold text-gray-900">{restaurant.name}</p>
      <p className="text-[10px] text-gray-500 font-mono text-center break-all" dir="ltr">{url}</p>
      <Button type="button" size="sm" variant="outline" onClick={download} disabled={!url}>
        تنزيل
      </Button>
    </div>
  );
}

export default function MallQrPage() {
  const canvasRef = useRef(null);
  const [size, setSize] = useState(320);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mallData, setMallData] = useState(null);
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    Promise.all([menuApi.getMallSettings(), menuApi.getMallRestaurants()])
      .then(([settingsRes, restRes]) => {
        setMallData(settingsRes?.mall || null);
        const active = (restRes?.data || []).filter((r) => r.pivot?.status === "active");
        setRestaurants(active);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "فشل تحميل بيانات المول");
      });
  }, []);

  const url = useMemo(() => {
    if (!mallData?.slug) return "";
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/mall/${encodeURIComponent(mallData.slug)}?source=qr`;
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
          رموز QR تتضمن <code className="text-xs">source=qr</code> لتتبع المسح في التحليلات.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">رمز QR للمول</div>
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
              تنزيل صورة المول (PNG)
            </Button>
          </div>
        </CardContent>
      </Card>

      {restaurants.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">رموز QR للمطاعم داخل المول</div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {restaurants.map((restaurant) => (
                <RestaurantQrCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  mallSlug={mallData?.slug}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
