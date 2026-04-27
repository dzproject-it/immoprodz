import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import type { SignUpMeta } from "@/contexts/AuthContext";
import { parrainageApi } from "@/api/parrainage";
import { nrcApi } from "@/api/nrc";

// ─── Promo/Referral code validator ──────────────────────────────────────────
function PromoCodeField({
  value, onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<"idle" | "checking" | "valid" | "invalid">("idle");
  const [message, setMessage] = useState("");
  const [benefit, setBenefit] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!value || value.length < 4) { setStatus("idle"); setMessage(""); setBenefit(""); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setStatus("checking");
      try {
        const { data } = await parrainageApi.validateCode(value);
        const result = data as { valid: boolean; discount?: string; message?: string };
        if (result.valid) {
          setStatus("valid");
          setBenefit(result.discount ?? "");
          setMessage(result.message ?? "Code valide !");
        } else {
          setStatus("invalid");
          setMessage(result.message ?? "Code invalide ou expiré.");
        }
      } catch { setStatus("idle"); }
    }, 600);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [value]);

  return (
    <div>
      <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">
        {t("insc.referralCode")}
      </label>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
          <i className="ri-gift-line text-gray-400 text-sm" />
        </div>
        <input
          type="text" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())}
          placeholder="Ex: IMMO2025"
          className={`w-full pl-10 pr-10 py-3 bg-white border rounded-lg text-sm font-mono text-[#0A2342] placeholder:text-gray-300 placeholder:font-sans focus:outline-none focus:ring-2 transition-all ${
            status === "valid" ? "border-emerald-400 focus:border-emerald-400 focus:ring-emerald-400/15" :
            status === "invalid" ? "border-red-300 focus:border-red-400 focus:ring-red-400/15" :
            "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/15"
          }`}
        />
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
          {status === "checking" && <i className="ri-loader-4-line animate-spin text-gray-400 text-sm" />}
          {status === "valid" && <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />}
          {status === "invalid" && <i className="ri-close-circle-line text-red-400 text-sm" />}
        </div>
      </div>
      {status === "valid" && (
        <div className="flex items-center gap-2 mt-1.5">
          <i className="ri-gift-2-line text-[#C9A227] text-xs" />
          <p className="text-xs text-emerald-600 font-semibold">{benefit} — {message}</p>
        </div>
      )}
      {status === "invalid" && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          <i className="ri-error-warning-line" /> {message}
        </p>
      )}
    </div>
  );
}

type Role = "acquereur" | "promoteur";

