import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  const navLinks = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.promotions"), href: "/promotions" },
    { label: t("footer.about"), href: "/a-propos" },
    { label: t("nav.contact"), href: "/contact" },
    { label: t("nav.promoteur"), href: "/espace-promoteur" },
    { label: t("nav.buyerGuide"), href: "/guide-acheteur" },
    { label: t("nav.promoterAgenda"), href: "/agenda-promoteurs" },
    { label: t("nav.wilayaDirectory"), href: "/annuaire-wilayas" },
    { label: t("nav.leaderboard"), href: "/leaderboard" },
  ];

  const services = [
    t("footer.service.projects"),
    t("footer.service.publish"),
    t("footer.service.booking"),
    t("footer.service.dashboard"),
    t("footer.service.geo"),
    t("footer.service.export"),
  ];

  return (
    <footer className="bg-[#061829] text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <img
              src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
              alt="ImmoPromDZ"
              className="h-14 w-auto object-contain mb-4"
            />
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              {t("footer.brand.desc")}
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-9 h-9 flex items-center justify-center rounded-full border border-white/20 hover:border-[#C9A227] hover:text-[#C9A227] transition-colors cursor-pointer">
                <i className="ri-facebook-line text-sm" />
              </a>
              <a href="#" className="w-9 h-9 flex items-center justify-center rounded-full border border-white/20 hover:border-[#C9A227] hover:text-[#C9A227] transition-colors cursor-pointer">
                <i className="ri-instagram-line text-sm" />
              </a>
              <a href="#" className="w-9 h-9 flex items-center justify-center rounded-full border border-white/20 hover:border-[#C9A227] hover:text-[#C9A227] transition-colors cursor-pointer">
                <i className="ri-linkedin-line text-sm" />
              </a>
              <a href="#" className="w-9 h-9 flex items-center justify-center rounded-full border border-white/20 hover:border-[#C9A227] hover:text-[#C9A227] transition-colors cursor-pointer">
                <i className="ri-youtube-line text-sm" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">{t("footer.navigation")}</h4>
            <ul className="space-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link to={l.href} className="text-gray-400 text-sm hover:text-[#C9A227] transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">{t("footer.services")}</h4>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s}>
                  <span className="text-gray-400 text-sm">{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">{t("footer.contact")}</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="w-5 h-5 flex items-center justify-center mt-0.5">
                  <i className="ri-map-pin-line text-[#C9A227] text-base" />
                </div>
                <span className="text-gray-400 text-sm">{t("footer.address")}</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-phone-line text-[#C9A227] text-base" />
                </div>
                <a href="tel:+213550000000" className="text-gray-400 text-sm hover:text-[#C9A227] transition-colors">
                  +213 550 000 000
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-mail-line text-[#C9A227] text-base" />
                </div>
                <a href="mailto:contact@immopromdz.dz" className="text-gray-400 text-sm hover:text-[#C9A227] transition-colors">
                  contact@immopromdz.dz
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-whatsapp-line text-[#C9A227] text-base" />
                </div>
                <a href="https://wa.me/213550000000" className="text-gray-400 text-sm hover:text-[#C9A227] transition-colors">
                  {t("footer.whatsapp")}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-xs">
            {t("footer.copyright")}
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-gray-500 text-xs hover:text-[#C9A227] transition-colors">{t("footer.legal")}</a>
            <a href="#" className="text-gray-500 text-xs hover:text-[#C9A227] transition-colors">{t("footer.privacy")}</a>
            <a href="#" className="text-gray-500 text-xs hover:text-[#C9A227] transition-colors">{t("footer.terms")}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
