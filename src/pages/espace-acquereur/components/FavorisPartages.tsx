import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { projets } from "@/mocks/projets";

const STORAGE_KEY = "immopromdz_favoris_partages";

interface ListePartagee {
  id: string;
  nom: string;
  description: string;
  projetIds: string[];
  dateCreation: string;
  vues: number;
  lienPublic: string;
  actif: boolean;
}

function formatDZD(n: number): string {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

function getListes(): ListePartagee[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveListes(l: ListePartagee[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(l));
}

function generateSlug(nom: string): string {
  return nom.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Math.random().toString(36).slice(2, 7);
}

export default function FavorisPartages() {
  const { favoris } = useFavoris();
  const projetsFavoris = projets.filter((p) => favoris.includes(p.id));

  const [listes, setListes] = useState<ListePartagee[]>(getListes);
  const [showCreate, setShowCreate] = useState(false);
  const [showShare, setShowShare] = useState<ListePartagee | null>(null);
  const [form, setForm] = useState({ nom: "", description: "", projetIds: [] as string[] });
  const [emailShare, setEmailShare] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"mes-listes" | "favoris">("mes-listes");

  useEffect(() => { saveListes(listes); }, [listes]);

  const handleCreate = () => {
    if (!form.nom || form.projetIds.length === 0) return;
    const slug = generateSlug(form.nom);
    const newListe: ListePartagee = {
      id: `l${Date.now()}`,
      nom: form.nom,
      description: form.description,
      projetIds: form.projetIds,
      dateCreation: new Date().toISOString().split("T")[0],
      vues: 0,
      lienPublic: `https://immopromdz.dz/favoris/${slug}`,
      actif: true,
    };
    setListes((prev) => [newListe, ...prev]);
    setForm({ nom: "", description: "", projetIds: [] });
    setShowCreate(false);
  };

  const toggleProjet = (id: string) => {
    setForm((prev) => ({
      ...prev,
      projetIds: prev.projetIds.includes(id)
        ? prev.projetIds.filter((p) => p !== id)
        : [...prev.projetIds, id],
    }));
  };

  const handleCopy = (lien: string) => {
    navigator.clipboard.writeText(lien).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmailShare = () => {
    if (!emailShare) return;
    setEmailSent(true);
    setTimeout(() => { setEmailSent(false); setEmailShare(""); }, 2500);
  };

  const deleteListe = (id: string) => {
    setListes((prev) => prev.filter((l) => l.id !== id));
  };

  const toggleActif = (id: string) => {
    setListes((prev) => prev.map((l) => l.id === id ? { ...l, actif: !l.actif } : l));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-sm font-bold text-[#0A2342]">Favoris partagés</h3>
          <p className="text-xs text-gray-400 mt-0.5">Créez des listes de projets et partagez-les par lien ou email</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-add-line" /> Nouvelle liste
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-50 rounded-xl p-1 w-fit">
        {[
          { key: "mes-listes", label: "Mes listes", icon: "ri-list-check-2", count: listes.length },
          { key: "favoris", label: "Mes favoris", icon: "ri-heart-line", count: projetsFavoris.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${activeTab === tab.key ? "bg-white text-[#0A2342] shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
          >
            <i className={tab.icon} />
            {tab.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab.key ? "bg-[#0A2342]/10 text-[#0A2342]" : "bg-gray-200 text-gray-400"}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Mes listes */}
      {activeTab === "mes-listes" && (
        <div className="space-y-4">
          {listes.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-[#C9A227]/10 rounded-2xl">
                <i className="ri-share-forward-line text-[#C9A227] text-3xl" />
              </div>
              <p className="text-sm font-semibold text-gray-400 mb-1">Aucune liste partagée</p>
              <p className="text-xs text-gray-300 mb-5">Créez votre première liste pour partager vos projets favoris</p>
              <button
                onClick={() => setShowCreate(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap"
              >
                <i className="ri-add-line" /> Créer une liste
              </button>
            </div>
          )}

          {listes.map((liste) => {
            const projetsListe = projets.filter((p) => liste.projetIds.includes(p.id));
            return (
              <div key={liste.id} className={`bg-white rounded-2xl border p-5 ${liste.actif ? "border-gray-100" : "border-dashed border-gray-200 opacity-60"}`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="text-sm font-bold text-[#0A2342]">{liste.nom}</h4>
                      {liste.actif ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          Public
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Privé</span>
                      )}
                      <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                        <i className="ri-eye-line mr-0.5" />{liste.vues} vues
                      </span>
                    </div>
                    {liste.description && <p className="text-xs text-gray-400 mb-2">{liste.description}</p>}

                    {/* Aperçu projets */}
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {projetsListe.slice(0, 3).map((p) => (
                        <div key={p.id} className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2 py-1">
                          <div className="w-5 h-5 rounded overflow-hidden shrink-0">
                            <img src={p.image} alt={p.nom} className="w-full h-full object-cover" />
                          </div>
                          <span className="text-[10px] font-medium text-[#0A2342] truncate max-w-20">{p.nom}</span>
                        </div>
                      ))}
                      {projetsListe.length > 3 && (
                        <span className="text-[10px] text-gray-400">+{projetsListe.length - 3} autres</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-[10px] text-gray-400">
                      <span><i className="ri-building-2-line mr-0.5" />{liste.projetIds.length} projet{liste.projetIds.length > 1 ? "s" : ""}</span>
                      <span><i className="ri-calendar-line mr-0.5" />Créée le {liste.dateCreation}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => toggleActif(liste.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${liste.actif ? "bg-gray-100 text-gray-500 hover:bg-gray-200" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}
                    >
                      {liste.actif ? "Rendre privé" : "Rendre public"}
                    </button>
                    <button
                      onClick={() => setShowShare(liste)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-share-forward-line" /> Partager
                    </button>
                    <button
                      onClick={() => deleteListe(liste.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 transition-colors cursor-pointer"
                    >
                      <i className="ri-delete-bin-line text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mes favoris */}
      {activeTab === "favoris" && (
        <div className="space-y-3">
          {projetsFavoris.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <i className="ri-heart-line text-gray-200 text-4xl" />
              <p className="text-sm text-gray-400 mt-2">Aucun favori pour l&apos;instant</p>
              <Link to="/promotions" className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-xs cursor-pointer whitespace-nowrap">
                Explorer les projets
              </Link>
            </div>
          )}
          {projetsFavoris.map((p) => (
            <div key={p.id} className="flex items-center gap-4 bg-white rounded-xl border border-gray-100 p-3">
              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0A2342] truncate">{p.nom}</p>
                <p className="text-xs text-gray-400">{p.commune}, {p.wilaya}</p>
                <p className="text-xs font-semibold text-[#C9A227]">{formatDZD(p.prixMin)} – {formatDZD(p.prixMax)}</p>
              </div>
              <Link to={`/projet/${p.id}`} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] transition-colors cursor-pointer">
                <i className="ri-eye-line text-sm" />
              </Link>
            </div>
          ))}
          {projetsFavoris.length > 0 && (
            <button
              onClick={() => { setForm((p) => ({ ...p, projetIds: favoris })); setShowCreate(true); }}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-[#C9A227]/40 hover:border-[#C9A227] text-[#C9A227] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <i className="ri-share-forward-line" /> Partager tous mes favoris
            </button>
          )}
        </div>
      )}

      {/* Modal création */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h3 className="text-base font-bold text-[#0A2342]">Créer une liste partagée</h3>
              <button onClick={() => setShowCreate(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Nom de la liste *</label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm((p) => ({ ...p, nom: e.target.value }))}
                  placeholder="Ex: Appartements Alger pour ma famille"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Description (optionnel)</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Décrivez votre sélection..."
                  rows={2}
                  maxLength={200}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                  Sélectionner les projets *
                  <span className="ml-1 text-[#C9A227] font-normal normal-case">({form.projetIds.length} sélectionné{form.projetIds.length > 1 ? "s" : ""})</span>
                </label>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {projets.map((p) => {
                    const selected = form.projetIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        onClick={() => toggleProjet(p.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer text-left ${selected ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-200 hover:border-gray-300"}`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                          <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${selected ? "text-[#0A2342]" : "text-gray-600"}`}>{p.nom}</p>
                          <p className="text-xs text-gray-400">{p.commune}, {p.wilaya} · {formatDZD(p.prixMin)}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-[#C9A227] bg-[#C9A227]" : "border-gray-300"}`}>
                          {selected && <i className="ri-check-line text-white text-xs" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-gray-100 sticky bottom-0 bg-white">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 cursor-pointer whitespace-nowrap">
                Annuler
              </button>
              <button
                onClick={handleCreate}
                disabled={!form.nom || form.projetIds.length === 0}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap transition-colors disabled:opacity-40"
              >
                <i className="ri-share-forward-line" /> Créer et partager
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal partage */}
      {showShare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-[#0A2342]">Partager la liste</h3>
                <p className="text-xs text-gray-400 mt-0.5">{showShare.nom}</p>
              </div>
              <button onClick={() => { setShowShare(null); setEmailSent(false); setCopied(false); }} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Lien public */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Lien public</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-600 truncate font-mono">
                    {showShare.lienPublic}
                  </div>
                  <button
                    onClick={() => handleCopy(showShare.lienPublic)}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${copied ? "bg-emerald-500 text-white" : "bg-[#0A2342] hover:bg-[#0d2d54] text-white"}`}
                  >
                    <i className={copied ? "ri-check-line" : "ri-file-copy-line"} />
                    {copied ? "Copié !" : "Copier"}
                  </button>
                </div>
              </div>

              {/* Partage réseaux */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Partager via</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { icon: "ri-whatsapp-line", label: "WhatsApp", color: "bg-green-500", href: `https://wa.me/?text=${encodeURIComponent("Découvrez ma sélection de projets immobiliers : " + showShare.lienPublic)}` },
                    { icon: "ri-facebook-line", label: "Facebook", color: "bg-[#1877F2]", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(showShare.lienPublic)}` },
                    { icon: "ri-telegram-line", label: "Telegram", color: "bg-[#0088cc]", href: `https://t.me/share/url?url=${encodeURIComponent(showShare.lienPublic)}&text=${encodeURIComponent("Ma sélection de projets immobiliers")}` },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex flex-col items-center gap-1.5 py-3 rounded-xl ${s.color} text-white text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90`}
                    >
                      <i className={`${s.icon} text-lg`} />
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>

              {/* Partage email */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Envoyer par email</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <i className="ri-mail-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                    <input
                      type="email"
                      name="email"
                      value={emailShare}
                      onChange={(e) => setEmailShare(e.target.value)}
                      placeholder="destinataire@email.dz"
                      className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                    />
                  </div>
                  <button
                    onClick={handleEmailShare}
                    disabled={!emailShare || emailSent}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${emailSent ? "bg-emerald-500 text-white" : "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"} disabled:opacity-40`}
                  >
                    <i className={emailSent ? "ri-check-line" : "ri-send-plane-line"} />
                    {emailSent ? "Envoyé !" : "Envoyer"}
                  </button>
                </div>
                {emailSent && (
                  <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                    <i className="ri-check-double-line" /> Email envoyé avec succès à {emailShare}
                  </p>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-500">
                <span><i className="ri-eye-line mr-1" />{showShare.vues} vues</span>
                <span><i className="ri-building-2-line mr-1" />{showShare.projetIds.length} projets</span>
                <span><i className="ri-calendar-line mr-1" />Créée le {showShare.dateCreation}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
