import { useState } from "react";
import { useTranslation } from "react-i18next";

interface FAQItem {
  id: string;
  question: string;
  reponse: string;
  categorie: "financement" | "processus" | "juridique" | "technique";
}

const FAQ_DATA: FAQItem[] = [
  {
    id: "f1",
    categorie: "financement",
    question: "Quelles sont les conditions pour bénéficier du dispositif CNL ?",
    reponse: "Le dispositif CNL (Caisse Nationale du Logement) est destiné aux personnes dont le revenu mensuel net ne dépasse pas 108 000 DA. Le taux d'intérêt est de 1% par an sur une durée allant jusqu'à 25 ans. Vous devez être primo-accédant, ne pas posséder d'autre logement en Algérie et résider dans la wilaya du bien convoité. L'apport minimum est de 10% du prix de vente.",
  },
  {
    id: "f2",
    categorie: "financement",
    question: "Comment fonctionne le financement LPA (Logement Promotionnel Aidé) ?",
    reponse: "Le LPA est un programme de financement à taux bonifiés de 3% destiné aux ménages à revenus intermédiaires (entre 108 000 et 216 000 DA/mois). L'État subventionne une partie des intérêts bancaires. L'acquéreur doit verser un apport de 10 à 20%, et la durée du prêt peut aller jusqu'à 30 ans. Les projets doivent obligatoirement être agréés LPA par le DLEP compétent.",
  },
  {
    id: "f3",
    categorie: "financement",
    question: "Puis-je combiner plusieurs dispositifs de financement ?",
    reponse: "Il n'est pas possible de cumuler CNL et LPA pour le même bien. En revanche, vous pouvez compléter un financement CNL ou LPA avec un crédit personnel ou familial pour couvrir l'apport initial. Certaines banques proposent également des prêts complémentaires à taux classiques pour financer la différence entre le montant accordé et le prix total du bien.",
  },
  {
    id: "f4",
    categorie: "processus",
    question: "Quelles sont les étapes pour réserver un appartement sur ImmoPromDZ ?",
    reponse: "Le processus est simple : 1) Choisissez le projet et le bien sur la plateforme, 2) Soumettez votre demande de réservation avec vos coordonnées, 3) Le promoteur vous contacte sous 24-48h pour valider la réservation, 4) Signature d'un contrat de réservation (promesse de vente) avec versement d'un dépôt de garantie (généralement 10%), 5) Constitution du dossier de financement, 6) Signature de l'acte de vente devant notaire.",
  },
  {
    id: "f5",
    categorie: "processus",
    question: "Combien de temps dure le processus d'achat immobilier en Algérie ?",
    reponse: "Le délai moyen est de 3 à 6 mois depuis la réservation jusqu'à la signature de l'acte notarié. Ce délai inclut la constitution du dossier de financement (4-6 semaines), l'instruction par la banque (2-4 semaines), l'obtention de l'accord de prêt (1-2 semaines), et la rédaction de l'acte notarié (2-4 semaines). Pour les projets en VEFA (vente sur plan), la livraison peut intervenir bien après la signature.",
  },
  {
    id: "f6",
    categorie: "juridique",
    question: "Qu'est-ce que la VEFA et quelles sont mes protections en tant qu'acquéreur ?",
    reponse: "La VEFA (Vente en l'État Futur d'Achèvement) vous permet d'acheter un bien avant sa construction. En Algérie, la loi protège les acquéreurs en VEFA : le promoteur doit disposer d'un permis de construire valide, fournir une garantie d'achèvement (bancaire ou assurance), respecter les délais contractuels, et vous transmettre régulièrement l'état d'avancement. En cas de retard injustifié dépassant 6 mois, vous pouvez demander la résiliation avec remboursement intégral.",
  },
  {
    id: "f7",
    categorie: "juridique",
    question: "Quels documents doit fournir le promoteur pour vendre légalement ?",
    reponse: "Tout promoteur légal doit disposer de : permis de construire délivré par la DUC locale, attestation de conformité du projet aux normes de construction, extrait du registre commercial en règle, numéro d'agrément DLEP pour les projets aidés (CNL/LPA), titre de propriété du terrain (acte notarié), et contrat de réservation conforme à la réglementation en vigueur. Vérifiez toujours ces documents avant de signer quoi que ce soit.",
  },
  {
    id: "f8",
    categorie: "technique",
    question: "Comment évaluer la qualité de construction d'un projet avant d'acheter ?",
    reponse: "Plusieurs indicateurs clés à vérifier : les matériaux utilisés (béton armé NF, isolation thermique, double vitrage), les certifications de conformité aux normes parasismiques algériennes (RPA), les labels de qualité du promoteur (historique des projets livrés, avis clients), les visites de chantier organisées, et les conditions de garantie décennale. Sur ImmoPromDZ, chaque fiche projet indique l'avancement réel avec photos datées pour plus de transparence.",
  },
];