// ─── Acquéreur fields ───────────────────────────────────────────────────────
function AcquereurFields({
  prenom, setPrenom,
  nom, setNom,
  telephone, setTelephone,
  wilaya, setWilaya,
  budget, setBudget,
  typeBien, setTypeBien,
}: {
  prenom: string; setPrenom: (v: string) => void;
  nom: string; setNom: (v: string) => void;
  telephone: string; setTelephone: (v: string) => void;
  wilaya: string; setWilaya: (v: string) => void;
  budget: string; setBudget: (v: string) => void;
  typeBien: string; setTypeBien: (v: string) => void;
}) {
  const { t } = useTranslation();
  const wilayas = [
    "Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar",
    "Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger",
    "Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma",
    "Constantine","Médéa","Mostaganem","M\'Sila","Mascara","Ouargla","Oran","El Bayadh",
    "Illizi","Bordj Bou Arréridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued",
    "Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent",
    "Ghardaïa","Relizane","Timimoun","Bordj Badji Mokhtar","Ouled Djellal","Béni Abbès",
    "In Salah","In Guezzam","Touggourt","Djanet","El M\'Ghair","El Meniaa",
  ];

  const budgets = [
    t("insc.acq.budget1"), t("insc.acq.budget2"), t("insc.acq.budget3"),
    t("insc.acq.budget4"), t("insc.acq.budget5"), t("insc.acq.budget6"),
  ];

  const typesBien = [
    { value: "appartement", label: t("insc.acq.apartment"), icon: "ri-building-line" },
    { value: "villa", label: t("insc.acq.villa"), icon: "ri-home-4-line" },
    { value: "duplex", label: t("insc.acq.duplex"), icon: "ri-home-2-line" },
    { value: "studio", label: t("insc.acq.studio"), icon: "ri-hotel-line" },
    { value: "local", label: t("insc.acq.commercial"), icon: "ri-store-2-line" },
    { value: "terrain", label: t("insc.acq.land"), icon: "ri-landscape-line" },
  ];

  return (
    <>
      {/* Nom / Prénom */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.acq.firstName")} *</label>
          <input
            type="text" value={prenom} onChange={(e) => setPrenom(e.target.value)}
            placeholder={t("insc.acq.firstNamePh")}
            className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.acq.lastName")} *</label>
          <input
            type="text" value={nom} onChange={(e) => setNom(e.target.value)}
            placeholder={t("insc.acq.lastNamePh")}
            className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
      </div>

      {/* Téléphone */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.acq.phone")}</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
            <i className="ri-phone-line text-gray-400 text-sm" />
          </div>
          <input
            type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)}
            placeholder="0555 00 00 00"
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
      </div>

      {/* Wilaya */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.acq.wilaya")}</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center pointer-events-none">
            <i className="ri-map-pin-line text-gray-400 text-sm" />
          </div>
          <select
            value={wilaya} onChange={(e) => setWilaya(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all appearance-none cursor-pointer"
          >
            <option value="">{t("insc.acq.wilayaPh")}</option>
            {wilayas.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
            <i className="ri-arrow-down-s-line text-gray-400 text-sm" />
          </div>
        </div>
      </div>

      {/* Budget */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.acq.budget")}</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center pointer-events-none">
            <i className="ri-money-dollar-circle-line text-gray-400 text-sm" />
          </div>
          <select
            value={budget} onChange={(e) => setBudget(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all appearance-none cursor-pointer"
          >
            <option value="">{t("insc.acq.budgetPh")}</option>
            {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
            <i className="ri-arrow-down-s-line text-gray-400 text-sm" />
          </div>
        </div>
      </div>

      {/* Type de bien */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">{t("insc.acq.propertyType")}</label>
        <div className="grid grid-cols-3 gap-2">
          {typesBien.map((tb) => (
            <button
              key={tb.value} type="button"
              onClick={() => setTypeBien(typeBien === tb.value ? "" : tb.value)}
              className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                typeBien === tb.value
                  ? "border-[#C9A227] bg-[#C9A227]/8 text-[#0A2342]"
                  : "border-gray-200 bg-white text-gray-400 hover:border-gray-300"
              }`}
            >
              <div className="w-5 h-5 flex items-center justify-center">
                <i className={`${tb.icon} text-base ${typeBien === tb.value ? "text-[#C9A227]" : "text-gray-400"}`} />
              </div>
              {tb.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── Promoteur fields ────────────────────────────────────────────────────────
function PromoteurFields({
  prenom, setPrenom,
  nom, setNom,
  societe, setSociete,
  telephone, setTelephone,
  wilaya, setWilaya,
  nrc, setNrc,
  siteWeb, setSiteWeb,
  description, setDescription,
}: {
  prenom: string; setPrenom: (v: string) => void;
  nom: string; setNom: (v: string) => void;
  societe: string; setSociete: (v: string) => void;
  telephone: string; setTelephone: (v: string) => void;
  wilaya: string; setWilaya: (v: string) => void;
  nrc: string; setNrc: (v: string) => void;
  siteWeb: string; setSiteWeb: (v: string) => void;
  description: string; setDescription: (v: string) => void;
}) {
  const { t } = useTranslation();
  const wilayas = [
    "Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar",
    "Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger",
    "Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma",
    "Constantine","Médéa","Mostaganem","M\'Sila","Mascara","Ouargla","Oran","El Bayadh",
    "Illizi","Bordj Bou Arréridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued",
    "Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent",
    "Ghardaïa","Relizane",
  ];

  return (
    <>
      {/* Nom / Prénom */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.firstName")} *</label>
          <input
            type="text" value={prenom} onChange={(e) => setPrenom(e.target.value)}
            placeholder={t("insc.pro.firstNamePh")}
            className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.lastName")} *</label>
          <input
            type="text" value={nom} onChange={(e) => setNom(e.target.value)}
            placeholder={t("insc.pro.lastNamePh")}
            className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
      </div>

      {/* Société */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.company")} *</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
            <i className="ri-building-2-line text-gray-400 text-sm" />
          </div>
          <input
            type="text" value={societe} onChange={(e) => setSociete(e.target.value)}
            placeholder={t("insc.pro.companyPh")}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
      </div>

      {/* Téléphone + NRC */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.phone")} *</label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
              <i className="ri-phone-line text-gray-400 text-sm" />
            </div>
            <input
              type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)}
              placeholder="0555 00 00 00"
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.nrc")}</label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
              <i className="ri-file-list-3-line text-gray-400 text-sm" />
            </div>
            <input
              type="text" value={nrc} onChange={(e) => setNrc(e.target.value)}
              placeholder="16/00-XXXXXXX"
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Wilaya */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.wilaya")} *</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center pointer-events-none">
            <i className="ri-map-pin-line text-gray-400 text-sm" />
          </div>
          <select
            value={wilaya} onChange={(e) => setWilaya(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all appearance-none cursor-pointer"
          >
            <option value="">{t("insc.pro.wilayaPh")}</option>
            {wilayas.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
            <i className="ri-arrow-down-s-line text-gray-400 text-sm" />
          </div>
        </div>
      </div>

      {/* Site web */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.website")}</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
            <i className="ri-global-line text-gray-400 text-sm" />
          </div>
          <input
            type="url" value={siteWeb} onChange={(e) => setSiteWeb(e.target.value)}
            placeholder={t("insc.pro.websitePh")}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pro.description")}</label>
        <textarea
          value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder={t("insc.pro.descriptionPh")}
          rows={3}
          maxLength={500}
          className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all resize-none"
        />
        <p className="text-right text-xs text-gray-400 mt-1">{description.length}/500</p>
      </div>
    </>
  );
}

// ─── Password strength ───────────────────────────────────────────────────────
function PasswordStrength({ password }: { password: string }) {
  const { t } = useTranslation();
  const checks = [
    { label: t("insc.pwd.minChars"), ok: password.length >= 8 },
    { label: t("insc.pwd.uppercase"), ok: /[A-Z]/.test(password) },
    { label: t("insc.pwd.number"), ok: /[0-9]/.test(password) },
    { label: t("insc.pwd.symbol"), ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const colors = ["bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-emerald-400", "bg-emerald-500"];
  const labels = ["", t("insc.pwd.weak"), t("insc.pwd.medium"), t("insc.pwd.good"), t("insc.pwd.strong")];

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score] : "bg-gray-200"}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          {checks.map((c) => (
            <span key={c.label} className={`text-[10px] flex items-center gap-1 ${c.ok ? "text-emerald-600" : "text-gray-400"}`}>
              <i className={c.ok ? "ri-checkbox-circle-fill" : "ri-checkbox-blank-circle-line"} />
              {c.label}
            </span>
          ))}
        </div>
        {score > 0 && <span className={`text-[10px] font-semibold ${score >= 3 ? "text-emerald-600" : "text-orange-500"}`}>{labels[score]}</span>}
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function InscriptionPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp, isAuthenticated, role } = useAuth();

  const locationState = location.state as { role?: Role } | null;
  const [userRole, setUserRole] = useState<Role>(locationState?.role ?? "acquereur");

  useEffect(() => {
    if (locationState?.role) setUserRole(locationState.role);
  }, [locationState?.role]);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur", { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  // Common fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Acquéreur fields
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [budget, setBudget] = useState("");
  const [typeBien, setTypeBien] = useState("");

  // Promoteur fields
  const [societe, setSociete] = useState("");
  const [nrc, setNrc] = useState("");
  const [siteWeb, setSiteWeb] = useState("");
  const [description, setDescription] = useState("");

  // Promo / referral code
  const [promoCode, setPromoCode] = useState("");

  // NRC verification state
  const [nrcStatus, setNrcStatus] = useState<"idle" | "checking" | "valid" | "invalid" | "warning">("idle");
  const [nrcMessage, setNrcMessage] = useState("");
  const [nrcFormatted, setNrcFormatted] = useState("");
  const nrcDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced NRC verification
  useEffect(() => {
    if (!nrc || nrc.length < 5) {
      setNrcStatus("idle");
      setNrcMessage("");
      return;
    }
    if (nrcDebounceRef.current) clearTimeout(nrcDebounceRef.current);
    nrcDebounceRef.current = setTimeout(async () => {
      setNrcStatus("checking");
      try {
        const { data } = await nrcApi.verify(nrc, wilaya);
        const result = data as { valid: boolean; formatted?: string; message?: string; warnings?: string[] };
        if (result.valid) {
          setNrcFormatted(result.formatted ?? nrc);
          if (result.warnings && result.warnings.length > 0) {
            setNrcStatus("warning");
            setNrcMessage(result.warnings[0]);
          } else {
            setNrcStatus("valid");
            setNrcMessage(result.message ?? "");
          }
        } else {
          setNrcStatus("invalid");
          setNrcMessage(result.message ?? "");
        }
      } catch {
        setNrcStatus("idle");
      }
    }, 600);
    return () => { if (nrcDebounceRef.current) clearTimeout(nrcDebounceRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nrc, wilaya]);

  const handleRoleChange = (r: Role) => {
    setUserRole(r);
    setError("");
    setStep(1);
  };

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!prenom || !nom || !email) {
      setError(t("insc.error.fillAll"));
      return;
    }
    if (userRole === "promoteur" && !societe) {
      setError(t("insc.error.companyRequired"));
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!password || !confirmPassword) {
      setError(t("insc.error.fillAll"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("insc.error.passwordMatch"));
      return;
    }
    if (password.length < 8) {
      setError(t("insc.error.passwordLength"));
      return;
    }

    setLoading(true);
    const metadata: SignUpMeta = {
      prenom, nom, telephone, role: userRole, wilaya,
      ...(userRole === "acquereur" ? { budget, typeBien } : { societe, nrc: nrcFormatted || nrc, siteWeb, description }),
      ...(promoCode ? { promo_code: promoCode } : {}),
    };

    const { error: regError } = await signUp(email, password, metadata);
    setLoading(false);

    if (regError) {
      setError(regError);
      return;
    }

    // Redirect to email confirmation page
    navigate("/confirmation-email", {
      state: { email, role: userRole, prenom },
      replace: true,
    });
    return;
  };

  const confirmMatch = confirmPassword && password === confirmPassword;
  const confirmMismatch = confirmPassword && password !== confirmPassword;

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* ── Left panel ── */}
      <div
        className="hidden lg:flex lg:w-[42%] relative overflow-hidden transition-all duration-1000"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateX(0)" : "translateX(-24px)",
        }}
      >
        <img
          src={
            userRole === "promoteur"
              ? "https://readdy.ai/api/search-image?query=modern%20luxury%20real%20estate%20developer%20office%20Algeria%20Algiers%20professional%20business%20meeting%20architecture%20plans%20premium%20interior%20design%20warm%20golden%20light%20elegant&width=900&height=1100&seq=inscription-promoteur-bg&orientation=portrait"
              : "https://readdy.ai/api/search-image?query=happy%20young%20Algerian%20couple%20buying%20new%20apartment%20keys%20modern%20residential%20building%20bright%20sunny%20day%20warm%20tones%20family%20home%20dream%20property&width=900&height=1100&seq=inscription-acquereur-bg&orientation=portrait"
          }
          alt="Inscription ImmoPromDZ"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2342]/90 via-[#0A2342]/65 to-[#0A2342]/40" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
              alt="ImmoPromDZ"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <div>
            <div className={`inline-flex items-center gap-2 border px-4 py-1.5 rounded-full mb-6 ${
              userRole === "promoteur"
                ? "bg-[#C9A227]/20 border-[#C9A227]/30"
                : "bg-emerald-500/20 border-emerald-400/30"
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${userRole === "promoteur" ? "bg-[#C9A227]" : "bg-emerald-400"}`} />
              <span className={`text-xs font-semibold tracking-widest uppercase ${userRole === "promoteur" ? "text-[#C9A227]" : "text-emerald-400"}`}>
                {userRole === "promoteur" ? t("insc.spacePromoter") : t("insc.spaceBuyer")}
              </span>
            </div>

            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              {userRole === "promoteur" ? (
                <>{t("insc.promoTitle.promoter")}<br /><span className="text-[#C9A227]">{t("insc.promoTitle.promoter2")}</span><br />{t("insc.promoTitle.promoter3")}</>
              ) : (
                <>{t("insc.promoTitle.buyer")}<br /><span className="text-[#C9A227]">{t("insc.promoTitle.buyer2")}</span><br />{t("insc.promoTitle.buyer3")}</>
              )}
            </h2>

            <p className="text-white/60 text-sm leading-relaxed max-w-sm mb-8">
              {userRole === "promoteur" ? t("insc.promoDesc.promoter") : t("insc.promoDesc.buyer")}
            </p>

            {/* Benefits */}
            <div className="space-y-3">
              {(userRole === "promoteur" ? [
                { icon: "ri-bar-chart-2-line", text: t("insc.benefit.promoter1") },
                { icon: "ri-customer-service-2-line", text: t("insc.benefit.promoter2") },
                { icon: "ri-megaphone-line", text: t("insc.benefit.promoter3") },
                { icon: "ri-shield-check-line", text: t("insc.benefit.promoter4") },
              ] : [
                { icon: "ri-notification-3-line", text: t("insc.benefit.buyer1") },
                { icon: "ri-heart-line", text: t("insc.benefit.buyer2") },
                { icon: "ri-calculator-line", text: t("insc.benefit.buyer3") },
                { icon: "ri-message-3-line", text: t("insc.benefit.buyer4") },
              ]).map((b) => (
                <div key={b.text} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    userRole === "promoteur" ? "bg-[#C9A227]/20" : "bg-emerald-500/20"
                  }`}>
                    <i className={`${b.icon} text-sm ${userRole === "promoteur" ? "text-[#C9A227]" : "text-emerald-400"}`} />
                  </div>
                  <span className="text-sm text-white/80">{b.text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/30 text-xs">{t("insc.copyright")}</p>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col items-center justify-start px-6 py-10 bg-[#FAFAFA] overflow-y-auto">
        {/* Mobile logo */}
        <div className="lg:hidden mb-6 w-full">
          <Link to="/"><img src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png" alt="ImmoPromDZ" className="h-10 w-auto object-contain mx-auto" /></Link>
        </div>

        <div
          className="w-full max-w-lg transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(28px)",
          }}
        >
          {/* Header */}
          <div className="mb-6">
            <Link to="/login" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] mb-4 cursor-pointer transition-colors">
              <i className="ri-arrow-left-line" /> {t("insc.backToLogin")}
            </Link>
            <h1 className="text-2xl font-bold text-[#0A2342] mb-1">{t("insc.title")}</h1>
            <p className="text-sm text-gray-500">{t("insc.subtitle")}</p>
          </div>

          {/* Role selector */}
          <div className="flex gap-3 mb-6 p-1 bg-gray-100 rounded-xl">
            {(["acquereur", "promoteur"] as const).map((r) => (
              <button
                key={r} type="button" onClick={() => handleRoleChange(r)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 ${
                  userRole === r
                    ? "bg-white text-[#0A2342] shadow-sm"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className={r === "acquereur" ? "ri-user-line text-sm" : "ri-building-line text-sm"} />
                </div>
                {r === "acquereur" ? t("insc.roleBuyer") : t("insc.rolePromoter")}
              </button>
            ))}
          </div>

          {/* Role description badge */}
          <div className={`flex items-start gap-3 rounded-xl px-4 py-3 mb-6 border ${
            userRole === "promoteur"
              ? "bg-[#C9A227]/6 border-[#C9A227]/20"
              : "bg-emerald-50 border-emerald-200"
          }`}>
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              <i className={`text-base ${userRole === "promoteur" ? "ri-building-2-line text-[#C9A227]" : "ri-user-smile-line text-emerald-500"}`} />
            </div>
            <div>
              <p className={`text-xs font-semibold mb-0.5 ${userRole === "promoteur" ? "text-[#0A2342]" : "text-emerald-800"}`}>
                {userRole === "promoteur" ? t("insc.rolePromoterTitle") : t("insc.roleBuyerTitle")}
              </p>
              <p className={`text-xs ${userRole === "promoteur" ? "text-gray-500" : "text-emerald-700"}`}>
                {userRole === "promoteur" ? t("insc.rolePromoterDesc") : t("insc.roleBuyerDesc")}
              </p>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s
                    ? "bg-[#0A2342] text-white"
                    : step > s
                    ? "bg-[#C9A227] text-[#0A2342]"
                    : "bg-gray-200 text-gray-400"
                }`}>
                  {step > s ? <i className="ri-check-line text-xs" /> : s}
                </div>
                <span className={`text-xs font-medium ${step === s ? "text-[#0A2342]" : "text-gray-400"}`}>
                  {s === 1 ? t("insc.step1") : t("insc.step2")}
                </span>
                {s < 2 && <div className={`w-8 h-px ${step > s ? "bg-[#C9A227]" : "bg-gray-200"}`} />}
              </div>
            ))}
          </div>

          <>
              {/* ── STEP 1: Informations ── */}
              {step === 1 && (
                <form onSubmit={handleStep1} className="space-y-4">
                  {userRole === "acquereur" ? (
                    <AcquereurFields
                      prenom={prenom} setPrenom={setPrenom}
                      nom={nom} setNom={setNom}
                      telephone={telephone} setTelephone={setTelephone}
                      wilaya={wilaya} setWilaya={setWilaya}
                      budget={budget} setBudget={setBudget}
                      typeBien={typeBien} setTypeBien={setTypeBien}
                    />
                  ) : (
                    <>
                      <PromoteurFields
                        prenom={prenom} setPrenom={setPrenom}
                        nom={nom} setNom={setNom}
                        societe={societe} setSociete={setSociete}
                        telephone={telephone} setTelephone={setTelephone}
                        wilaya={wilaya} setWilaya={setWilaya}
                        nrc={nrc} setNrc={setNrc}
                        siteWeb={siteWeb} setSiteWeb={setSiteWeb}
                        description={description} setDescription={setDescription}
                      />
                      {nrcStatus !== "idle" && nrc.length >= 5 && (
                        <div className={`flex items-start gap-2.5 rounded-xl px-4 py-3 border ${
                          nrcStatus === "checking" ? "bg-gray-50 border-gray-200" :
                          nrcStatus === "valid" ? "bg-emerald-50 border-emerald-200" :
                          nrcStatus === "warning" ? "bg-amber-50 border-amber-200" :
                          "bg-red-50 border-red-100"
                        }`}>
                          <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                            {nrcStatus === "checking" && <i className="ri-loader-4-line animate-spin text-gray-400 text-sm" />}
                            {nrcStatus === "valid" && <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />}
                            {nrcStatus === "warning" && <i className="ri-alert-line text-amber-500 text-sm" />}
                            {nrcStatus === "invalid" && <i className="ri-close-circle-line text-red-500 text-sm" />}
                          </div>
                          <div>
                            {nrcStatus === "checking" && <p className="text-xs text-gray-500">{t("insc.pro.nrcChecking")}</p>}
                            {nrcStatus === "valid" && (
                              <>
                                <p className="text-xs font-semibold text-emerald-700">{t("insc.pro.nrcValid")}</p>
                                <p className="text-xs text-emerald-600">{nrcMessage}</p>
                              </>
                            )}
                            {nrcStatus === "warning" && (
                              <>
                                <p className="text-xs font-semibold text-amber-700">{t("insc.pro.nrcWarning")}</p>
                                <p className="text-xs text-amber-600">{nrcMessage}</p>
                              </>
                            )}
                            {nrcStatus === "invalid" && (
                              <>
                                <p className="text-xs font-semibold text-red-600">{t("insc.pro.nrcInvalid")}</p>
                                <p className="text-xs text-red-500">{nrcMessage}</p>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Promo / referral code */}
                  <PromoCodeField value={promoCode} onChange={setPromoCode} />

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Email *</label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                        <i className="ri-mail-line text-gray-400 text-sm" />
                      </div>
                      <input
                        type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="votre@email.com"
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
                      />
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

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] text-white font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    <span className="text-sm">{t("insc.continue")}</span>
                    <i className="ri-arrow-right-line text-base" />
                  </button>
                </form>
              )}

              {/* ── STEP 2: Sécurité ── */}
              {step === 2 && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <button
                    type="button" onClick={() => { setStep(1); setError(""); }}
                    className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0A2342] mb-2 cursor-pointer transition-colors"
                  >
                    <i className="ri-arrow-left-line" /> {t("insc.backToInfo")}
                  </button>

                  {/* Recap */}
                  <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 mb-2">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      userRole === "promoteur" ? "bg-[#C9A227]/20 text-[#C9A227]" : "bg-emerald-100 text-emerald-600"
                    }`}>
                      {prenom[0]?.toUpperCase()}{nom[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0A2342] truncate">{prenom} {nom}</p>
                      <p className="text-xs text-gray-400 truncate">{email}</p>
                    </div>
                    <span className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      userRole === "promoteur" ? "bg-[#C9A227]/15 text-[#C9A227]" : "bg-emerald-100 text-emerald-600"
                    }`}>
                      {userRole === "promoteur" ? t("insc.rolePromoterTitle") : t("insc.roleBuyerTitle")}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pwd.label")} *</label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                        <i className="ri-lock-line text-gray-400 text-sm" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password} onChange={(e) => setPassword(e.target.value)}
                        placeholder={t("insc.pwd.placeholder")}
                        className="w-full pl-10 pr-11 py-3 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
                      />
                      <button
                        type="button" onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
                      >
                        <i className={showPassword ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
                      </button>
                    </div>
                    <PasswordStrength password={password} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("insc.pwd.confirm")} *</label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                        <i className={`text-sm ${confirmMatch ? "ri-lock-unlock-line text-emerald-500" : confirmMismatch ? "ri-lock-2-line text-red-400" : "ri-lock-2-line text-gray-400"}`} />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t("insc.pwd.confirmPh")}
                        className={`w-full pl-10 pr-4 py-3 bg-white border rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:ring-2 transition-all ${
                          confirmMatch
                            ? "border-emerald-400 focus:border-emerald-400 focus:ring-emerald-400/15"
                            : confirmMismatch
                            ? "border-red-300 focus:border-red-400 focus:ring-red-400/15"
                            : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/15"
                        }`}
                      />
                      {confirmMatch && (
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                          <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />
                        </div>
                      )}
                    </div>
                    {confirmMismatch && (
                      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <i className="ri-error-warning-line" /> {t("insc.pwd.mismatch")}
                      </p>
                    )}
                  </div>

                  {/* CGU */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {t("insc.cgu")}{" "}
                      <a href="#" className="text-[#C9A227] hover:underline font-medium">{t("insc.cguLink")}</a>{" "}
                      {t("insc.cguAnd")}{" "}
                      <a href="#" className="text-[#C9A227] hover:underline font-medium">{t("insc.privacyLink")}</a>.
                    </p>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                      <div className="w-4 h-4 flex items-center justify-center shrink-0">
                        <i className="ri-error-warning-line text-red-500 text-sm" />
                      </div>
                      <p className="text-sm text-red-600 font-medium">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit" disabled={loading}
                    className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <><i className="ri-loader-4-line animate-spin text-base" /><span className="text-sm">{t("insc.creating")}</span></>
                    ) : (
                      <><i className="ri-user-add-line text-base" /><span className="text-sm">{t("insc.createAccount")}</span></>
                    )}
                  </button>
                </form>
              )}
          </>

          {/* Already have account */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">{t("insc.alreadyMember")}</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <Link
            to="/login"
            className="w-full py-3 border border-gray-200 bg-white hover:bg-gray-50 text-[#0A2342] text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <i className="ri-login-box-line text-base" />
            {t("insc.signIn")}
          </Link>
        </div>
      </div>
    </div>
  );
}
