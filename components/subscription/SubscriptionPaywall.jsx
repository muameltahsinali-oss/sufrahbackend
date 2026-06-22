"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";
import { Card, CardContent } from "../ui/Card";

/**
 * Full-screen paywall when subscription is expired (post-trial hard block).
 *
 * @param {{ reason?: string, billingHref?: string, variant?: 'restaurant'|'mall' }} props
 */
export default function SubscriptionPaywall({ reason = "expired", billingHref = "/dashboard/billing", variant = "restaurant" }) {
  const { isAr } = useI18n();
  const isExpired = reason === "expired";
  const isMall = variant === "mall";

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Card className="max-w-lg w-full border-zinc-200 shadow-card">
        <CardContent className="space-y-4 pt-8 pb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl">
            ⏸
          </div>
          <h1 className="text-xl font-semibold text-zinc-900">
            {isAr
              ? isExpired
                ? "انتهت فترة التجربة"
                : "الاشتراك مطلوب"
              : isExpired
                ? "Your trial has ended"
                : "Subscription required"}
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            {isAr
              ? isMall
                ? "اشترك في خطة المول لتفعيل لوحة التحكم وصفحة المول العامة. بدون اشتراك، المول غير متاح للزوار."
                : "اشترك في Starter أو Growth لتفعيل لوحة التحكم والقائمة العامة. بدون اشتراك، القائمة غير متاحة للزبائن."
              : isMall
                ? "Subscribe to a mall plan to unlock your dashboard and public mall page. Without an active plan, your mall is offline for visitors."
                : "Subscribe to Starter or Growth to unlock your dashboard and public menu. Without an active plan, your menu is offline for customers."}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center pt-2">
            <Link href={billingHref}>
              <Button type="button" className="w-full sm:w-auto">
                {isAr ? "اختر خطة وادفع" : "Choose a plan"}
              </Button>
            </Link>
            <Link href="/pricing">
              <Button type="button" variant="secondary" className="w-full sm:w-auto">
                {isAr ? "عرض الأسعار" : "View pricing"}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
