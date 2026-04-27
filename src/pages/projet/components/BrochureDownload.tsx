import { useState, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/useToast";

interface BrochureDownloadProps {
  nomProjet: string;
}

type FormState = "idle" | "loading" | "success" | "error";

export default function BrochureDownload({ nomProjet }: BrochureDownloadProps) {
  const { t } = useTranslation();
  const [formState, setFormState] = useState<FormState>("idle");
  const [email, setEmail] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !nom) {
      setErrorMsg(t("projet.contact.nom") + " / " + t("projet.contact.email"));
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg(t("projet.contact.email"));
      return;
    }

    setErrorMsg("");
    setFormState("loading");

    const body = new URLSearchParams({
      nom,
      email,
      telephone,
      projet: nomProjet,
      demande: t("projet.brochure.title"),
    });

    try {
      await fetch("https://readdy.ai/api/form/d7jp0jtqu16o0casjol0", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      setFormState("success");
      toast(t("projet.brochure.successTitle"), "success", 4000);
    } catch {
      setFormState("error");
    }
  };

  const BROCHURE_ITEMS = [
    { icon: "ri-layout-2-line", key: "projet.brochure.item.plans" },
    { icon: "ri-price-tag-2-line", key: "projet.brochure.item.prices" },
    { icon: "ri-tools-line", key: "projet.brochure.item.specs" },
    { icon: "ri-map-pin-2-line", key: "projet.brochure.item.map" },
  ];

  return (
    <div className="bg-gradient-to-br from-[#0A2342] to-[#0d2d54] rounded-2xl p-6 text-white">
      {/* Header */}
      <div className="flex items-start gap-4 mb-5">
        <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
          <i className="ri-file-download-line text-[#C9A227] text-2xl" />
        </div>
        <div>
          <h3 className="font-bold text-white text-base leading-tight">{t("projet.brochure.title")}</h3>
          <p className="text-white/60 text-xs mt-1">{t("projet.brochure.subtitle")}</p>
        </div>
      </div>

      <div className="space-y-2 mb-5">
        {BROCHURE_ITEMS.map((item) => (
          <div key={item.key} className="flex items-center gap-2.5">
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <i className={`${item.icon} text-[#C9A227] text-sm`} />
            </div>
            <span className="text-white/70 text-xs">{t(item.key as any)}</span>
          </div>
        ))}
      </div>

      {formState === "success" ? (
        <div className="text-center py-6">
          <div className="w-14 h-14 flex items-center justify-center rounded-full bg-emerald-500/20 mx-auto mb-3">
            <i className="ri-check-double-line text-emerald-400 text-2xl" />
          </div>
          <p className="text-white font-bold text-base mb-1">{t("projet.brochure.successTitle")}</p>
          <p className="text-white/60 text-xs leading-relaxed">
            {t("projet.brochure.successDesc")} <strong className="text-[#C9A227]">{email}</strong>
          </p>
          <button
            onClick={() => { setFormState("idle"); setEmail(""); setNom(""); setTelephone(""); }}
            className="mt-4 text-xs text-[#C9A227] hover:underline cursor-pointer"
          >
            {t("projet.brochure.another")}
          </button>
        </div>
      ) : (
        <form data-readdy-form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5">
              {t("projet.brochure.nom")} <span className="text-[#C9A227]">*</span>
            </label>
            <input
              type="text"
              name="nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder={t("projet.brochure.nom")}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm placeholder-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5">
              {t("projet.brochure.email")} <span className="text-[#C9A227]">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm placeholder-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5">
              {t("projet.brochure.telephone")} <span className="text-white/30 font-normal">{t("projet.brochure.optional")}</span>
            </label>
            <input
              type="tel"
              name="telephone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="+213 550 000 000"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm placeholder-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
            />
          </div>

          {errorMsg && (
            <p className="text-red-400 text-xs flex items-center gap-1.5">
              <i className="ri-error-warning-line" />
              {errorMsg}
            </p>
          )}

          {formState === "error" && (
            <p className="text-red-400 text-xs flex items-center gap-1.5">
              <i className="ri-error-warning-line" />
              {t("projet.brochure.another")}
            </p>
          )}

          <button
            type="submit"
            disabled={formState === "loading"}
            className="w-full py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {formState === "loading" ? (
              <><i className="ri-loader-4-line animate-spin" /> {t("projet.brochure.sending")}</>
            ) : (
              <><i className="ri-download-2-line" /> {t("projet.brochure.submit")}</>
            )}
          </button>

          <p className="text-white/30 text-[10px] text-center leading-relaxed">{t("projet.brochure.privacy")}</p>
        </form>
      )}
    </div>
  );
}