const CATEGORIES = [
  { key: "toutes", labelKey: "home.faq.all", icon: "ri-question-answer-line" },
  { key: "financement", labelKey: "home.faq.financement", icon: "ri-bank-card-line" },
  { key: "processus", labelKey: "home.faq.processus", icon: "ri-flow-chart" },
  { key: "juridique", labelKey: "home.faq.juridique", icon: "ri-scales-3-line" },
  { key: "technique", labelKey: "home.faq.technique", icon: "ri-tools-line" },
];

export default function FAQSection() {
  const { t } = useTranslation();
  const [ouvert, setOuvert] = useState<string | null>("f1");
  const [categorie, setCategorie] = useState("toutes");

  const filtrees = FAQ_DATA.filter((f) => categorie === "toutes" || f.categorie === categorie);

  return (
    <section className="py-16 bg-white">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-block px-4 py-1.5 bg-[#C9A227]/10 text-[#C9A227] text-xs font-bold rounded-full uppercase tracking-wider mb-4">
            {t("home.faq.badge")}
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-[#0A2342] mb-3">
            {t("home.faq.heading")}
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            {t("home.faq.subtitle")}
          </p>
        </div>

        {/* Filtres catégories */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => { setCategorie(cat.key); setOuvert(null); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                categorie === cat.key
                  ? "bg-[#0A2342] text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <i className={cat.icon} />
              </div>
              {t(cat.labelKey)}
            </button>
          ))}
        </div>

        {/* Compteur */}
        <p className="text-xs text-gray-400 text-center mb-6">
          {filtrees.length} {t("home.faq.count")}
        </p>

        {/* Accordéon */}
        <div className="space-y-3">
          {filtrees.map((item) => {
            const isOpen = ouvert === item.id;
            const catInfo = CATEGORIES.find((c) => c.key === item.categorie);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all ${
                  isOpen ? "border-[#C9A227]/40 bg-[#FFFBF0]" : "border-gray-100 bg-white hover:border-gray-200"
                }`}
              >
                <button
                  onClick={() => setOuvert(isOpen ? null : item.id)}
                  className="w-full flex items-start gap-4 p-5 text-left cursor-pointer"
                >
                  <div className={`w-8 h-8 flex items-center justify-center rounded-xl shrink-0 mt-0.5 transition-colors ${
                    isOpen ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-400"
                  }`}>
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={catInfo?.icon || "ri-question-line"} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold text-sm md:text-base leading-snug transition-colors ${
                      isOpen ? "text-[#0A2342]" : "text-gray-700"
                    }`}>
                      {item.question}
                    </p>
                    {!isOpen && (
                      <span className="text-xs text-gray-400 mt-0.5 block capitalize">{item.categorie}</span>
                    )}
                  </div>
                  <div className={`w-6 h-6 flex items-center justify-center shrink-0 mt-0.5 transition-transform ${isOpen ? "rotate-180" : ""}`}>
                    <i className="ri-arrow-down-s-line text-gray-400" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5">
                    <div className="ml-12 text-sm text-gray-600 leading-relaxed border-l-2 border-[#C9A227]/40 pl-4">
                      {item.reponse}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-10 text-center bg-[#0A2342]/5 rounded-2xl p-6">
          <p className="text-sm text-gray-600 mb-4">
            {t("home.faq.notFound")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/financement"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer text-sm whitespace-nowrap"
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-calculator-line" />
              </div>
              {t("home.faq.simulate")}
            </a>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0A2342]/20 text-[#0A2342] font-semibold rounded-xl hover:bg-white transition-colors cursor-pointer text-sm whitespace-nowrap"
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-chat-3-line" />
              </div>
              {t("home.faq.contactAdvisor")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
