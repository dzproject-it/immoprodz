import { useState } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";

const FORM_URL = "https://readdy.ai/api/form/d7jmgniue8m12f68gasg";

export default function Contact() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    sujet: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.message.length > 500) {
      setError(t("contact.error.tooLong"));
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const body = new URLSearchParams();
      Object.entries(formData).forEach(([k, v]) => body.append(k, v));
      const res = await fetch(FORM_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (res.ok) setSubmitted(true);
      else setError(t("contact.error.generic"));
    } catch {
      setError(t("contact.error.network"));
    } finally {
      setSubmitting(false);
    }
  };

  const infos = [
    { icon: "ri-map-pin-2-line", label: t("contact.info.address"), value: "123 Rue Didouche Mourad, Alger Centre, Wilaya d'Alger 16000", color: "text-[#C9A227]" },
    { icon: "ri-phone-line", label: t("contact.info.phone"), value: "+213 (0) 23 45 67 89", color: "text-[#C9A227]" },
    { icon: "ri-mail-line", label: t("contact.info.email"), value: "contact@immopromdz.dz", color: "text-[#C9A227]" },
    { icon: "ri-time-line", label: t("contact.info.hours"), value: "Dim – Jeu : 08h00 – 17h00\nSam : 09h00 – 13h00", color: "text-[#C9A227]" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative pt-20 h-64 md:h-80 overflow-hidden">
        <img
          src="https://readdy.ai/api/search-image?query=modern%20office%20building%20Algeria%20Algiers%20aerial%20view%20city%20center%20professional%20clean%20minimalist%20architecture%20blue%20sky&width=1600&height=500&seq=contact-hero&orientation=landscape"
          alt="Contact ImmoPromDZ"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-[#0A2342]/75" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4 animate-[fadeInUp_0.5s_ease]">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("contact.title")}</h1>
          <p className="text-white/80 text-base md:text-lg max-w-xl">{t("contact.subtitle")}</p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">

          {/* Info column */}
          <div className="lg:col-span-2 space-y-6 animate-[slideInLeft_0.4s_ease]">
            <div>
              <h2 className="text-2xl font-bold text-[#0A2342] mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("contact.ourCoords")}</h2>
              <div className="w-12 h-1 bg-[#C9A227] rounded-full mb-6" />
            </div>

            {infos.map((info) => (
              <div key={info.label} className="flex gap-4 items-start bg-white rounded-xl p-5 border border-gray-100">
                <div className="w-11 h-11 flex items-center justify-center rounded-full bg-[#0A2342]/8 shrink-0">
                  <i className={`${info.icon} text-xl ${info.color}`} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{info.label}</p>
                  <p className="text-sm font-medium text-[#0A2342] whitespace-pre-line">{info.value}</p>
                </div>
              </div>
            ))}

            {/* WhatsApp CTA */}
            <a
              href="https://wa.me/213555000000"
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 bg-green-500 hover:bg-green-600 transition-colors rounded-xl text-white font-semibold cursor-pointer"
            >
              <i className="ri-whatsapp-line text-2xl" />
              <span>{t("contact.whatsapp")}</span>
            </a>
          </div>

          {/* Form column */}
          <div className="lg:col-span-3 reveal">
            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-[#0A2342] mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("contact.sendMessage")}</h2>
              <div className="w-12 h-1 bg-[#C9A227] rounded-full mb-6" />

              {submitted ? (
                <div className="text-center py-14">
                  <div className="w-20 h-20 flex items-center justify-center rounded-full bg-green-100 mx-auto mb-4">
                    <i className="ri-check-line text-4xl text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0A2342] mb-2">{t("contact.success.title")}</h3>
                  <p className="text-gray-500 text-sm">{t("contact.success.desc")}</p>
                </div>
              ) : (
                <form data-readdy-form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t("contact.form.firstName")} *</label>
                      <input
                        type="text"
                        name="prenom"
                        required
                        value={formData.prenom}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#C9A227] focus:outline-none text-sm text-[#0A2342]"
                        placeholder={t("contact.form.firstNamePlaceholder")}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t("contact.form.lastName")} *</label>
                      <input
                        type="text"
                        name="nom"
                        required
                        value={formData.nom}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#C9A227] focus:outline-none text-sm text-[#0A2342]"
                        placeholder={t("contact.form.lastNamePlaceholder")}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t("contact.form.email")} *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#C9A227] focus:outline-none text-sm text-[#0A2342]"
                        placeholder="votre@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t("contact.form.phone")}</label>
                      <input
                        type="tel"
                        name="telephone"
                        value={formData.telephone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#C9A227] focus:outline-none text-sm text-[#0A2342]"
                        placeholder={t("contact.form.phonePlaceholder")}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t("contact.form.subject")} *</label>
                    <select
                      name="sujet"
                      required
                      value={formData.sujet}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#C9A227] focus:outline-none text-sm text-[#0A2342] cursor-pointer"
                    >
                      <option value="">{t("contact.form.selectSubject")}</option>
                      <option value="Demande d'information">{t("contact.subject.info")}</option>
                      <option value="Inscription promoteur">{t("contact.subject.inscription")}</option>
                      <option value="Support technique">{t("contact.subject.support")}</option>
                      <option value="Partenariat">{t("contact.subject.partnership")}</option>
                      <option value="Autre">{t("contact.subject.other")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      {t("contact.form.message")} * <span className="text-gray-400 font-normal normal-case">({formData.message.length}/500 {t("contact.form.charCount")})</span>
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      maxLength={500}
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#C9A227] focus:outline-none text-sm text-[#0A2342] resize-none"
                      placeholder={t("contact.form.messagePlaceholder")}
                    />
                  </div>
                  {error && <p className="text-red-500 text-sm">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting || formData.message.length > 500}
                    className="w-full py-4 bg-[#C9A227] hover:bg-[#b8911e] disabled:opacity-50 transition-colors rounded-lg text-[#0A2342] font-bold text-sm whitespace-nowrap cursor-pointer"
                  >
                    {submitting ? t("contact.form.submitting") : t("contact.form.submit")}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Google Maps */}
        <div className="mt-12 reveal">
          <h2 className="text-2xl font-bold text-[#0A2342] mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("contact.ourLocation")}</h2>
          <div className="w-12 h-1 bg-[#C9A227] rounded-full mb-6" />
          <div className="rounded-2xl overflow-hidden border border-gray-200 h-80">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3198.4!2d3.0588!3d36.7538!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128fb26977ea659f%3A0x7e4a2b0b6d7e3f5c!2sDidouche%20Mourad%2C%20Alger!5e0!3m2!1sfr!2sdz!4v1680000000000!5m2!1sfr!2sdz"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="ImmoPromDZ - Alger"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
