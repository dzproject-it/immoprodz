import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authApi } from "@/api/auth";

export default function ConfirmationEmailPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const locationState = location.state as { email?: string; role?: string; prenom?: string } | null;

  const email = locationState?.email ?? "";
  const role = locationState?.role ?? "acquereur";
  const prenom = locationState?.prenom ?? "";

  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendError, setResendError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [countdown]);

  const handleResend = async () => {
    if (!email || countdown > 0) return;
    setResendLoading(true);
    setResendError("");
    setResendSuccess(false);

    try {
      await authApi.otpSend(email);
      setResendSuccess(true);
      setCountdown(60);
    } catch {
      setResendError(t("conf.resendError"));
    } finally {
      setResendLoading(false);
    }
  };

  const steps = [
    { icon: "ri-mail-send-line", label: t("conf.step.sent"), done: true },
    { icon: "ri-checkbox-circle-line", label: t("conf.step.confirm"), done: false },
    { icon: "ri-user-settings-line", label: t("conf.step.onboarding"), done: false },
  ];

  const instructions = [
    { icon: "ri-inbox-line", text: t("conf.instr.open") },
    { icon: "ri-search-line", text: t("conf.instr.search") },
    { icon: "ri-cursor-line", text: t("conf.instr.click") },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ fontFamily: "'Poppins', sans-serif", background: "linear-gradient(135deg, #f8f6f0 0%, #fafafa 60%, #f0f4f8 100%)" }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#C9A227]/6" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#0A2342]/4" />
      </div>

      <div
        className="relative w-full max-w-md transition-all duration-700"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(28px)",
        }}
      >
        {/* Logo */}
        <div
          className="flex justify-center mb-8 transition-all duration-500"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(-16px)",
            transitionDelay: "100ms",
          }}
        >
          <Link to="/">
            <img
              src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
              alt="ImmoPromDZ"
              className="h-12 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Card */}
        <div
          className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.98)",
            transitionDelay: "150ms",
          }}
        >
          {/* Top accent */}
          <div className={`h-1.5 w-full ${role === "promoteur" ? "bg-[#C9A227]" : "bg-emerald-500"}`} />

          <div className="px-8 py-8">
            {/* Animated envelope */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${
                  role === "promoteur" ? "bg-[#C9A227]/12" : "bg-emerald-50"
                }`}>
                  <i className={`ri-mail-check-line text-4xl ${role === "promoteur" ? "text-[#C9A227]" : "text-emerald-500"}`} />
                </div>
                <div className={`absolute inset-0 rounded-2xl animate-ping opacity-20 ${
                  role === "promoteur" ? "bg-[#C9A227]" : "bg-emerald-400"
                }`} style={{ animationDuration: "2s" }} />
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold text-[#0A2342] mb-2">
                {prenom ? `${prenom}, ${t("conf.title")}` : t("conf.title")}
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t("conf.subtitle")}
              </p>
              {email && (
                <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
                  <i className="ri-mail-line text-gray-400 text-sm" />
                  <span className="text-sm font-semibold text-[#0A2342]">{email}</span>
                </div>
              )}
            </div>

            {/* Steps */}
            <div className="flex items-center justify-center gap-2 mb-6">
              {steps.map((s, i) => (
                <div key={s.label} className="flex items-center gap-2">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${
                      s.done
                        ? role === "promoteur" ? "bg-[#C9A227] text-[#0A2342]" : "bg-emerald-500 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}>
                      {s.done ? <i className="ri-check-line text-xs" /> : <i className={`${s.icon} text-xs`} />}
                    </div>
                    <span className={`text-[9px] font-medium whitespace-nowrap ${s.done ? "text-[#0A2342]" : "text-gray-400"}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-8 h-px mb-4 ${s.done ? (role === "promoteur" ? "bg-[#C9A227]" : "bg-emerald-400") : "bg-gray-200"}`} />
                  )}
                </div>
              ))}
            </div>

            {/* Instructions */}
            <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 mb-6 space-y-3">
              {instructions.map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    role === "promoteur" ? "bg-[#C9A227]/15" : "bg-emerald-50"
                  }`}>
                    <i className={`${item.icon} text-sm ${role === "promoteur" ? "text-[#C9A227]" : "text-emerald-500"}`} />
                  </div>
                  <span className="text-sm text-gray-600">{item.text}</span>
                </div>
              ))}
            </div>

            {/* Spam notice */}
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-6">
              <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                <i className="ri-spam-2-line text-amber-500 text-sm" />
              </div>
              <p className="text-xs text-amber-700 leading-relaxed">
                {t("conf.spam.text")} <strong>{t("conf.spam.spam")}</strong> {t("conf.spam.or")} <strong>{t("conf.spam.junk")}</strong>.
              </p>
            </div>

            {/* Resend section */}
            {resendSuccess && (
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4">
                <div className="w-4 h-4 flex items-center justify-center shrink-0">
                  <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />
                </div>
                <p className="text-sm text-emerald-700 font-medium">{t("conf.sent")}</p>
              </div>
            )}

            {resendError && (
              <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
                <div className="w-4 h-4 flex items-center justify-center shrink-0">
                  <i className="ri-error-warning-line text-red-500 text-sm" />
                </div>
                <p className="text-sm text-red-600">{resendError}</p>
              </div>
            )}

            <button
              onClick={handleResend}
              disabled={resendLoading || countdown > 0 || !email}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 ${
                countdown > 0 || !email
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : role === "promoteur"
                  ? "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"
                  : "bg-emerald-500 hover:bg-emerald-600 text-white"
              }`}
            >
              {resendLoading ? (
                <><i className="ri-loader-4-line animate-spin text-base" /> {t("conf.resending")}</>
              ) : countdown > 0 ? (
                <><i className="ri-time-line text-base" /> {t("conf.resendIn")} {countdown}s</>
              ) : (
                <><i className="ri-send-plane-line text-base" /> {t("conf.resend")}</>
              )}
            </button>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <Link
              to="/login"
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
            >
              <i className="ri-arrow-left-line" /> {t("conf.backLogin")}
            </Link>
            <Link
              to="/inscription"
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
            >
              {t("conf.wrongEmail")} <i className="ri-edit-line" />
            </Link>
          </div>
        </div>

        {/* Help */}
        <p
          className="text-center text-xs text-gray-400 mt-6 transition-all duration-500"
          style={{ opacity: visible ? 1 : 0, transitionDelay: "400ms" }}
        >
          {t("conf.needHelp")}{" "}
          <Link to="/contact" className="text-[#C9A227] hover:underline font-medium">
            {t("conf.contactUs")}
          </Link>
        </p>
      </div>
    </div>
  );
}
