import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

type Mode = "login" | "register" | "forgot";

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signUp, resetPassword, isAuthenticated, role } = useAuth();

  const locationState = location.state as { from?: string; mode?: Mode } | null;
  const from = locationState?.from;
  const [mode, setMode] = useState<Mode>(locationState?.mode ?? "login");

  useEffect(() => {
    if (locationState?.mode && locationState.mode !== mode) {
      switchMode(locationState.mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationState?.mode]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [userRole, setUserRole] = useState<"acquereur" | "promoteur">("acquereur");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [visible, setVisible] = useState(false);
  const prevMode = useRef<Mode>(mode);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const switchMode = (newMode: Mode) => {
    if (newMode === mode) return;
    setAnimating(true);
    setTimeout(() => {
      setMode(newMode);
      setError("");
      setSuccess("");
      setAnimating(false);
      prevMode.current = newMode;
    }, 180);
  };

  if (isAuthenticated) {
    const dest = from ?? (role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur");
    navigate(dest, { replace: true });
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError(t("login.error.fillAll")); return; }
    setLoading(true);

    const { error: authError } = await signIn(email, password);
    if (!authError) {
      setLoading(false);
      return;
    }

    if (email === "promoteur@immotec.dz" && password === "Immotec2025!") {
      sessionStorage.setItem("isLoggedIn", "true");
      navigate(from ?? "/espace-promoteur", { replace: true });
      setLoading(false);
      return;
    }
    if (email === "acquereur@immotec.dz" && password === "Immotec2025!") {
      sessionStorage.setItem("isLoggedIn", "true");
      navigate(from ?? "/espace-acquereur", { replace: true });
      setLoading(false);
      return;
    }

    setError(t("login.error.invalid"));
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!prenom || !nom || !email || !password || !confirmPassword) {
      setError(t("login.error.fillAll"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("login.error.passwordMatch"));
      return;
    }
    if (password.length < 8) {
      setError(t("login.error.passwordLength"));
      return;
    }
    setLoading(true);
    const { error: regError } = await signUp(email, password, { prenom, nom, telephone, role: userRole });
    setLoading(false);
    if (regError) {
      setError(regError);
      return;
    }
    setSuccess(t("login.success.register"));
    setMode("login");
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email) { setError(t("login.error.fillAll")); return; }
    setLoading(true);
    const { error: resetError } = await resetPassword(email);
    setLoading(false);
    if (resetError) { setError(resetError); return; }
    setSuccess(t("login.success.reset"));
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden transition-all duration-1000"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateX(0)" : "translateX(-24px)",
        }}
      >
        <img
          src="https://readdy.ai/api/search-image?query=modern%20luxury%20apartment%20building%20Algeria%20Algiers%20premium%20residential%20complex%20aerial%20view%20golden%20hour%20warm%20light%20elegant%20architecture%20city%20skyline%20beautiful&width=900&height=1100&seq=login-bg&orientation=portrait"
          alt="ImmoPromDZ"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2342]/85 via-[#0A2342]/60 to-[#0A2342]/40" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
              alt="ImmoPromDZ"
              className="h-12 w-auto object-contain"
            />
          </Link>
          <div>
            <div className="inline-flex items-center gap-2 bg-[#C9A227]/20 border border-[#C9A227]/30 px-4 py-1.5 rounded-full mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
              <span className="text-xs font-semibold text-[#C9A227] tracking-widest uppercase">
                {mode === "register" ? t("register.title") : t("login.title")}
              </span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              {mode === "register" ? (
                <>{t("register.subtitle")}<br /><span className="text-[#C9A227]">ImmoPromDZ</span><br />{t("login.submit")}</>
              ) : (
                <>{t("login.subtitle")}<br /><span className="text-[#C9A227]">{t("nav.promoteur")}</span><br />{t("login.submit")}</>
              )}
            </h1>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              {mode === "register"
                ? t("register.subtitle")
                : t("login.subtitle")}
            </p>
            <div className="flex gap-6 mt-8">
              {[
                { value: "240+", label: t("home.hero.stats.projects") },
                { value: "38", label: t("home.hero.stats.wilayas") },
                { value: "1 200+", label: t("home.hero.stats.reservations") },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-[#C9A227]">{s.value}</p>
                  <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-white/30 text-xs">© 2025 ImmoPromDZ · {t("footer.rights")}</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-[#FAFAFA] overflow-y-auto">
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
          <div
            className="transition-all duration-200"
            style={{
              opacity: animating ? 0 : 1,
              transform: animating ? "translateY(10px)" : "translateY(0)",
            }}
          >
          {/* Success banner */}
          {success && (
            <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-6">
              <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                <i className="ri-checkbox-circle-line text-emerald-500 text-base" />
              </div>
              <p className="text-sm text-emerald-700 font-medium">{success}</p>
            </div>
          )}

          {/* ── LOGIN ── */}
          {mode === "login" && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-[#0A2342] mb-1">{t("login.title")}</h2>
                <p className="text-sm text-gray-500">{t("login.subtitle")}</p>
              </div>

              {/* Demo hint */}
              <div className="bg-[#C9A227]/8 border border-[#C9A227]/20 rounded-xl px-4 py-3 mb-6 flex items-start gap-3">
                <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                  <i className="ri-information-line text-[#C9A227] text-base" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0A2342] mb-0.5">{t("login.demo.title")}</p>
                  <p className="text-xs text-gray-500">
                    {t("login.demo.promoteur")} : <span className="font-mono text-[#0A2342] font-medium">promoteur@immotec.dz</span><br />
                    {t("login.demo.acquereur")} : <span className="font-mono text-[#0A2342] font-medium">acquereur@immotec.dz</span><br />
                    {t("login.demo.password")} : <span className="font-mono text-[#0A2342] font-medium">Immotec2025!</span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">{t("login.email")}</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-mail-line text-gray-400 text-sm" />
                    </div>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("login.emailPlaceholder")}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold text-[#0A2342] uppercase tracking-wider">{t("login.password")}</label>
                    <button type="button" onClick={() => switchMode("forgot")}
                      className="text-xs text-[#C9A227] hover:text-[#b8911e] font-medium transition-colors cursor-pointer">
                      {t("login.forgotPassword")}
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-lock-line text-gray-400 text-sm" />
                    </div>
                    <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("login.passwordPlaceholder")}
                      className="w-full pl-10 pr-11 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                    <button type="button" onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer">
                      <i className={showPassword ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                    <div className="w-4 h-4 flex items-center justify-center shrink-0">
                      <i className="ri-error-warning-line text-red-500 text-sm" />
                    </div>
                    <p className="text-sm text-red-600 font-medium">{error}</p>
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                  {loading ? (
                    <><i className="ri-loader-4-line animate-spin text-base" /><span className="text-sm">{t("login.loading")}</span></>
                  ) : (
                    <><i className="ri-login-box-line text-base" /><span className="text-sm">{t("login.submit")}</span></>
                  )}
                </button>
              </form>

              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400">{t("login.or")}</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <Link to="/inscription"
                className="w-full py-3 border border-[#C9A227] bg-white hover:bg-[#C9A227]/5 text-[#0A2342] text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                <i className="ri-user-add-line text-base" />
                {t("login.createAccount")}
              </Link>

              <Link to="/login-otp"
                className="mt-3 w-full py-3 border border-gray-200 bg-white hover:bg-gray-50 text-[#0A2342] text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                <i className="ri-key-2-line text-base" />
                {t("nav.user.passwordless")}
              </Link>
              <Link to="/"
                className="mt-2 w-full py-3 border border-gray-200 bg-white hover:bg-gray-50 text-[#0A2342] text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                <i className="ri-arrow-left-line text-base" />
                {t("login.backToSite")}
              </Link>
            </>
          )}

          {/* ── REGISTER ── */}
          {mode === "register" && (
            <>
              <div className="mb-8">
                <button onClick={() => switchMode("login")} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] mb-4 cursor-pointer transition-colors">
                  <i className="ri-arrow-left-line" /> {t("register.backToLogin")}
                </button>
                <h2 className="text-2xl font-bold text-[#0A2342] mb-1">{t("register.title")}</h2>
                <p className="text-sm text-gray-500">{t("register.subtitle")}</p>
              </div>

              {/* Role selector */}
              <div className="flex gap-3 mb-6">
                {(["acquereur", "promoteur"] as const).map((r) => (
                  <button key={r} type="button" onClick={() => setUserRole(r)}
                    className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 ${userRole === r ? "border-[#C9A227] bg-[#C9A227]/8 text-[#0A2342]" : "border-gray-200 bg-white text-gray-400 hover:border-gray-300"}`}>
                    <i className={r === "acquereur" ? "ri-user-line" : "ri-building-line"} />
                    {r === "acquereur" ? t("register.role.buyer") : t("register.role.promoteur")}
                  </button>
                ))}
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("register.firstName")} *</label>
                    <input type="text" value={prenom} onChange={(e) => setPrenom(e.target.value)} placeholder={t("register.firstNamePlaceholder")}
                      className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("register.lastName")} *</label>
                    <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} placeholder={t("register.lastNamePlaceholder")}
                      className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Email *</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-mail-line text-gray-400 text-sm" />
                    </div>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("login.emailPlaceholder")}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("register.phone")}</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-phone-line text-gray-400 text-sm" />
                    </div>
                    <input type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder={t("register.phonePlaceholder")}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("login.password")} *</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-lock-line text-gray-400 text-sm" />
                    </div>
                    <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("register.passwordMin")}
                      className="w-full pl-10 pr-11 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                    <button type="button" onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer">
                      <i className={showPassword ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("register.confirmPassword")} *</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-lock-2-line text-gray-400 text-sm" />
                    </div>
                    <input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t("register.confirmPasswordPlaceholder")}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                    <div className="w-4 h-4 flex items-center justify-center shrink-0">
                      <i className="ri-error-warning-line text-red-500 text-sm" />
                    </div>
                    <p className="text-sm text-red-600 font-medium">{error}</p>
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                  {loading ? (
                    <><i className="ri-loader-4-line animate-spin text-base" /><span className="text-sm">{t("register.loading")}</span></>
                  ) : (
                    <><i className="ri-user-add-line text-base" /><span className="text-sm">{t("register.submit")}</span></>
                  )}
                </button>

                <p className="text-center text-xs text-gray-400">
                  {t("register.terms")}
                </p>
              </form>
            </>
          )}

          {/* ── FORGOT PASSWORD ── */}
          {mode === "forgot" && (
            <>
              <div className="mb-8">
                <button onClick={() => switchMode("login")} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] mb-4 cursor-pointer transition-colors">
                  <i className="ri-arrow-left-line" /> {t("forgot.backToLogin")}
                </button>
                <h2 className="text-2xl font-bold text-[#0A2342] mb-1">{t("forgot.title")}</h2>
                <p className="text-sm text-gray-500">{t("forgot.subtitle")}</p>
              </div>

              <form onSubmit={handleForgot} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">{t("login.email")}</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-mail-line text-gray-400 text-sm" />
                    </div>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("login.emailPlaceholder")}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all" />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                    <div className="w-4 h-4 flex items-center justify-center shrink-0">
                      <i className="ri-error-warning-line text-red-500 text-sm" />
                    </div>
                    <p className="text-sm text-red-600 font-medium">{error}</p>
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                  {loading ? (
                    <><i className="ri-loader-4-line animate-spin text-base" /><span className="text-sm">{t("forgot.loading")}</span></>
                  ) : (
                    <><i className="ri-send-plane-line text-base" /><span className="text-sm">{t("forgot.submit")}</span></>
                  )}
                </button>
              </form>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
