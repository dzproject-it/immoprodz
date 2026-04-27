import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import ShareButton from "@/components/base/ShareButton";
import Footer from "@/components/feature/Footer";
import GaleriePhotos from "./components/GaleriePhotos";
import BiensFiltres from "./components/BiensFiltres";
import FormulaireContact from "./components/FormulaireContact";
import ActualitesChantier from "./components/ActualitesChantier";
import AvisClientsPublic from "./components/AvisClientsPublic";
import ProjetsSimilaires from "./components/ProjetsSimilaires";
import RecommandationsMatch from "./components/RecommandationsMatch";
import DemandeVisite from "./components/DemandeVisite";
import BrochureDownload from "./components/BrochureDownload";
import SimulateurFinancement from "./components/SimulateurFinancement";
import AlerteDisponibilite from "./components/AlerteDisponibilite";
import AlerteNotificationPanel from "@/components/feature/AlerteNotificationPanel";
import PlansDocuments from "./components/PlansDocuments";
import MessagerieSidebar from "./components/MessagerieSidebar";
import RentabiliteLocative from "./components/RentabiliteLocative";
import QRCodePartage from "./components/QRCodePartage";
import EligibiliteReservation from "./components/EligibiliteReservation";
import VisiteVirtuelle360 from "./components/VisiteVirtuelle360";
import SimulateurVisite3D from "./components/SimulateurVisite3D";
import AlerteBaissePrix from "./components/AlerteBaissePrix";
import EstimationRevente from "./components/EstimationRevente";
import DemandeRappel from "./components/DemandeRappel";
import HistoriquePrix from "@/pages/promotions/components/HistoriquePrix";
import { trackVisit } from "@/components/feature/RecentlyVisitedBar";
import { Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import { useProjet } from "@/hooks/useProjets";
import { usePromoteurs } from "@/hooks/usePromoteurs";

export default function ProjetPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { projet, loading } = useProjet(id ?? "");
  const { promoteurs } = usePromoteurs();

  const typeKeyMap: Record<string, string> = {
    "Résidence": "promo.type.residence",
    "Immeuble": "promo.type.immeuble",
    "Lotissement": "promo.type.lotissement",
    "Local commercial": "promo.type.local",
  };
  const gammeKeyMap: Record<string, string> = {
    "Haut standing": "promo.gamme.hautstanding",
    "Promotionnel": "promo.gamme.promotionnel",
    "Économique": "promo.gamme.economique",
  };
  const dispoKeyMap: Record<string, string> = {
    "Disponible": "promo.dispo.disponible",
    "Réservé": "promo.dispo.reserve",
    "Vendu": "promo.dispo.vendu",
  };

  const [activeTab, setActiveTab] = useState<"details" | "biens" | "actualites" | "avis" | "localisation" | "plans">("details");
  const [modalBien, setModalBien] = useState<Bien | null>(null);
  const [modalMode, setModalMode] = useState<"visite" | "reservation">("visite");
  const [showDemandeVisite, setShowDemandeVisite] = useState(false);

  useEffect(() => {
    if (projet) {
      trackVisit({
        id: projet.id,
        nom: projet.nom,
        wilaya: projet.wilaya,
        prixMin: projet.prixMin,
        image: projet.image,
      });
    }
  }, [projet?.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-[#C9A227] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-400">{t("projet.loading")}</p>
      </div>
    );
  }

  if (!projet) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-[#0A2342] mb-4">{t("projet.notFound")}</h1>
        <button onClick={() => navigate("/promotions")} className="text-[#C9A227] cursor-pointer">
          {t("projet.backToPromotions")}
        </button>
      </div>
    );
  }

  const disponibles = projet.biens.filter((b) => b.disponibilite === "Disponible").length;
  const reserves = projet.biens.filter((b) => b.disponibilite === "Réservé").length;
  const vendus = projet.biens.filter((b) => b.disponibilite === "Vendu").length;

  const handleReserver = (bien: Bien) => {
    setModalBien(bien);
    setModalMode("reservation");
  };

  const handleDemanderVisite = (bien: Bien) => {
    setModalBien(bien);
    setModalMode("visite");
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Breadcrumb */}
      <div className="pt-24 pb-4 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <nav className="flex items-center gap-2 text-xs text-gray-400 flex-wrap">
            <Link to="/" className="hover:text-[#C9A227] transition-colors">{t("projet.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <Link to="/promotions" className="hover:text-[#C9A227] transition-colors">{t("projet.breadcrumb.promotions")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-[#0A2342] font-medium">{projet.nom}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-[fadeInUp_0.4s_ease]">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-xs font-semibold text-[#C9A227] bg-[#C9A227]/10 px-3 py-1 rounded-full">
                  {t(typeKeyMap[projet.type] as any)}
                </span>
                <span className="text-xs font-semibold text-white bg-[#0A2342] px-3 py-1 rounded-full">
                  {t(gammeKeyMap[projet.gamme] as any)}
                </span>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    projet.disponibilite === "Disponible"
                      ? "bg-green-100 text-green-700"
                      : projet.disponibilite === "Réservé"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {t(dispoKeyMap[projet.disponibilite] as any)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-[#0A2342]">{projet.nom}</h1>
                <ShareButton
                  title={projet.nom}
                  description={`${projet.type} ${projet.gamme} à ${projet.commune}, ${projet.wilaya} — dès ${new Intl.NumberFormat('fr-DZ').format(projet.prixMin)} DA`}
                  variant="full"
                />
              </div>
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-map-pin-line text-[#C9A227]" />
                </div>
                <span>{projet.wilaya} – {projet.commune}</span>
              </div>

              {/* Avancement */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">{t("projet.progress")}</span>
                  <span className="text-sm font-bold text-[#C9A227]">{projet.avancement}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full">
                  <div
                    className="h-2 bg-[#C9A227] rounded-full transition-all"
                    style={{ width: `${projet.avancement}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-calendar-line text-[#C9A227]" />
                  </div>
                  {t("projet.delivery")} : <strong className="text-[#0A2342]">{projet.datelivraison}</strong>
                </div>
                <div className="flex items-center gap-1.5 text-gray-500">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-user-star-line text-[#C9A227]" />
                  </div>
                  {projet.promoteur}
                </div>
              </div>
            </div>

            {/* Galerie */}
            <div className="reveal">
              <GaleriePhotos images={projet.images} nom={projet.nom} />
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal delay-100">
              <div className="flex border-b border-gray-100">
                {[
                  { key: "details", label: t("projet.tab.details"), icon: "ri-information-line" },
                  { key: "biens", label: `${t("projet.tab.biens")} (${disponibles})`, icon: "ri-building-4-line" },
                  { key: "actualites", label: t("projet.tab.actualites"), icon: "ri-camera-line" },
                  { key: "avis", label: t("projet.tab.avis"), icon: "ri-star-line" },
                  { key: "localisation", label: t("projet.tab.localisation"), icon: "ri-map-pin-line" },
                  { key: "plans", label: t("projet.tab.plans"), icon: "ri-layout-2-line" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as typeof activeTab)}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === tab.key
                        ? "text-[#C9A227] border-b-2 border-[#C9A227] bg-[#C9A227]/5"
                        : "text-gray-400 hover:text-[#0A2342]"
                    }`}
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={tab.icon} />
                    </div>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="p-6">
                {/* Details Tab */}
                {activeTab === "details" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-bold text-[#0A2342] mb-3">{t("projet.details.description")}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">{projet.description}</p>
                    </div>

                    {/* Infos techniques */}
                    <div>
                      <h3 className="font-bold text-[#0A2342] mb-4">{t("projet.details.technical")}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { icon: "ri-building-2-line", label: t("projet.details.floors"), valeur: projet.nbEtages > 0 ? `${projet.nbEtages} ${t("projet.details.floors").toLowerCase()}` : "N/A" },
                          { icon: "ri-door-line", label: t("projet.details.apartments"), valeur: projet.nbAppartements > 0 ? projet.nbAppartements : "N/A" },
                          { icon: "ri-store-2-line", label: t("projet.details.commercial"), valeur: projet.nbLocaux > 0 ? projet.nbLocaux : "N/A" },
                          { icon: "ri-car-line", label: t("projet.details.parkings"), valeur: projet.nbParkings > 0 ? projet.nbParkings : "N/A" },
                          { icon: "ri-arrow-up-line", label: t("projet.details.elevator"), valeur: projet.ascenseur ? t("projet.details.yes") : t("projet.details.no") },
                          { icon: "ri-ruler-2-line", label: t("projet.details.totalArea"), valeur: `${projet.superficie.toLocaleString()} m²` },
                        ].map((info) => (
                          <div key={info.label} className="bg-[#F5F5F5] rounded-xl p-4 flex items-start gap-3">
                            <div className="w-8 h-8 flex items-center justify-center bg-[#C9A227]/10 rounded-lg mt-0.5">
                              <i className={`${info.icon} text-[#C9A227] text-base`} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">{info.label}</p>
                              <p className="font-bold text-[#0A2342] text-sm">{info.valeur}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Conformité */}
                    {(projet.conformiteCNL || projet.conformiteLPA) && (
                      <div>
                        <h3 className="font-bold text-[#0A2342] mb-3">{t("projet.details.conformity")}</h3>
                        <div className="flex flex-wrap gap-2">
                          {projet.conformiteCNL && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                              <i className="ri-check-line" /> {t("projet.details.conformCNL")}
                            </span>
                          )}
                          {projet.conformiteLPA && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                              <i className="ri-check-line" /> {t("projet.details.conformLPA")}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Documents */}
                    <div>
                      <h3 className="font-bold text-[#0A2342] mb-4">{t("projet.details.documents")}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { nom: t("projet.details.massePlan"), icon: "ri-map-2-line" },
                          { nom: t("projet.details.levelPlans"), icon: "ri-layout-2-line" },
                          { nom: t("projet.details.techSheet"), icon: "ri-file-text-line" },
                          { nom: t("projet.details.priceTable"), icon: "ri-price-tag-2-line" },
                        ].map((doc) => (
                          <button
                            key={doc.nom}
                            className="flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl hover:border-[#C9A227] hover:bg-[#C9A227]/5 transition-colors cursor-pointer group"
                          >
                            <div className="w-8 h-8 flex items-center justify-center bg-gray-100 group-hover:bg-[#C9A227]/10 rounded-lg transition-colors">
                              <i className={`${doc.icon} text-gray-500 group-hover:text-[#C9A227] transition-colors`} />
                            </div>
                            <span className="text-sm font-medium text-[#0A2342] flex-1 text-left">{doc.nom}</span>
                            <div className="w-5 h-5 flex items-center justify-center">
                              <i className="ri-download-2-line text-gray-400 group-hover:text-[#C9A227] transition-colors" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Biens Tab */}
                {activeTab === "biens" && (
                  <BiensFiltres
                    biens={projet.biens}
                    onReserver={handleReserver}
                    onDemanderVisite={handleDemanderVisite}
                  />
                )}

                {/* Actualités Tab */}
                {activeTab === "actualites" && (
                  <ActualitesChantier avancementActuel={projet.avancement} />
                )}

                {/* Avis clients Tab */}
                {activeTab === "avis" && (
                  <AvisClientsPublic nomProjet={projet.nom} />
                )}

                {/* Plans & Documents Tab */}
                {activeTab === "plans" && (
                  <PlansDocuments projet={projet} />
                )}

                {/* Localisation Tab */}
                {activeTab === "localisation" && (
                  <div className="space-y-5">
                    {/* Mini-plan Google Maps */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-[#0A2342] text-sm flex items-center gap-2">
                          <div className="w-5 h-5 flex items-center justify-center">
                            <i className="ri-map-pin-2-line text-[#C9A227]" />
                          </div>
                          {t("projet.loc.situationPlan")}
                        </h3>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(projet.commune + " " + projet.wilaya + " Algérie")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-[#C9A227] hover:underline font-semibold cursor-pointer"
                        >
                          <i className="ri-external-link-line text-xs" />
                          {t("projet.loc.openMaps")}
                        </a>
                      </div>
                      <div className="rounded-2xl overflow-hidden border border-gray-100" style={{ height: "340px" }}>
                        <iframe
                          title={`Localisation ${projet.nom}`}
                          src={`https://maps.google.com/maps?q=${encodeURIComponent(projet.commune + ", " + projet.wilaya + ", Algeria")}&t=m&z=14&output=embed&iwloc=near`}
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          allowFullScreen
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    </div>

                    {/* Adresse complète */}
                    <div className="bg-[#F8F8F8] rounded-2xl p-4 border border-gray-100">
                      <h3 className="font-bold text-[#0A2342] text-sm mb-3 flex items-center gap-2">
                        <div className="w-5 h-5 flex items-center justify-center">
                          <i className="ri-road-map-line text-[#C9A227]" />
                        </div>
                        {t("projet.loc.address")}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { icon: "ri-map-pin-line", label: t("projet.loc.commune"), value: projet.commune },
                          { icon: "ri-building-line", label: t("projet.loc.wilaya"), value: `${t("projet.loc.wilaya")} de ${projet.wilaya}` },
                          { icon: "ri-earth-line", label: t("projet.loc.gps"), value: `${projet.lat.toFixed(5)}°N, ${projet.lng.toFixed(5)}°E` },
                          { icon: "ri-flag-line", label: t("projet.loc.country"), value: "Algérie (DZ)" },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border border-gray-100">
                            <div className="w-8 h-8 flex items-center justify-center bg-[#C9A227]/10 rounded-lg flex-shrink-0">
                              <i className={`${item.icon} text-[#C9A227] text-sm`} />
                            </div>
                            <div>
                              <p className="text-[10px] text-gray-400 uppercase tracking-wider">{item.label}</p>
                              <p className="text-sm font-semibold text-[#0A2342]">{item.value}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Points d'intérêt à proximité */}
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                      <h3 className="font-bold text-[#0A2342] text-sm mb-3 flex items-center gap-2">
                        <div className="w-5 h-5 flex items-center justify-center">
                          <i className="ri-compass-3-line text-[#C9A227]" />
                        </div>
                        {t("projet.loc.nearby")}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[
                          { icon: "ri-school-line", label: t("projet.loc.schools"), dist: "500 m" },
                          { icon: "ri-hospital-line", label: t("projet.loc.clinic"), dist: "1.2 km" },
                          { icon: "ri-store-2-line", label: t("projet.loc.shops"), dist: "200 m" },
                          { icon: "ri-bus-line", label: t("projet.loc.transport"), dist: "300 m" },
                          { icon: "ri-bank-line", label: t("projet.loc.bank"), dist: "800 m" },
                          { icon: "ri-parking-line", label: t("projet.loc.parking"), dist: "150 m" },
                        ].map((poi) => (
                          <div key={poi.label} className="flex items-center gap-2 bg-[#F8F8F8] rounded-xl px-3 py-2.5">
                            <div className="w-7 h-7 flex items-center justify-center bg-white rounded-lg flex-shrink-0">
                              <i className={`${poi.icon} text-[#0A2342] text-sm`} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-[#0A2342]">{poi.label}</p>
                              <p className="text-[10px] text-gray-400">{poi.dist}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Accès et transports */}
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                      <h3 className="font-bold text-[#0A2342] text-sm mb-3 flex items-center gap-2">
                        <div className="w-5 h-5 flex items-center justify-center">
                          <i className="ri-route-line text-[#C9A227]" />
                        </div>
                        {t("projet.loc.access")}
                      </h3>
                      <div className="space-y-2">
                        {[
                          { icon: "ri-car-line", mode: t("projet.loc.byCar"), detail: `Depuis le centre de ${projet.wilaya} — environ 15 min` },
                          { icon: "ri-bus-2-line", mode: t("projet.loc.byBus"), detail: "Lignes desservant directement la zone" },
                          { icon: "ri-walk-line", mode: t("projet.loc.byFoot"), detail: "Toutes commodités accessibles à pied" },
                        ].map((acc) => (
                          <div key={acc.mode} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                            <div className="w-7 h-7 flex items-center justify-center bg-[#0A2342]/5 rounded-lg flex-shrink-0 mt-0.5">
                              <i className={`${acc.icon} text-[#0A2342] text-sm`} />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-[#0A2342]">{acc.mode}</p>
                              <p className="text-xs text-gray-500">{acc.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(projet.commune + ", " + projet.wilaya + ", Algeria")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        <i className="ri-navigation-line" />
                        {t("projet.loc.getRoute")}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Prix card */}
            <div className="bg-[#0A2342] rounded-2xl p-6 text-white animate-[slideInRight_0.4s_ease]">
              <p className="text-white/60 text-xs mb-1">{t("projet.sidebar.priceFrom")}</p>
              <p className="text-2xl font-bold text-[#C9A227] mb-1">{formatPrix(projet.prixMin)}</p>
              <p className="text-white/40 text-xs mb-6">{t("projet.sidebar.priceTo")} {formatPrix(projet.prixMax)}</p>

              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">{t("projet.sidebar.available")}</span>
                  <span className="font-semibold text-green-400">{disponibles} {t("projet.sidebar.goods")}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">{t("projet.sidebar.reserved")}</span>
                  <span className="font-semibold text-orange-300">{reserves} {t("projet.sidebar.goods")}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">{t("projet.sidebar.sold")}</span>
                  <span className="font-semibold text-red-400">{vendus} {t("projet.sidebar.goods")}</span>
                </div>
              </div>

              <button
                onClick={() => setActiveTab("biens")}
                className="w-full py-3.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("projet.viewAvailable")}
              </button>
            </div>

            {/* Contact rapide */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 reveal">
              <h3 className="font-bold text-[#0A2342] mb-4">{t("projet.sidebar.contact")}</h3>
              <div className="space-y-3">
                <a
                  href={`https://wa.me/213550000000?text=Bonjour, je suis intéressé par le projet ${projet.nom}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 flex items-center justify-center bg-green-500 rounded-full">
                    <i className="ri-whatsapp-line text-white text-base" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0A2342]">{t("projet.sidebar.whatsapp")}</p>
                    <p className="text-xs text-gray-400">{t("projet.sidebar.whatsappSub")}</p>
                  </div>
                </a>
                <a
                  href="tel:+213550000000"
                  className="flex items-center gap-3 px-4 py-3 bg-[#F5F5F5] rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 flex items-center justify-center bg-[#0A2342] rounded-full">
                    <i className="ri-phone-line text-white text-base" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0A2342]">+213 550 000 000</p>
                    <p className="text-xs text-gray-400">{t("projet.sidebar.phoneSub")}</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Promoteur info */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 reveal delay-100">
              <h3 className="font-bold text-[#0A2342] mb-4">{t("projet.sidebar.promoteur")}</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 flex items-center justify-center bg-[#0A2342]/10 rounded-xl">
                  <i className="ri-building-line text-[#0A2342] text-lg" />
                </div>
                <div>
                  <p className="font-semibold text-[#0A2342] text-sm">{projet.promoteur}</p>
                  <p className="text-xs text-gray-400">{t("promoteurs.card.certifCNL")}</p>
                </div>
              </div>
              <div className="space-y-2 text-xs text-gray-500 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-map-pin-line text-[#C9A227]" />
                  </div>
                  <span>Wilaya de {projet.wilaya}, Algérie</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-shield-check-line text-[#C9A227]" />
                  </div>
                  <span>{t("projet.sidebar.certified")}</span>
                </div>
              </div>
              <Link
                to="/promoteur/immotec"
                className="flex items-center justify-center gap-2 w-full py-2.5 border border-[#0A2342]/20 hover:bg-[#0A2342]/5 rounded-xl text-sm font-semibold text-[#0A2342] transition-colors cursor-pointer"
              >
                <i className="ri-user-star-line text-[#C9A227]" />
                {t("projet.sidebar.viewProfile")}
              </Link>
            </div>

            {/* CTA Visite */}
            <button
              onClick={() => setShowDemandeVisite(true)}
              className="w-full py-4 border-2 border-[#0A2342] text-[#0A2342] font-bold rounded-xl hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-calendar-line mr-2" />
              {t("projet.sidebar.requestVisit")}
            </button>

            {/* Simulateur financement */}
            <SimulateurFinancement
              prixMin={projet.prixMin}
              prixMax={projet.prixMax}
              nomProjet={projet.nom}
            />

            {/* Alertes disponibilités */}
            <AlerteDisponibilite projetId={projet.id} nomProjet={projet.nom} />

            {/* Alertes email (prix, dispo, avancement, livraison) */}
            <AlerteNotificationPanel
              projetId={projet.id}
              projetNom={projet.nom}
            />

            {/* Éligibilité réservation */}
            <EligibiliteReservation
              prixMin={projet.prixMin}
              prixMax={projet.prixMax}
              nomProjet={projet.nom}
              conformiteCNL={projet.conformiteCNL}
              conformiteLPA={projet.conformiteLPA}
            />
            {/* Simulation visite 3D & Plans */}
            <SimulateurVisite3D nomProjet={projet.nom} />
            {/* Visite virtuelle 360° */}
            <VisiteVirtuelle360 nomProjet={projet.nom} />
            {/* Messagerie rapide */}
            <MessagerieSidebar nomProjet={projet.nom} nomPromoteur={projet.promoteur} />
            {/* Rentabilité locative */}
            <RentabiliteLocative prixMin={projet.prixMin} prixMax={projet.prixMax} nomProjet={projet.nom} />
            {/* QR Code partage */}
            <QRCodePartage nomProjet={projet.nom} projetId={projet.id} />
            {/* Alerte baisse de prix */}
            <AlerteBaissePrix
              projetId={projet.id}
              nomProjet={projet.nom}
              prixMin={projet.prixMin}
              prixMax={projet.prixMax}
            />
            {/* Historique des baisses de prix */}
            <HistoriquePrix projet={projet} />
            {/* Estimation de revente */}
            <EstimationRevente
              prixMin={projet.prixMin}
              prixMax={projet.prixMax}
              nomProjet={projet.nom}
              wilaya={projet.wilaya}
            />
            {/* Demande de rappel */}
            <DemandeRappel
              nomProjet={projet.nom}
              nomPromoteur={projet.promoteur}
            />
            {/* Brochure */}
            <BrochureDownload nomProjet={projet.nom} />
          </div>
        </div>
      </div>

      {/* Recommandations IA */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-8">
        <RecommandationsMatch projetActuel={projet} />
      </div>

      {/* Projets similaires */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12">
        <ProjetsSimilaires projetActuel={projet} />
      </div>

      <Footer />

      {/* Modal demande visite */}
      {showDemandeVisite && (
        <DemandeVisite nomProjet={projet.nom} onClose={() => setShowDemandeVisite(false)} />
      )}

      {/* Modal */}
      {modalBien && (() => {
        const promoteur = promoteurs.find((p) => p.nom === projet.promoteur);
        return (
          <FormulaireContact
            bien={modalBien}
            nomProjet={projet.nom}
            projetId={projet.id}
            promoteurId={promoteur?.id}
            mode={modalMode}
            onClose={() => setModalBien(null)}
          />
        );
      })()}
    </div>
  );
}
