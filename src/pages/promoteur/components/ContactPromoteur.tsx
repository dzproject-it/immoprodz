import { useState } from "react";

const SUJETS = [
  "Demande d'information sur un projet",
  "Demande de visite",
  "Demande de brochure",
  "Partenariat professionnel",
  "Demande de financement",
  "Réclamation",
  "Autre",
];

export default function ContactPromoteur({ nomPromoteur, email }: { nomPromoteur: string; email: string }) {
  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    sujet: SUJETS[0],
    message: "",
    budget: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSubmitted(true);
    }, 1200);
  };

  if (submitted) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-10 text-center">
        <div className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-100 mx-auto mb-4">
          <i className="ri-check-double-line text-2xl text-emerald-600" />
        </div>
        <h3 className="text-lg font-bold text-[#0A2342] dark:text-gray-100 mb-2">Message envoyé !</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          L&apos;équipe de <strong>{nomPromoteur}</strong> vous répondra dans les plus brefs délais à <strong>{form.email}</strong>.
        </p>
        <button
          onClick={() => { setSubmitted(false); setForm({ prenom: "", nom: "", email: "", telephone: "", sujet: SUJETS[0], message: "", budget: "" }); }}
          className="px-6 py-2.5 bg-[#0A2342] dark:bg-[#C9A227] text-white dark:text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        {/* Sidebar info */}
        <div className="lg:col-span-2 bg-[#0A2342] p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#C9A227]/20 border border-[#C9A227]/30 px-3 py-1.5 rounded-full mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
              <span className="text-xs font-bold text-[#C9A227] uppercase tracking-wider">Contact direct</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              Parlons de votre projet immobilier
            </h3>
            <p className="text-white/60 text-sm leading-relaxed mb-8">
              Notre équipe commerciale est disponible pour répondre à toutes vos questions et vous accompagner dans votre acquisition.
            </p>

            <div className="space-y-4">
              {[
                { icon: "ri-phone-line", label: "Téléphone", val: "+213 23 47 00 00" },
                { icon: "ri-smartphone-line", label: "Mobile / WhatsApp", val: "+213 550 000 000" },
                { icon: "ri-mail-line", label: "Email", val: email },
                { icon: "ri-time-line", label: "Horaires", val: "Lun–Sam : 9h–18h" },
                { icon: "ri-map-pin-2-line", label: "Adresse", val: "Hydra, Alger, Algérie" },
              ].map((item) => (
                <div key={item.icon} className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0 mt-0.5">
                    <i className={`${item.icon} text-[#C9A227] text-sm`} />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/40 uppercase tracking-wider font-semibold">{item.label}</p>
                    <p className="text-sm text-white/90 mt-0.5">{item.val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* WhatsApp CTA */}
          <a
            href="https://wa.me/213550000000?text=Bonjour%2C%20je%20souhaite%20obtenir%20des%20informations%20sur%20vos%20projets%20immobiliers."
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex items-center justify-center gap-2 px-5 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-whatsapp-line text-base" />
            Contacter sur WhatsApp
          </a>
        </div>

        {/* Form */}
        <div className="lg:col-span-3 p-8">
          <h4 className="text-base font-bold text-[#0A2342] dark:text-gray-100 mb-6">Formulaire de contact</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Prénom *</label>
                <input
                  type="text"
                  name="prenom"
                  value={form.prenom}
                  onChange={handleChange}
                  required
                  placeholder="Votre prénom"
                  className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Nom *</label>
                <input
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                  placeholder="Votre nom"
                  className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="votre@email.dz"
                  className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Téléphone</label>
                <input
                  type="tel"
                  name="telephone"
                  value={form.telephone}
                  onChange={handleChange}
                  placeholder="+213 5XX XXX XXX"
                  className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Objet *</label>
              <select
                name="sujet"
                value={form.sujet}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all cursor-pointer"
              >
                {SUJETS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Budget estimé</label>
              <select
                name="budget"
                value={form.budget}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all cursor-pointer"
              >
                <option value="">Sélectionner un budget</option>
                <option value="<15M">Moins de 15 millions DA</option>
                <option value="15-30M">15 à 30 millions DA</option>
                <option value="30-60M">30 à 60 millions DA</option>
                <option value=">60M">Plus de 60 millions DA</option>
                <option value="flexible">Budget flexible</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">Message *</label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows={4}
                maxLength={500}
                placeholder="Décrivez votre demande, le type de bien recherché, vos besoins spécifiques..."
                className="w-full px-4 py-2.5 bg-[#F5F5F5] dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-xl text-sm text-[#0A2342] dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all resize-none"
              />
              <p className="text-right text-[10px] text-gray-400 mt-1">{form.message.length}/500</p>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 text-sm"
            >
              {sending ? (
                <>
                  <i className="ri-loader-4-line animate-spin text-base" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <i className="ri-send-plane-line text-base" />
                  Envoyer le message
                </>
              )}
            </button>

            <p className="text-center text-[10px] text-gray-400">
              En envoyant ce formulaire, vous acceptez que {nomPromoteur} vous contacte pour répondre à votre demande.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
