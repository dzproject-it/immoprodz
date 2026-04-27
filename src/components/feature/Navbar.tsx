import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { useDarkModeContext } from "@/contexts/DarkModeContext";
import { useAuth } from "@/contexts/AuthContext";
import LanguageSwitcher from "./LanguageSwitcher";
import SearchModal from "./SearchModal";
import NotificationCenter from "./NotificationCenter";

interface NavbarProps {
  forceScrolled?: boolean;
}

function DarkModeToggle() {
  const { dark, toggle } = useDarkModeContext();
  return (
    <button
      onClick={toggle}
      className="relative w-9 h-9 flex items-center justify-center rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      title={dark ? "Mode clair" : "Mode sombre"}
      aria-label="Basculer le mode sombre"
    >
      <i className={`text-base transition-all duration-300 ${dark ? "ri-sun-line text-[#C9A227]" : "ri-moon-line"}`} />
    </button>
  );
}

const exploreLinks = [
  { href: "/carte", label: "nav.map", icon: "ri-map-line" },
  { href: "/wilayas", label: "nav.wilayas", icon: "ri-map-pin-line" },
  { href: "/promoteurs", label: "nav.promoteurs", icon: "ri-building-2-line" },
  { href: "/recherche", label: "nav.advancedSearch", icon: "ri-search-2-line" },
  { href: "/comparer-biens", label: "nav.compareGoods", icon: "ri-layout-column-line" },
  { href: "/financement", label: "nav.financing", icon: "ri-coins-line" },
  { href: "/agenda-livraisons", label: "nav.deliveryAgenda", icon: "ri-calendar-check-line" },
  { href: "/historique-prix", label: "nav.priceHistory", icon: "ri-line-chart-line" },
  { href: "/wilayas-vedette", label: "nav.featuredWilayas", icon: "ri-award-line" },
  { href: "/blog", label: "nav.blog", icon: "ri-article-line" },
  { href: "/guide-acheteur", label: "nav.buyerGuide", icon: "ri-book-open-line" },
  { href: "/agenda-promoteurs", label: "nav.promoterAgenda", icon: "ri-calendar-event-line" },
  { href: "/annuaire-wilayas", label: "nav.wilayaDirectory", icon: "ri-map-pin-2-line" },
  { href: "/alertes-personnalisees", label: "nav.customAlerts", icon: "ri-notification-3-line" },
  { href: "/simulateur-plus-value", label: "nav.valueSimulator", icon: "ri-line-chart-line" },
  { href: "/carte-des-prix", label: "nav.priceMap", icon: "ri-map-2-line" },
  { href: "/leaderboard", label: "nav.leaderboard", icon: "ri-trophy-line" },
];

