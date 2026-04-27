import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authApi } from "@/api/auth";

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const token = searchParams.get("token") ?? "";
  const sessionReady = token.length > 0;

  useEffect(() => {
    if (!token) {
      // No token in URL — show waiting state
    }
  }, [token]);

  const strengthScore = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const strengthLabel = ["", t("reset.passwordWeak"), t("reset.passwordMedium"), t("reset.passwordGood"), t("reset.passwordStrong")][strengthScore];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-[#C9A227]", "bg-emerald-500"][strengthScore];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError(t("reset.errorPasswordMatch")); return; }
    if (password.length < 8) { setError(t("reset.errorPasswordLength")); return; }
    setLoading(true);
    try {
      await authApi.resetPasswordConfirm(token, password);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Erreur lors de la mise à jour";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <div className="w-full max-w-md" style={{ animation: "fadeSlideUp 0.5s ease both" }}>
        {/* Logo */}
        <div className="text-center mb-8" style={{ animation: "fadeSlideDown 0.4s ease both" }}>
          <Link to="/">
            <img src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png" alt="ImmoPromDZ" className="h-12 w-auto object-contain mx-auto" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-8" style={{ animation: "fadeSlideUp 0.5s ease 0.1s both" }}>
          {success ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-emerald-50 mx-auto mb-4">
                <i className="ri-checkbox-circle-line text-emerald-500 text-4xl" />
              </div>
              <h2 className="text-xl font-bold text-[#0A2342] mb-2">{t("reset.updated")}</h2>
              <p className="text-sm text-gray-500 mb-4">{t("reset.redirecting")}</p>
              <div className="w-8 h-8 border-2 border-[#C9A227] border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : !sessionReady ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-amber-50 mx-auto mb-4">
                <i className="ri-mail-check-line text-amber-500 text-4xl" />
              </div>
              <h2 className="text-xl font-bold text-[#0A2342] mb-2">{t("reset.title")}</h2>
              <p className="text-sm text-gray-500 mb-2">
                {t("reset.subtitle")}
              </p>
              <p className="text-xs text-gray-400 mb-6">
                {t("reset.waiting")}
              </p>
              <Link to="/login" className="text-xs text-[#C9A227] hover:underline">
                {t("reset.backToLogin")}
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[#0A2342]/5 mb-4">
                  <i className="ri-lock-password-line text-[#0A2342] text-2xl" />
                </div>
                <h2 className="text-xl font-bold text-[#0A2342] mb-1">{t("reset.newPassword")}</h2>
                <p className="text-sm text-gray-500">{t("reset.subtitle")}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {t("reset.newPassword")}
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-lock-line text-gray-400 text-sm" />
                    </div>
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("reset.newPasswordPlaceholder")}
                      className="w-full pl-10 pr-11 py-3 bg-white border border-gray-200 rounded-xl text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
                    />
                    <button type="button" onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#0A2342] cursor-pointer">
                      <i className={showPw ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
                    </button>
                  </div>

                  {password && (
                    <div className="mt-2 space-y-1">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strengthScore ? strengthColor : "bg-gray-200"}`} />
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-400">{strengthLabel}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {t("reset.confirmPassword")}
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                      <i className="ri-lock-2-line text-gray-400 text-sm" />
                    </div>
                    <input
                      type={showPw ? "text" : "password"}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder={t("reset.confirmPassword")}
                      className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:ring-2 transition-all ${
                        confirm && confirm !== password
                          ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                          : confirm && confirm === password
                          ? "border-emerald-300 focus:border-emerald-400 focus:ring-emerald-100"
                          : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/15"
                      }`}
                    />
                    {confirm && (
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                        <i className={confirm === password ? "ri-checkbox-circle-line text-emerald-500 text-sm" : "ri-close-circle-line text-red-400 text-sm"} />
                      </div>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    <i className="ri-error-warning-line text-red-500 text-sm" />
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                  {loading
                    ? <><i className="ri-loader-4-line animate-spin text-base" /><span className="text-sm">{t("reset.updating")}</span></>
                    : <><i className="ri-lock-line text-base" /><span className="text-sm">{t("reset.update")}</span></>
                  }
                </button>
              </form>

              <Link to="/login" className="block text-center mt-4 text-xs text-gray-400 hover:text-[#0A2342] transition-colors">
                <i className="ri-arrow-left-line mr-1" /> {t("reset.backToLogin")}
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
