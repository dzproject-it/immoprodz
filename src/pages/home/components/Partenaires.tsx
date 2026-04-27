import { useTranslation } from "react-i18next";
import { partenaires } from "@/mocks/projets";

export default function Partenaires() {
  const { t } = useTranslation();

  return (
    <section className="bg-[#F5F5F5] py-14">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <p className="text-center text-gray-400 text-sm uppercase tracking-widest mb-10">
          {t("home.partners.title")}
        </p>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
          {partenaires.map((p) => (
            <div
              key={p.nom}
              className="bg-white rounded-xl p-5 flex flex-col items-center justify-center gap-3 hover:border-[#C9A227] border border-transparent transition-all cursor-pointer"
            >
              <div className="w-10 h-10 flex items-center justify-center">
                <i className={`${p.logo} text-[#0A2342] text-3xl`} />
              </div>
              <span className="text-xs text-gray-500 text-center font-medium leading-tight">{p.nom}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
