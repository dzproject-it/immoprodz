import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

type OtpStep = "email" | "code" | "success";

export default function LoginOtpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signInWithOtp, verifyOtp, isAuthenticated, role } = useAuth();

  const [step, setStep] = useState<OtpStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur", { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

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
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [countdown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email) { setError(t("otp.errorEmail")); return; }
    setLoading(true);
    const { error: otpError } = await signInWithOtp(email);
    setLoading(false);
    if (otpError) {
      if (otpError.includes("not found") || otpError.includes("User not found")) {
        setError(t("otp.errorSend"));
      } else {
        setError(otpError);
      }
      return;
    }
    setStep("code");
    setCountdown(60);
    setTimeout(() => inputRefs.current[0]?.focus(), 100);
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setLoading(true);
    setError("");
    const { error: otpError } = await signInWithOtp(email);
    setLoading(false);
    if (otpError) { setError(otpError); return; }
    setCountdown(60);
    setCode(["", "", "", "", "", ""]);
    setTimeout(() => inputRefs.current[0]?.focus(), 100);
  };

  const handleCodeChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(-1);
    const newCode = [...code];
    newCode[index] = cleaned;
    setCode(newCode);
    setError("");
    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    if (cleaned && index === 5) {
      const fullCode = [...newCode].join("");
      if (fullCode.length === 6) {
        handleVerify(fullCode);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      const newCode = pasted.split("");
      setCode(newCode);
      inputRefs.current[5]?.focus();
      handleVerify(pasted);
    }
  };

  const handleVerify = async (fullCode?: string) => {
    const token = fullCode ?? code.join("");
    if (token.length < 6) { setError(t("otp.errorCode")); return; }
    setLoading(true);
    setError("");
    const { error: verifyError } = await verifyOtp(email, token);
    setLoading(false);
    if (verifyError) {
      setError(t("otp.errorCode"));
      setCode(["", "", "", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
      return;
    }
    setStep("success");
  };

  const codeComplete = code.every((d) => d !== "");

  const leftFeatures = [
    { icon: "ri-shield-check-line", title: t("otp.stepEmail"), desc: t("otp.subtitle") },
    { icon: "ri-timer-line", title: t("otp.stepCode"), desc: t("otp.codeHint") },
    { icon: "ri-lock-password-line", title: t("otp.stepSuccess"), desc: t("otp.successDesc") },
  ];

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* ── Left panel ── */}
      <div className="hidden lg:flex lg:w-[42%] relative overflow-hidden">
        <img
          src="https://readdy.ai/api/search-image?query=modern%20smartphone%20mobile%20phone%20screen%20glowing%20abstract%20digital%20security%20lock%20authentication%20code%20verification%20technology%20dark%20background%20elegant%20minimal&width=900&height=1100&seq=otp-login-bg&orientation=portrait"
          alt={t("otp.title")}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2342]/92 via-[#0A2342]/70 to-[#0A2342]/45" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/">
            <img
              src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
              alt="ImmoPromDZ"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <div>
            <div className="inline-flex items-center gap-2 bg-[#C9A227]/20 border border-[#C9A227]/30 px-4 py-1.5 rounded-full mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
              <span className="text-xs font-semibold text-[#C9A227] tracking-widest uppercase">{t("otp.title")}</span>
            </div>

            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              {t("otp.title")}<br /><span className="text-[#C9A227]">{t("otp.subtitle")}</span>
            </h2>

            <p className="text-white/60 text-sm leading-relaxed max-w-sm mb-8">
              {t("otp.subtitle")}
            </p>

            <div className="space-y-4">
              {leftFeatures.map((f) => (
                <div key={f.title} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#C9A227]/20 flex items-center justify-center shrink-0">
                    <i className={`${f.icon} text-[#C9A227] text-base`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{f.title}</p>
                    <p className="text-xs text-white/50">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/30 text-xs">© 2025 ImmoPromDZ · {t("otp.backToLogin")}</p>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-[#FAFAFA] overflow-y-auto">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Link to="/"><img src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png" alt="ImmoPromDZ" className="h-10 w-auto object-contain mx-auto" /></Link>
        </div>

        <div
          className="w-full max-w-md transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(28px)",
          }}
        >
          {/* Back link */}
          <Link to="/login" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] mb-6 transition-colors cursor-pointer">
            <i className="ri-arrow-left-line" /> {t("otp.backToLogin")}
          </Link>

          {/* ── STEP: Email ── */}
          {step === "email" && (
            <div
              className="transition-all duration-500"
              style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", transitionDelay: "100ms" }}
            >
              <div className="mb-8">
                <div className="w-14 h-14 rounded-2xl bg-[#C9A227]/12 flex items-center justify-center mb-4">
                  <i className="ri-mail-send-line text-2xl text-[#C9A227]" />
                </div>
                <h1 className="text-2xl font-bold text-[#0A2342] mb-1">{t("otp.title")}</h1>
                <p className="text-sm text-gray-500">{t("otp.subtitle")}</p>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">{t("otp.emailLabel")}</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-mail-line text-gray-400 text-sm" />
                    </div>
                    <input
                      type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("otp.emailPlaceholder")} autoFocus
                      className="w-full pl-10 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                      <i className="ri-error-warning-line text-red-500 text-sm" />
                    </div>
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button
                  type="submit" disabled={loading}
                  className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><i className="ri-loader-4-line animate-spin text-base" /><span className="text-sm">{t("otp.sending")}</span></>
                  ) : (
                    <><i className="ri-send-plane-line text-base" /><span className="text-sm">{t("otp.sendCode")}</span></>
                  )}
                </button>
              </form>

              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400">{t("otp.backToLogin")}</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <Link
                to="/login"
                className="w-full py-3 border border-gray-200 bg-white hover:bg-gray-50 text-[#0A2342] text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                <i className="ri-lock-password-line text-base" />
                {t("otp.backToLogin")}
              </Link>
            </div>
          )}

          {/* ── STEP: Code OTP ── */}
          {step === "code" && (
            <div
              className="transition-all duration-500"
              style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", transitionDelay: "50ms" }}
            >
              <div className="mb-8">
                <div className="w-14 h-14 rounded-2xl bg-[#C9A227]/12 flex items-center justify-center mb-4">
                  <i className="ri-key-2-line text-2xl text-[#C9A227]" />
                </div>
                <h1 className="text-2xl font-bold text-[#0A2342] mb-1">{t("otp.codeLabel")}</h1>
                <p className="text-sm text-gray-500 mb-2">{t("otp.codeHint")}</p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
                  <i className="ri-mail-line text-gray-400 text-sm" />
                  <span className="text-sm font-semibold text-[#0A2342]">{email}</span>
                  <button
                    onClick={() => { setStep("email"); setCode(["", "", "", "", "", ""]); setError(""); }}
                    className="text-[#C9A227] hover:text-[#b8911e] transition-colors cursor-pointer ml-1"
                  >
                    <i className="ri-edit-line text-xs" />
                  </button>
                </div>
              </div>

              {/* OTP input grid */}
              <div className="flex gap-3 justify-center mb-6" onPaste={handlePaste}>
                {code.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 transition-all focus:outline-none ${
                      digit
                        ? "border-[#C9A227] bg-[#C9A227]/6 text-[#0A2342]"
                        : "border-gray-200 bg-white text-[#0A2342] focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15"
                    } ${error ? "border-red-300 bg-red-50" : ""}`}
                  />
                ))}
              </div>

              {loading && (
                <div className="flex items-center justify-center gap-2 mb-4">
                  <i className="ri-loader-4-line animate-spin text-[#C9A227] text-lg" />
                  <span className="text-sm text-gray-500">{t("otp.verifying")}</span>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
                  <div className="w-4 h-4 flex items-center justify-center shrink-0">
                    <i className="ri-error-warning-line text-red-500 text-sm" />
                  </div>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                onClick={() => handleVerify()}
                disabled={!codeComplete || loading}
                className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-40 text-white font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 mb-4"
              >
                <i className="ri-login-box-line text-base" />
                <span className="text-sm">{t("otp.verify")}</span>
              </button>

              {/* Resend */}
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-2">{t("otp.resend")}</p>
                <button
                  onClick={handleResend}
                  disabled={countdown > 0 || loading}
                  className={`text-sm font-semibold transition-colors cursor-pointer ${
                    countdown > 0 ? "text-gray-400 cursor-not-allowed" : "text-[#C9A227] hover:text-[#b8911e]"
                  }`}
                >
                  {countdown > 0 ? (
                    <span className="flex items-center gap-1 justify-center">
                      <i className="ri-time-line" /> {t("otp.resendIn")} {countdown}s
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 justify-center">
                      <i className="ri-refresh-line" /> {t("otp.resend")}
                    </span>
                  )}
                </button>
              </div>

              {/* Spam notice */}
              <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mt-4">
                <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                  <i className="ri-spam-2-line text-amber-500 text-sm" />
                </div>
                <p className="text-xs text-amber-700">{t("otp.errorCode")}</p>
              </div>
            </div>
          )}

          {/* ── STEP: Success ── */}
          {step === "success" && (
            <div className="text-center py-8">
              <div className="relative inline-block mb-6">
                <div className="w-20 h-20 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto">
                  <i className="ri-checkbox-circle-line text-4xl text-emerald-500" />
                </div>
                <div className="absolute inset-0 rounded-2xl animate-ping bg-emerald-400 opacity-20" style={{ animationDuration: "1.5s" }} />
              </div>
              <h2 className="text-2xl font-bold text-[#0A2342] mb-2">{t("otp.successTitle")}</h2>
              <p className="text-sm text-gray-500 mb-6">{t("otp.successDesc")}</p>
              <div className="flex items-center justify-center gap-2 text-emerald-500">
                <i className="ri-loader-4-line animate-spin text-lg" />
                <span className="text-sm font-medium">{t("otp.goHome")}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
