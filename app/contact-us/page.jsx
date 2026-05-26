"use client";

import { useState } from "react";
import Link from "next/link";
import { LandingNav } from "../../components/landing/LandingNav";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../../components/ui/cn";

export default function ContactUsPage() {
  const { dir, isAr } = useI18n();
  const year = new Date().getFullYear();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    restaurant: "",
    message: "",
  });

  const [status, setStatus] = useState("idle"); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.restaurant || !formData.message) {
      setStatus("error");
      setErrorMessage(isAr ? "يرجى ملء جميع الحقول المطلوبة." : "Please fill in all required fields.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      // Simulate API submit delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        restaurant: "",
        message: "",
      });
    } catch (err) {
      setStatus("error");
      setErrorMessage(isAr ? "حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى." : "An error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-dvh bg-paper text-ink antialiased flex flex-col" dir={dir}>
      <LandingNav />

      <main className="flex-grow">
        {/* Header background with subtle gradient */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-white to-transparent py-12 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-1.5 text-xs font-semibold text-brand shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand animate-ping" />
              {isAr ? "تواصل معنا" : "Contact Us"}
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {isAr ? "دعنا نساعدك في إطلاق منيو مطعمك" : "Let's launch your digital restaurant menu"}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-ash">
              {isAr
                ? "سواء كنت بحاجة إلى استشارة سريعة، أو لديك استفسار حول الأسعار والخطط، فريقنا متواجد للرد عليك خلال ساعات عمل."
                : "Whether you need a quick setup walkthrough, or have questions about pricing and custom plans, our team is here for you."}
            </p>
          </div>
        </section>

        {/* Main content grid */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            
            {/* Left Column: Info Cards & Benefits */}
            <div className="space-y-8 lg:col-span-5">
              <div className="space-y-4">
                <h2 className="text-2xl font-semibold tracking-tight text-ink">
                  {isAr ? "معلومات التواصل" : "Contact Information"}
                </h2>
                <p className="text-sm leading-6 text-ash">
                  {isAr 
                    ? "يمكنك مراسلتنا مباشرة عبر البريد الإلكتروني المخصص لكل قسم، أو زيارة موقعنا الرسمي لتفاصيل أكثر." 
                    : "You can write to us directly at the dedicated email address for each department, or browse our official website."}
                </p>
              </div>

              {/* Info Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {/* Domain Card */}
                <div className="rounded-xl border border-black/5 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{isAr ? "الموقع الإلكتروني" : "Website"}</h3>
                      <a href="https://tawlah.rest" target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-brand hover:underline">
                        tawlah.rest
                      </a>
                    </div>
                  </div>
                </div>

                {/* Sales Card */}
                <div className="rounded-xl border border-black/5 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{isAr ? "قسم المبيعات والاشتراكات" : "Sales & Subscriptions"}</h3>
                      <a href="mailto:sales@tawlah.rest" className="text-sm font-medium text-brand hover:underline">
                        sales@tawlah.rest
                      </a>
                    </div>
                  </div>
                </div>

                {/* Support Card */}
                <div className="rounded-xl border border-black/5 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{isAr ? "الدعم الفني والتشغيل" : "Technical Support"}</h3>
                      <a href="mailto:support@tawlah.rest" className="text-sm font-medium text-brand hover:underline">
                        support@tawlah.rest
                      </a>
                    </div>
                  </div>
                </div>

                {/* Partnerships Card */}
                <div className="rounded-xl border border-black/5 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{isAr ? "الشراكات والفروع الكبرى" : "Partnerships & Groups"}</h3>
                      <a href="mailto:partners@tawlah.rest" className="text-sm font-medium text-brand hover:underline">
                        partners@tawlah.rest
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Guarantees */}
              <div className="rounded-2xl border border-brand/10 bg-brand/5 p-6 space-y-4">
                <h4 className="text-sm font-bold text-brand uppercase tracking-wider">
                  {isAr ? "لماذا تتواصل معنا؟" : "What to expect?"}
                </h4>
                <ul className="space-y-3 text-sm text-graphite font-medium">
                  <li className="flex items-center gap-2">
                    <span className="text-brand text-base font-bold">✓</span>
                    <span>{isAr ? "الرد والتعامل مع الطلبات خلال أقل من 24 ساعة." : "Responses within 24 business hours."}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand text-base font-bold">✓</span>
                    <span>{isAr ? "استشارة مجانية لإعداد المنيو وجعله جذاباً بصرياً." : "Free consultation for optimizing menu visuals."}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand text-base font-bold">✓</span>
                    <span>{isAr ? "دعم مخصص لحسابات الملاك وإدارة الفروع المتعددة." : "Dedicated manager support for multi-venue setups."}</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-black/5 bg-white p-6 sm:p-8 shadow-xl shadow-zinc-100/40 relative overflow-hidden">
                
                {status === "success" ? (
                  /* Success View */
                  <div className="py-12 text-center space-y-6 animate-in fade-in duration-300">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-ink">
                        {isAr ? "تم إرسال رسالتك بنجاح!" : "Message Sent Successfully!"}
                      </h3>
                      <p className="mx-auto max-w-sm text-sm text-ash leading-6">
                        {isAr 
                          ? "شكراً لك! لقد استلمنا رسالتك وسيقوم أحد مستشارينا بالتواصل معك في أقرب وقت ممكن خلال 24 ساعة." 
                          : "Thank you! We've received your request and one of our advisors will contact you shortly within 24 hours."}
                      </p>
                    </div>
                    <div className="pt-4 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="rounded-xl border border-black/10 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-mist"
                      >
                        {isAr ? "إرسال رسالة أخرى" : "Send another message"}
                      </button>
                      <Link
                        href="/"
                        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink"
                      >
                        {isAr ? "العودة للرئيسية" : "Go to Homepage"}
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* Form View */
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <h3 className="text-2xl font-bold text-ink">
                        {isAr ? "أرسل لنا رسالة" : "Send us a message"}
                      </h3>
                      <p className="mt-1 text-sm text-ash">
                        {isAr ? "املأ النموذج التالي وسنقوم بالرد عليك مباشرة." : "Fill out the form below and we'll get right back to you."}
                      </p>
                    </div>

                    {status === "error" && (
                      <div className="rounded-xl bg-red-50 border border-red-200/50 p-4 text-sm text-red-600">
                        {errorMessage}
                      </div>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">
                      {/* Name field */}
                      <div className="space-y-1.5">
                        <label htmlFor="name" className="text-sm font-semibold text-graphite">
                          {isAr ? "الاسم الكامل *" : "Full Name *"}
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all duration-200"
                          placeholder={isAr ? "مثال: أحمد علي" : "e.g. John Doe"}
                        />
                      </div>

                      {/* Email field */}
                      <div className="space-y-1.5">
                        <label htmlFor="email" className="text-sm font-semibold text-graphite">
                          {isAr ? "البريد الإلكتروني *" : "Email Address *"}
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all duration-200"
                          placeholder={isAr ? "example@domain.com" : "example@domain.com"}
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      {/* Phone field */}
                      <div className="space-y-1.5">
                        <label htmlFor="phone" className="text-sm font-semibold text-graphite">
                          {isAr ? "رقم الهاتف *" : "Phone Number *"}
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all duration-200"
                          placeholder={isAr ? "مثال: 07701234567" : "e.g. +9647701234567"}
                        />
                      </div>

                      {/* Restaurant Name field */}
                      <div className="space-y-1.5">
                        <label htmlFor="restaurant" className="text-sm font-semibold text-graphite">
                          {isAr ? "اسم المطعم / المقهى *" : "Restaurant / Café Name *"}
                        </label>
                        <input
                          type="text"
                          id="restaurant"
                          name="restaurant"
                          value={formData.restaurant}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all duration-200"
                          placeholder={isAr ? "اسم منشأتك التجارية" : "e.g. Burger Palace"}
                        />
                      </div>
                    </div>

                    {/* Message field */}
                    <div className="space-y-1.5">
                      <label htmlFor="message" className="text-sm font-semibold text-graphite">
                        {isAr ? "كيف يمكننا مساعدتك؟ *" : "How can we help you? *"}
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={4}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all duration-200 resize-none"
                        placeholder={isAr ? "اكتب تفاصيل طلبك أو استفسارك هنا..." : "Write details about your request or questions here..."}
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full inline-flex items-center justify-center rounded-xl bg-brand py-3.5 text-sm font-bold text-white shadow-md hover:bg-ink transition duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {status === "loading" ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          {isAr ? "جاري الإرسال..." : "Sending..."}
                        </span>
                      ) : (
                        isAr ? "إرسال الرسالة" : "Send Message"
                      )}
                    </button>
                  </form>
                )}

              </div>
            </div>
            
          </div>
        </section>
      </main>

      <LandingFooter year={year} />
    </div>
  );
}
