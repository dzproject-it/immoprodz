import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import FinancementParTranche from "./components/FinancementParTranche";

export default function FinancementPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero Banner */}
      <section className="relative h-72 md:h-80 flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=modern%20bank%20building%20Algeria%20financial%20institution%20contemporary%20architecture%20glass%20facade%20professional%20wealth%20management%20real%20estate%20financing&width=1920&height=500&seq=financement-banner&orientation=landscape"
            alt="Paiement par tranches immobilier Algérie"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0A2342]/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/50 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full pt-20">
          <nav className="flex items-center gap-2 text-white/60 text-xs mb-4 flex-wrap">
            <Link to="/" className="hover:text-white transition-colors">{t("fin.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white">{t("fin.breadcrumb.page")}</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight animate-[fadeInUp_0.5s_ease]">
            {t("fin.title")}
          </h1>
          <p className="text-white/80 mt-3 text-sm md:text-base max-w-xl animate-[fadeInUp_0.6s_ease]">
            {t("fin.subtitle")}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">

        {/* Intro avantages */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          {[
            { icon: "ri-shield-check-line", title: t("fin.adv.secure"), desc: t("fin.adv.secureDesc"), color: "bg-emerald-50", iconColor: "text-emerald-600" },
            { icon: "ri-calendar-line", title: t("fin.adv.flexible"), desc: t("fin.adv.flexibleDesc"), color: "bg-[#C9A227]/10", iconColor: "text-[#C9A227]" },
            { icon: "ri-percent-line", title: t("fin.adv.noInterest"), desc: t("fin.adv.noInterestDesc"), color: "bg-[#0A2342]/5", iconColor: "text-[#0A2342]" },
            { icon: "ri-hand-heart-line", title: t("fin.adv.accompanied"), desc: t("fin.adv.accompaniedDesc"), color: "bg-amber-50", iconColor: "text-amber-600" },
          ].map((item, idx) => (
            <div key={item.title} className={`bg-white rounded-2xl border border-gray-100 p-5 flex items-start gap-4 hover:border-[#C9A227]/30 transition-colors reveal delay-${(idx + 1) * 100}`}>
              <div className={`w-11 h-11 flex items-center justify-center rounded-xl ${item.color} shrink-0`}>
                <i className={`${item.icon} ${item.iconColor} text-xl`} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A2342]">{item.title}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Simulateur par tranches — COMPOSANT PRINCIPAL */}
        <FinancementParTranche />

        {/* Processus */}
        <div className="mt-12 bg-white rounded-2xl border border-gray-100 p-8 reveal">
          <h2 className="text-xl font-bold text-[#0A2342] text-center mb-8" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("fin.process.title")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: "01", icon: "ri-search-eye-line", title: t("fin.process.step1.title"), desc: t("fin.process.step1.desc") },
              { step: "02", icon: "ri-file-text-line", title: t("fin.process.step2.title"), desc: t("fin.process.step2.desc") },
              { step: "03", icon: "ri-money-cny-circle-line", title: t("fin.process.step3.title"), desc: t("fin.process.step3.desc") },
              { step: "04", icon: "ri-key-2-line", title: t("fin.process.step4.title"), desc: t("fin.process.step4.desc") },
            ].map((item, idx) => (
              <div key={item.step} className={`flex flex-col items-center text-center reveal delay-${(idx + 1) * 100}`}>
                <div className="relative mb-4">
                  <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-[#0A2342]">
                    <i className={`${item.icon} text-[#C9A227] text-2xl`} />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rounded-full bg-[#C9A227] text-[#0A2342] text-[10px] font-bold">{item.step}</span>
                </div>
                <h4 className="text-sm font-bold text-[#0A2342] mb-1">{item.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Contact */}
        <div className="mt-8 bg-[#0A2342] rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6 reveal">
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-white font-bold text-xl mb-2">{t("fin.cta.title")}</h3>
            <p className="text-white/60 text-sm">{t("fin.cta.desc")}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href="tel:+213550000000"
              className="flex items-center gap-2 px-6 py-3 bg-white text-[#0A2342] font-bold rounded-xl hover:bg-gray-100 cursor-pointer whitespace-nowrap transition-colors text-sm"
            >
              <i className="ri-phone-line" />
              {t("fin.cta.call")}
            </a>
            <Link
              to="/contact"
              className="flex items-center gap-2 px-6 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] cursor-pointer whitespace-nowrap transition-colors text-sm"
            >
              <i className="ri-mail-send-line" />
              {t("fin.cta.contact")}
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
