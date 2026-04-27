import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { parrainageApi } from "@/api/parrainage";
import type { AppUser } from "@/contexts/AuthContext";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import ParrainageDashboard from "./components/ParrainageDashboard";
import { useGlobalScrollReveal } from "@/hooks/useScrollReveal";

interface ReferralData {
  code: string;
  shareUrl: string;
  message: string;
}

export default function ParrainagePage() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  useGlobalScrollReveal();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<"code" | "url" | null>(null);
  const [referralCount, setReferralCount] = useState(0);
  const [activeSection, setActiveSection] = useState<"accueil" | "dashboard">("accueil");

  useEffect(() => {
    if (!isAuthenticated || !user) { setLoading(false); return; }

    const fetchReferral = async () => {
      try {
        const { data } = await parrainageApi.myCode();
        const result = data as { code: string; shareUrl?: string; message?: string };
        if (result) {
          setReferralData({
            code: result.code,
            shareUrl: result.shareUrl ?? `${window.location.origin}/inscription?ref=${result.code}`,
            message: result.message ?? `Utilisez mon code ${result.code}`,
          });
        }
      } catch {
        // ignore
      }
      setReferralCount((user as AppUser).referralCount ?? 0);
      setLoading(false);
    };

    fetchReferral();
  }, [isAuthenticated, user]);

  const handleCopy = async (text: string, type: "code" | "url") => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleShare = (platform: string) => {
    if (!referralData) return;
    const text = t("parr.shareText", { code: referralData.code, defaultValue: `Rejoignez ImmoPromDZ ! Utilisez mon code ${referralData.code} pour obtenir 1 mois Premium offert.` });
    const url = referralData.shareUrl;

    const shareUrls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], "_blank", "noopener,noreferrer");
    }
  };

  const promoCodes = [
    { code: "IMMO2025", label: "Lancement 2025", benefit: "1 mois offert", icon: "ri-rocket-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
    { code: "BIENVENUE", label: "Bienvenue", benefit: "Premium 30 jours", icon: "ri-gift-line", color: "text-emerald-500", bg: "bg-emerald-50" },
    { code: "PROMOTEUR25", label: "Promoteurs", benefit: "25% sur Pro", icon: "ri-building-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/8" },
    { code: "ACQUEREUR10", label: "Acquéreurs", benefit: "Alertes 3 mois", icon: "ri-notification-3-line", color: "text-rose-500", bg: "bg-rose-50" },
  ];

  const rewards = [
    { count: 1, reward: "Badge Ambassadeur", icon: "ri-medal-line", color: "text-amber-500" },
    { count: 3, reward: "1 mois Premium offert", icon: "ri-vip-crown-line", color: "text-[#C9A227]" },
    { count: 5, reward: "Accès Analytics Pro", icon: "ri-bar-chart-2-line", color: "text-emerald-500" },
    { count: 10, reward: "Partenaire Officiel", icon: "ri-shield-star-line", color: "text-[#0A2342]" },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative pt-28 pb-16 overflow-hidden animate-[fadeInUp_0.5s_ease]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[#C9A227]/5 -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[#0A2342]/4 translate-y-1/2 -translate-x-1/3" />
        </div>
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[#C9A227]/12 border border-[#C9A227]/20 px-4 py-1.5 rounded-full mb-6">
            <i className="ri-gift-2-line text-[#C9A227] text-sm" />
            <span className="text-xs font-semibold text-[#C9A227] tracking-wider uppercase">{t("parr.hero.badge")}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A2342] mb-4 leading-tight">
            {t("parr.hero.title")}<br /><span className="text-[#C9A227]">{t("parr.hero.titleHighlight")}</span>
          </h1>
          <p className="text-gray-500 text-base max-w-xl mx-auto mb-8 leading-relaxed">
            {t("parr.hero.desc")}
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 flex-wrap">
            {[
              { value: t("parr.hero.stat1"), label: t("parr.hero.stat1Label"), icon: "ri-vip-crown-line" },
              { value: t("parr.hero.stat2"), label: t("parr.hero.stat2Label"), icon: "ri-gift-line" },
              { value: t("parr.hero.stat3"), label: t("parr.hero.stat3Label"), icon: "ri-team-line" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C9A227]/12 flex items-center justify-center">
                  <i className={`${s.icon} text-[#C9A227] text-lg`} />
                </div>
                <div className="text-left">
                  <p className="text-lg font-bold text-[#0A2342]">{s.value}</p>
                  <p className="text-xs text-gray-400">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 pb-20 space-y-10 reveal visible">

        {/* Section toggle for authenticated users */}
        {isAuthenticated && (
          <div className="flex items-center gap-1 bg-white border border-gray-100 rounded-2xl p-1.5">
            {[
              { key: "accueil", label: t("parr.toggle.programme"), icon: "ri-gift-2-line" },
              { key: "dashboard", label: t("parr.toggle.dashboard"), icon: "ri-dashboard-line" },
            ].map((s) => (
              <button
                key={s.key}
                onClick={() => setActiveSection(s.key as typeof activeSection)}
                className={`flex items-center gap-2 flex-1 justify-center px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSection === s.key
                    ? "bg-[#0A2342] text-white"
                    : "text-gray-400 hover:text-[#0A2342]"
                }`}
              >
                <i className={s.icon} />
                {s.label}
              </button>
            ))}
          </div>
        )}

        {/* Dashboard parrainage */}
        {isAuthenticated && activeSection === "dashboard" && (
          <ParrainageDashboard />
        )}

        {/* My referral code */}
        {isAuthenticated && activeSection === "accueil" ? (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-[#0A2342] to-[#0d2d57] px-8 py-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-1">{t("parr.code.label")}</p>
                  <div className="flex items-center gap-3">
                    {loading ? (
                      <div className="h-8 w-32 bg-white/10 rounded-lg animate-pulse" />
                    ) : (
                      <span className="text-3xl font-bold text-[#C9A227] tracking-widest font-mono">
                        {referralData?.code ?? "—"}
                      </span>
                    )}
                    <button
                      onClick={() => referralData && handleCopy(referralData.code, "code")}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copied === "code" ? (
                        <><i className="ri-checkbox-circle-line text-emerald-400" /> {t("parr.code.copied")}</>
                      ) : (
                        <><i className="ri-file-copy-line" /> {t("parr.code.copy")}</>
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-white/50 text-xs">{t("parr.code.filleuls")}</p>
                    <p className="text-2xl font-bold text-white">{referralCount}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#C9A227]/20 flex items-center justify-center">
                    <i className="ri-team-line text-[#C9A227] text-xl" />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-8 py-6">
              <p className="text-xs font-semibold text-[#0A2342] mb-3 uppercase tracking-wider">{t("parr.code.linkLabel")}</p>
              <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4">
                <i className="ri-link text-gray-400 text-sm shrink-0" />
                <span className="text-xs text-gray-500 truncate flex-1 font-mono">
                  {loading ? "Chargement..." : referralData?.shareUrl ?? "—"}
                </span>
                <button
                  onClick={() => referralData && handleCopy(referralData.shareUrl, "url")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342] hover:bg-[#0d2d57] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied === "url" ? (
                    <><i className="ri-checkbox-circle-line" /> {t("parr.code.copied")}</>
                  ) : (
                    <><i className="ri-file-copy-line" /> {t("parr.code.copyLink")}</>
                  )}
                </button>
              </div>

              {/* Share buttons */}
              <p className="text-xs font-semibold text-[#0A2342] mb-3 uppercase tracking-wider">{t("parr.code.share")}</p>
              <div className="flex gap-3 flex-wrap">
                {[
                  { platform: "whatsapp", label: t("parr.code.shareWhatsapp"), icon: "ri-whatsapp-line", color: "bg-emerald-500 hover:bg-emerald-600 text-white" },
                  { platform: "facebook", label: t("parr.code.shareFacebook"), icon: "ri-facebook-fill", color: "bg-[#1877F2] hover:bg-[#166fe5] text-white" },
                  { platform: "twitter", label: t("parr.code.shareTwitter"), icon: "ri-twitter-x-line", color: "bg-[#0A2342] hover:bg-[#0d2d57] text-white" },
                  { platform: "linkedin", label: t("parr.code.shareLinkedin"), icon: "ri-linkedin-fill", color: "bg-[#0A66C2] hover:bg-[#0958a8] text-white" },
                ].map((s) => (
                  <button
                    key={s.platform}
                    onClick={() => handleShare(s.platform)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${s.color}`}
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={`${s.icon} text-sm`} />
                    </div>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Not logged in CTA */
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#C9A227]/12 flex items-center justify-center mx-auto mb-4">
              <i className="ri-user-add-line text-3xl text-[#C9A227]" />
            </div>
            <h3 className="text-lg font-bold text-[#0A2342] mb-2">{t("parr.notLogged.title")}</h3>
            <p className="text-sm text-gray-500 mb-6">{t("parr.notLogged.desc")}</p>
            <div className="flex items-center justify-center gap-3">
              <Link to="/inscription" className="px-6 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                {t("parr.notLogged.register")}
              </Link>
              <Link to="/login" className="px-6 py-3 border border-gray-200 bg-white hover:bg-gray-50 text-[#0A2342] text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                {t("parr.notLogged.login")}
              </Link>
            </div>
          </div>
        )}

        {/* Leaderboard CTA */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
            <i className="ri-trophy-line text-[#C9A227] text-2xl" />
          </div>
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <p className="text-sm font-bold text-[#0A2342]">{t("parr.leaderboard.ctaTitle")}</p>
            <p className="text-xs text-gray-400 mt-0.5">{t("parr.leaderboard.ctaDesc")}</p>
          </div>
          <Link
            to="/leaderboard"
            className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d57] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-trophy-line" />
            {t("parr.leaderboard.ctaBtn")}
          </Link>
        </div>

        {/* How it works */}
        <div className="reveal">
          <h2 className="text-xl font-bold text-[#0A2342] mb-6">{t("parr.how.title")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "1", icon: "ri-share-line", title: t("parr.how.step1"), desc: t("parr.how.step1Desc"), color: "bg-[#C9A227]/12 text-[#C9A227]" },
              { step: "2", icon: "ri-user-add-line", title: t("parr.how.step2"), desc: t("parr.how.step2Desc"), color: "bg-emerald-50 text-emerald-500" },
              { step: "3", icon: "ri-gift-2-line", title: t("parr.how.step3"), desc: t("parr.how.step3Desc"), color: "bg-[#0A2342]/8 text-[#0A2342]" },
            ].map((item) => (
              <div key={item.step} className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                    <i className={`${item.icon} text-lg`} />
                  </div>
                  <span className="text-2xl font-bold text-gray-200">{item.step}</span>
                </div>
                <h3 className="text-sm font-bold text-[#0A2342] mb-2">{item.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Rewards ladder */}
        <div className="reveal">
          <h2 className="text-xl font-bold text-[#0A2342] mb-6">{t("parr.rewards.title")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rewards.map((r) => {
              const unlocked = referralCount >= r.count;
              return (
                <div key={r.count} className={`bg-white rounded-2xl border-2 p-5 transition-all ${
                  unlocked ? "border-[#C9A227]" : "border-gray-100"
                }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                    unlocked ? "bg-[#C9A227]/12" : "bg-gray-50"
                  }`}>
                    <i className={`${r.icon} text-lg ${unlocked ? r.color : "text-gray-300"}`} />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      unlocked ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-400"
                    }`}>
                      {r.count} {r.count > 1 ? t("parr.rewards.filleuls") : t("parr.rewards.filleul")}
                    </span>
                    {unlocked && <i className="ri-checkbox-circle-fill text-[#C9A227] text-sm" />}
                  </div>
                  <p className={`text-sm font-semibold ${unlocked ? "text-[#0A2342]" : "text-gray-400"}`}>
                    {r.reward}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Promo codes */}
        <div className="reveal">
          <h2 className="text-xl font-bold text-[#0A2342] mb-2">{t("parr.promo.title")}</h2>
          <p className="text-sm text-gray-500 mb-6">{t("parr.promo.desc")}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {promoCodes.map((p) => (
              <div key={p.code} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${p.bg}`}>
                  <i className={`${p.icon} text-xl ${p.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-sm font-bold text-[#0A2342] tracking-wider">{p.code}</span>
                    <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{p.label}</span>
                  </div>
                  <p className={`text-xs font-semibold ${p.color}`}>{p.benefit}</p>
                </div>
                <button
                  onClick={() => handleCopy(p.code, "code")}
                  className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 hover:border-[#C9A227] text-xs font-semibold text-gray-500 hover:text-[#C9A227] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <i className="ri-file-copy-line" /> {t("parr.promo.copy")}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="reveal">
          <h2 className="text-xl font-bold text-[#0A2342] mb-6">{t("parr.faq.title")}</h2>
          <div className="space-y-3">
            {[
              { q: t("parr.faq.q1"), a: t("parr.faq.a1") },
              { q: t("parr.faq.q2"), a: t("parr.faq.a2") },
              { q: t("parr.faq.q3"), a: t("parr.faq.a3") },
              { q: t("parr.faq.q4"), a: t("parr.faq.a4") },
            ].map((faq, i) => (
              <FaqItem key={i} question={faq.q} answer={faq.a} />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer"
      >
        <span className="text-sm font-semibold text-[#0A2342]">{question}</span>
        <div className="w-5 h-5 flex items-center justify-center shrink-0">
          <i className={`ri-arrow-down-s-line text-gray-400 text-lg transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </div>
      </button>
      {open && (
        <div className="px-6 pb-4">
          <p className="text-sm text-gray-500 leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}
