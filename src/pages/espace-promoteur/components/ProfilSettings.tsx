import { useState } from "react";

interface ProfilData {
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  wilaya: string;
  rc: string;
  nif: string;
  nis: string;
  siteWeb: string;
  description: string;
}

const initialData: ProfilData = {
  nom: "Groupe IMMOTEC",
  email: "promoteur@immotec.dz",
  telephone: "+213 550 123 456",
  adresse: "12 Rue Hassiba Ben Bouali, Alger Centre",
  wilaya: "Alger",
  rc: "16/00-0123456B19",
  nif: "001216001234567",
  nis: "001216001234567",
  siteWeb: "www.immotec.dz",
  description: "Groupe IMMOTEC est un promoteur immobilier agréé opérant à l\'échelle nationale depuis 2010. Spécialisé dans la construction de résidences haut standing, logements promotionnels et lotissements à travers les grandes wilayas d\'Algérie.",
};

export default function ProfilSettings() {
  const [tab, setTab] = useState<"profil" | "securite">("profil");
  const [data, setData] = useState<ProfilData>(initialData);
  const [saved, setSaved] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);

  // Sécurité
  const [pwForm, setPwForm] = useState({ actuel: "", nouveau: "", confirmer: "" });
  const [pwSaved, setPwSaved] = useState(false);
  const [pwError, setPwError] = useState("");

  const handleChange = (field: keyof ProfilData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePwSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (!pwForm.actuel) { setPwError("Veuillez saisir votre mot de passe actuel."); return; }
    if (pwForm.nouveau.length < 8) { setPwError("Le nouveau mot de passe doit contenir au moins 8 caractères."); return; }
    if (pwForm.nouveau !== pwForm.confirmer) { setPwError("Les deux mots de passe ne correspondent pas."); return; }
    setPwSaved(true);
    setPwForm({ actuel: "", nouveau: "", confirmer: "" });
    setTimeout(() => setPwSaved(false), 3000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setAvatar(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const tabs = [
    { id: "profil" as const, label: "Informations du profil", icon: "ri-user-settings-line" },
    { id: "securite" as const, label: "Sécurité & mot de passe", icon: "ri-shield-keyhole-line" },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
          Paramètres du profil
        </h2>
        <p className="text-gray-500 text-sm mt-1">Gérez vos informations personnelles et la sécurité de votre compte</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white border border-gray-100 rounded-xl p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? "bg-[#0A2342] text-white"
                : "text-gray-500 hover:text-[#0A2342] hover:bg-gray-50"
            }`}
          >
            <i className={`${t.icon} text-sm`} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === "profil" && (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-[#0A2342] mb-4">Photo de profil</h3>
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-[#C9A227] flex items-center justify-center overflow-hidden">
                  {avatar ? (
                    <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <i className="ri-user-3-line text-white text-3xl" />
                  )}
                </div>
                <label
                  htmlFor="avatar-upload"
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0A2342] border-2 border-white flex items-center justify-center cursor-pointer hover:bg-[#C9A227] transition-colors"
                >
                  <i className="ri-camera-line text-white text-xs" />
                </label>
                <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0A2342]">{data.nom}</p>
                <p className="text-xs text-gray-400 mt-0.5">{data.email}</p>
                <p className="text-xs text-gray-400 mt-2">JPG, PNG. Max 2 MB.</p>
              </div>
            </div>
          </div>

          {/* Infos générales */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#0A2342]">Informations générales</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Nom du promoteur / société</label>
                <input
                  type="text"
                  value={data.nom}
                  onChange={(e) => handleChange("nom", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Adresse e-mail</label>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Téléphone</label>
                <input
                  type="tel"
                  value={data.telephone}
                  onChange={(e) => handleChange("telephone", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Site web</label>
                <input
                  type="text"
                  value={data.siteWeb}
                  onChange={(e) => handleChange("siteWeb", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Adresse du siège</label>
                <input
                  type="text"
                  value={data.adresse}
                  onChange={(e) => handleChange("adresse", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Wilaya</label>
                <input
                  type="text"
                  value={data.wilaya}
                  onChange={(e) => handleChange("wilaya", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Description de la société</label>
              <textarea
                value={data.description}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={3}
                maxLength={500}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors resize-none"
              />
              <p className="text-xs text-gray-400 text-right mt-1">{data.description.length}/500</p>
            </div>
          </div>

          {/* Mentions légales */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#0A2342]">Mentions légales algériennes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Registre de commerce (RC)</label>
                <input
                  type="text"
                  value={data.rc}
                  onChange={(e) => handleChange("rc", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                  placeholder="Ex : 16/00-0123456B19"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">NIF</label>
                <input
                  type="text"
                  value={data.nif}
                  onChange={(e) => handleChange("nif", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                  placeholder="15 chiffres"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">NIS</label>
                <input
                  type="text"
                  value={data.nis}
                  onChange={(e) => handleChange("nis", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                  placeholder="15 chiffres"
                />
              </div>
            </div>
            <div className="flex items-start gap-2 bg-[#0A2342]/[0.03] rounded-lg px-4 py-3 mt-2">
              <i className="ri-information-line text-[#C9A227] text-sm mt-0.5 shrink-0" />
              <p className="text-xs text-gray-500">
                Ces informations seront affichées sur vos fiches projets publiques conformément à la réglementation algérienne sur la promotion immobilière.
              </p>
            </div>
          </div>

          {/* Save */}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#0A2342] text-white text-sm font-semibold hover:bg-[#0A2342]/90 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-save-line" />
              <span>Enregistrer les modifications</span>
            </button>
            {saved && (
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium animate-fade-in">
                <i className="ri-checkbox-circle-line" />
                <span>Modifications enregistrées !</span>
              </div>
            )}
          </div>
        </form>
      )}

      {tab === "securite" && (
        <form onSubmit={handlePwSave} className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#0A2342]">Changer le mot de passe</h3>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Mot de passe actuel</label>
              <div className="relative">
                <input
                  type="password"
                  value={pwForm.actuel}
                  onChange={(e) => setPwForm((p) => ({ ...p, actuel: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors pr-10"
                  placeholder="••••••••"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                  <i className="ri-lock-line text-gray-400 text-sm" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Nouveau mot de passe</label>
              <input
                type="password"
                value={pwForm.nouveau}
                onChange={(e) => setPwForm((p) => ({ ...p, nouveau: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors"
                placeholder="••••••••"
              />
              {pwForm.nouveau && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          pwForm.nouveau.length >= i * 3
                            ? pwForm.nouveau.length >= 12
                              ? "bg-emerald-500"
                              : pwForm.nouveau.length >= 8
                              ? "bg-[#C9A227]"
                              : "bg-red-400"
                            : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {pwForm.nouveau.length < 8 ? "Faible" : pwForm.nouveau.length < 12 ? "Moyen" : "Fort"}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Confirmer le nouveau mot de passe</label>
              <input
                type="password"
                value={pwForm.confirmer}
                onChange={(e) => setPwForm((p) => ({ ...p, confirmer: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] transition-colors ${
                  pwForm.confirmer && pwForm.confirmer !== pwForm.nouveau
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200"
                }`}
                placeholder="••••••••"
              />
              {pwForm.confirmer && pwForm.confirmer !== pwForm.nouveau && (
                <p className="text-xs text-red-500 mt-1">Les mots de passe ne correspondent pas.</p>
              )}
            </div>

            {pwError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                <i className="ri-error-warning-line text-red-500 text-sm" />
                <p className="text-sm text-red-600">{pwError}</p>
              </div>
            )}
          </div>

          {/* Sessions actives */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-[#0A2342]">Sessions actives</h3>
            {[
              { device: "Chrome – Windows 11", lieu: "Alger, Algérie", date: "Aujourd\'hui, 14:32", actif: true },
              { device: "Safari – iPhone 14", lieu: "Alger, Algérie", date: "Hier, 09:15", actif: false },
            ].map((s) => (
              <div key={s.device} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0A2342]/[0.06] flex items-center justify-center shrink-0">
                    <i className={`${s.device.includes("iPhone") ? "ri-smartphone-line" : "ri-computer-line"} text-[#0A2342] text-sm`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#0A2342]">{s.device}</p>
                    <p className="text-xs text-gray-400">{s.lieu} · {s.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {s.actif && (
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium">Session actuelle</span>
                  )}
                  {!s.actif && (
                    <button type="button" className="text-xs text-red-500 hover:text-red-700 cursor-pointer whitespace-nowrap">Révoquer</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#0A2342] text-white text-sm font-semibold hover:bg-[#0A2342]/90 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-shield-check-line" />
              <span>Mettre à jour le mot de passe</span>
            </button>
            {pwSaved && (
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
                <i className="ri-checkbox-circle-line" />
                <span>Mot de passe mis à jour !</span>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