export default function Navbar({ forceScrolled = false }: NavbarProps) {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExploreOpen, setMobileExploreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setExploreOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const isScrolled = scrolled || forceScrolled;
  const { favoris } = useFavoris();
  const { isAuthenticated, role, signOut, user } = useAuth();
  const navigate = useNavigate();
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = useCallback(async () => {
    setAvatarOpen(false);
    await signOut();
    navigate("/");
  }, [signOut, navigate]);

  const userInitials = user?.prenom && user?.nom
    ? `${String(user.prenom)[0]}${String(user.nom)[0]}`.toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? "U";

  const userName = user?.prenom
    ? `${user.prenom} ${user.nom ?? ""}`.trim()
    : user?.email ?? "Utilisateur";

  const isActive = (href: string) => location.pathname === href;
  const isExploreActive = exploreLinks.some((l) => location.pathname === l.href);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-[#0A2342] shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="px-4 md:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img
            src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
            alt="ImmoPromDZ Logo"
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium tracking-wide transition-colors whitespace-nowrap ${
              isActive("/") ? "text-[#C9A227]" : "text-white hover:text-[#C9A227]"
            }`}
          >
            {t("nav.home")}
          </Link>
          <Link
            to="/promotions"
            className={`text-sm font-medium tracking-wide transition-colors whitespace-nowrap ${
              isActive("/promotions") ? "text-[#C9A227]" : "text-white hover:text-[#C9A227]"
            }`}
          >
            {t("nav.promotions")}
          </Link>

          {/* Explorer dropdown */}
          <div className="relative" ref={exploreRef}>
            <button
              onClick={() => setExploreOpen(!exploreOpen)}
              className={`flex items-center gap-1 text-sm font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer ${
                isExploreActive ? "text-[#C9A227]" : "text-white hover:text-[#C9A227]"
              }`}
            >
              {t("nav.explore")}
              <i className={`ri-arrow-down-s-line text-base transition-transform duration-200 ${
                exploreOpen ? "rotate-180" : ""
              }`} />
            </button>

            {exploreOpen && (
              <div className="absolute top-full left-0 mt-3 w-56 bg-[#0A2342] border border-white/10 rounded-xl overflow-hidden shadow-xl">
                {exploreLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isActive(link.href)
                        ? "bg-white/10 text-[#C9A227]"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center shrink-0">
                      <i className={`${link.icon} text-[#C9A227] text-sm`} />
                    </div>
                    {t(link.label)}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/contact"
            className={`text-sm font-medium tracking-wide transition-colors whitespace-nowrap ${
              isActive("/contact") ? "text-[#C9A227]" : "text-white hover:text-[#C9A227]"
            }`}
          >
            {t("nav.contact")}
          </Link>
        </nav>

        {/* Right side: icons + CTAs */}
        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher />
          <DarkModeToggle />
          <button
            onClick={() => setSearchOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={t("nav.search")}
          >
            <i className="ri-search-line text-base" />
          </button>
          <Link
            to="/favoris"
            className="relative flex w-9 h-9 items-center justify-center text-white/80 hover:text-[#C9A227] transition-colors cursor-pointer rounded-xl hover:bg-white/10"
            title={t("nav.favorites")}
          >
            <i className="ri-heart-line text-base" />
            {favoris.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-rose-400 opacity-60" />
                <span className="relative w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {favoris.length > 9 ? "9+" : favoris.length}
                </span>
              </span>
            )}
          </Link>

          <div className="w-px h-5 bg-white/20 mx-1" />

          <NotificationCenter />

          <Link
            to="/messagerie"
            className="relative w-9 h-9 flex items-center justify-center rounded-xl text-white/80 hover:text-[#C9A227] hover:bg-white/10 transition-colors cursor-pointer"
            title={t("nav.messages")}
          >
            <i className="ri-message-3-line text-base" />
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={avatarRef}>
              <button
                onClick={() => setAvatarOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full border border-white/20 hover:border-[#C9A227]/60 hover:bg-white/5 transition-all cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-full bg-[#C9A227] flex items-center justify-center text-[#0A2342] text-xs font-bold shrink-0">
                  {userInitials}
                </div>
                <span className="text-sm font-medium text-white/90 group-hover:text-white max-w-[100px] truncate">
                  {userName.split(" ")[0]}
                </span>
                <i className={`ri-arrow-down-s-line text-white/60 text-sm transition-transform duration-200 ${avatarOpen ? "rotate-180" : ""}`} />
              </button>

              {avatarOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 bg-[#0A2342] border border-white/10 rounded-2xl overflow-hidden z-50">
                  {/* Header */}
                  <div className="px-4 py-4 border-b border-white/10 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#C9A227] flex items-center justify-center text-[#0A2342] text-sm font-bold shrink-0">
                      {userInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{userName}</p>
                      <p className="text-xs text-white/40 truncate">{user?.email}</p>
                      <span className={`inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        role === "promoteur" ? "bg-[#C9A227]/20 text-[#C9A227]" : "bg-emerald-500/20 text-emerald-400"
                      }`}>
                        <i className={role === "promoteur" ? "ri-building-line" : "ri-user-line"} />
                        {role === "promoteur" ? t("nav.user.rolePromoter") : t("nav.user.roleBuyer")}
                      </span>
                    </div>
                  </div>

                  {/* Menu items */}
                  <div className="py-2">
                    <Link
                      to={role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur"}
                      onClick={() => setAvatarOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5">
                        <i className="ri-dashboard-line text-[#C9A227] text-sm" />
                      </div>
                      <span>{t("nav.user.dashboard")}</span>
                    </Link>
                    <Link
                      to="/mon-compte"
                      onClick={() => setAvatarOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5">
                        <i className="ri-user-settings-line text-[#C9A227] text-sm" />
                      </div>
                      <span>{t("nav.user.profile")}</span>
                    </Link>
                    <Link
                      to="/messagerie"
                      onClick={() => setAvatarOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5">
                        <i className="ri-message-3-line text-[#C9A227] text-sm" />
                      </div>
                      <span>{t("nav.user.messages")}</span>
                    </Link>
                    <Link
                      to="/mon-solde"
                      onClick={() => setAvatarOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5">
                        <i className="ri-coin-line text-[#C9A227] text-sm" />
                      </div>
                      <span>{t("nav.user.balance")}</span>
                    </Link>
                    <Link
                      to="/leaderboard"
                      onClick={() => setAvatarOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5">
                        <i className="ri-trophy-line text-[#C9A227] text-sm" />
                      </div>
                      <span>{t("nav.user.ranking")}</span>
                    </Link>
                    <Link
                      to="/favoris"
                      onClick={() => setAvatarOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5">
                        <i className="ri-heart-line text-[#C9A227] text-sm" />
                      </div>
                      <span>{t("nav.user.favorites")}</span>
                      {favoris.length > 0 && (
                        <span className="ml-auto text-[10px] font-bold bg-rose-500 text-white px-1.5 py-0.5 rounded-full">
                          {favoris.length}
                        </span>
                      )}
                    </Link>
                  </div>

                  {/* Divider + logout */}
                  <div className="border-t border-white/10 py-2">
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10">
                        <i className="ri-logout-box-r-line text-red-400 text-sm" />
                      </div>
                      <span>{t("nav.user.logout")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                state={{ mode: "login" }}
                className="px-4 py-2 text-sm font-semibold text-white border border-white/40 rounded-full hover:border-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <i className="ri-login-box-line text-sm" />
                {t("nav.login")}
              </Link>
              <Link
                to="/inscription"
                className="px-4 py-2 text-sm font-semibold text-[#0A2342] bg-[#C9A227] hover:bg-[#b8911e] rounded-full transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <i className="ri-user-add-line text-sm" />
                {t("nav.register")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile right side */}
        <div className="md:hidden flex items-center gap-1">
          <LanguageSwitcher />
          <DarkModeToggle />
          <button
            onClick={() => setSearchOpen(true)}
            className="w-9 h-9 flex items-center justify-center text-white cursor-pointer"
            aria-label={t("nav.search")}
          >
            <i className="ri-search-line text-xl" />
          </button>
          <button
            className="text-white w-10 h-10 flex items-center justify-center cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={t("nav.menu")}
          >
            <i className={mobileOpen ? "ri-close-line text-2xl" : "ri-menu-line text-2xl"} />
          </button>
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0A2342] border-t border-white/10 px-4 pb-6">
          <nav className="flex flex-col gap-1 pt-4">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={`text-base font-medium py-3 border-b border-white/10 ${
                isActive("/") ? "text-[#C9A227]" : "text-white"
              }`}
            >
              {t("nav.home")}
            </Link>
            <Link
              to="/promotions"
              onClick={() => setMobileOpen(false)}
              className={`text-base font-medium py-3 border-b border-white/10 ${
                isActive("/promotions") ? "text-[#C9A227]" : "text-white"
              }`}
            >
              {t("nav.promotions")}
            </Link>

            {/* Explorer accordion mobile */}
            <button
              onClick={() => setMobileExploreOpen(!mobileExploreOpen)}
              className="flex items-center justify-between py-3 border-b border-white/10 text-white w-full cursor-pointer"
            >
              <span className="text-base font-medium">{t("nav.explore")}</span>
              <i className={`ri-arrow-down-s-line text-lg transition-transform duration-200 ${
                mobileExploreOpen ? "rotate-180" : ""
              }`} />
            </button>
            {mobileExploreOpen && (
              <div className="flex flex-col gap-1 pl-3 border-b border-white/10 pb-2">
                {exploreLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 py-2 text-sm ${
                      isActive(link.href) ? "text-[#C9A227]" : "text-white/70"
                    }`}
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={`${link.icon} text-xs`} />
                    </div>
                    {t(link.label)}
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className={`text-base font-medium py-3 border-b border-white/10 ${
                isActive("/contact") ? "text-[#C9A227]" : "text-white"
              }`}
            >
              {t("nav.contact")}
            </Link>
            <Link
              to="/favoris"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3 border-b border-white/10 text-white"
            >
              <span className="text-base font-medium">{t("nav.favorites")}</span>
              {favoris.length > 0 && (
                <span className="w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {favoris.length}
                </span>
              )}
            </Link>
            <div className="flex flex-col gap-3 mt-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to={role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur"}
                    onClick={() => setMobileOpen(false)}
                    className="px-5 py-3 text-center text-sm font-semibold text-white border border-white/30 rounded-full whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    <i className="ri-user-line" /> {t("nav.user.account")}
                  </Link>
                  <button
                    onClick={() => { setMobileOpen(false); handleSignOut(); }}
                    className="px-5 py-3 text-center text-sm font-semibold text-[#0A2342] bg-[#C9A227] rounded-full whitespace-nowrap flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="ri-logout-box-r-line" /> {t("nav.user.logout")}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    state={{ mode: "login" }}
                    onClick={() => setMobileOpen(false)}
                    className="px-5 py-3 text-center text-sm font-semibold text-white border border-white/30 rounded-full whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    <i className="ri-login-box-line" /> {t("nav.login")}
                  </Link>
                  <Link
                    to="/inscription"
                    onClick={() => setMobileOpen(false)}
                    className="px-5 py-3 text-center text-sm font-semibold text-[#0A2342] bg-[#C9A227] rounded-full whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    <i className="ri-user-add-line" /> {t("nav.register")}
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
