import { useState } from "react";
import { projets } from "@/mocks/projets";

interface Contact {
  id: string;
  nom: string;
  email: string;
  role: "conjoint" | "conseiller" | "famille" | "autre";
  avatar: string;
  datePartage?: string;
  projetsPartages: string[];
  statut: "actif" | "en_attente" | "expire";
  permissions: ("voir" | "commenter" | "comparer")[];
}

const CONTACTS_MOCK: Contact[] = [
  {
    id: "c1",
    nom: "Samira Hadj",
    email: "samira.hadj@exemple.dz",
    role: "conjoint",
    avatar: "SH",
    datePartage: "2026-04-20",
    projetsPartages: ["1", "6", "3"],
    statut: "actif",
    permissions: ["voir", "commenter", "comparer"],
  },
  {
    id: "c2",
    nom: "Me. Karim Zeghib",
    email: "k.zeghib.notaire@barreau-alger.dz",
    role: "conseiller",
    avatar: "KZ",
    datePartage: "2026-04-18",
    projetsPartages: ["1"],
    statut: "actif",
    permissions: ["voir", "commenter"],
  },
  {
    id: "c3",
    nom: "Rachid Benali",
    email: "rachid.benali@famille.dz",
    role: "famille",
    avatar: "RB",
    datePartage: "2026-04-15",
    projetsPartages: ["6"],
    statut: "en_attente",
    permissions: ["voir"],
  },
];

const ROLE_LABELS: Record<Contact["role"], { label: string; icon: string; color: string; bg: string }> = {
  conjoint: { label: "Conjoint(e)", icon: "ri-heart-line", color: "text-rose-600", bg: "bg-rose-50" },
  conseiller: { label: "Conseiller", icon: "ri-user-star-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
  famille: { label: "Famille", icon: "ri-group-line", color: "text-emerald-600", bg: "bg-emerald-50" },
  autre: { label: "Autre", icon: "ri-user-line", color: "text-gray-500", bg: "bg-gray-100" },
};

const STATUT_LABELS: Record<Contact["statut"], { label: string; color: string; bg: string }> = {
  actif: { label: "Actif", color: "text-emerald-700", bg: "bg-emerald-100" },
  en_attente: { label: "En attente", color: "text-amber-700", bg: "bg-amber-100" },
  expire: { label: "Expiré", color: "text-gray-500", bg: "bg-gray-100" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-DZ", { day: "numeric", month: "short", year: "numeric" });
}

export default function PartageDossier() {
  const [contacts, setContacts] = useState<Contact[]>(CONTACTS_MOCK);
  const [view, setView] = useState<"liste" | "nouveau" | "detail">("liste");
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [successMsg, setSuccessMsg] = useState(false);

  // Form state
  const [form, setForm] = useState({
    nom: "",
    email: "",
    role: "conjoint" as Contact["role"],
    permissions: ["voir"] as Contact["permissions"],
    projets: [] as string[],
    message: "",
    expiration: "7",
  });

  const togglePermission = (p: "voir" | "commenter" | "comparer") => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(p)
        ? prev.permissions.filter((x) => x !== p)
        : [...prev.permissions, p],
    }));
  };

  const toggleProjet = (id: string) => {
    setForm((prev) => ({
      ...prev,
      projets: prev.projets.includes(id)
        ? prev.projets.filter((x) => x !== id)
        : [...prev.projets, id],
    }));
  };

  const handleSend = () => {
    if (!form.nom || !form.email || form.projets.length === 0) return;
    const newContact: Contact = {
      id: `c${Date.now()}`,
      nom: form.nom,
      email: form.email,
      role: form.role,
      avatar: form.nom.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2),
      datePartage: new Date().toISOString().split("T")[0],
      projetsPartages: form.projets,
      statut: "en_attente",
      permissions: form.permissions,
    };
    setContacts((prev) => [newContact, ...prev]);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
      setView("liste");
      setStep(1);
      setForm({ nom: "", email: "", role: "conjoint", permissions: ["voir"], projets: [], message: "", expiration: "7" });
    }, 2000);
  };

  const removeContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const detailContact = contacts.find((c) => c.id === selectedContact);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]">Partage de dossier</h3>
          <p className="text-xs text-gray-400 mt-0.5">Partagez vos projets favoris avec votre conjoint, famille ou conseiller</p>
        </div>
        <div className="flex items-center gap-2">
          {view !== "liste" && (
            <button
              onClick={() => { setView("liste"); setStep(1); setSelectedContact(null); }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line" />
              Retour
            </button>
          )}
          {view === "liste" && (
            <button
              onClick={() => setView("nouveau")}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-share-forward-line" />
              Partager un dossier
            </button>
          )}
        </div>
      </div>

      {/* ─── LISTE DES PARTAGES ─── */}
      {view === "liste" && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Partages actifs", val: contacts.filter((c) => c.statut === "actif").length, icon: "ri-share-line", color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "En attente", val: contacts.filter((c) => c.statut === "en_attente").length, icon: "ri-time-line", color: "text-amber-600", bg: "bg-amber-50" },
              { label: "Projets partagés", val: [...new Set(contacts.flatMap((c) => c.projetsPartages))].length, icon: "ri-building-2-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-gray-100 rounded-xl p-3 flex items-center gap-2.5">
                <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${kpi.bg} shrink-0`}>
                  <i className={`${kpi.icon} ${kpi.color} text-sm`} />
                </div>
                <div>
                  <p className="text-base font-black text-[#0A2342]">{kpi.val}</p>
                  <p className="text-[10px] text-gray-400">{kpi.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Contacts */}
          <div className="space-y-3">
            {contacts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 mx-auto mb-3">
                  <i className="ri-share-forward-line text-xl text-gray-300" />
                </div>
                <p className="text-sm text-gray-400">Aucun partage pour le moment</p>
              </div>
            )}
            {contacts.map((c) => {
              const roleInfo = ROLE_LABELS[c.role];
              const statutInfo = STATUT_LABELS[c.statut];
              return (
                <div key={c.id} className="bg-white border border-gray-100 rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${roleInfo.bg} ${roleInfo.color}`}>
                      {c.avatar}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-[#0A2342]">{c.nom}</p>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${roleInfo.bg} ${roleInfo.color}`}>
                          <i className={`${roleInfo.icon} text-[9px]`} />
                          {roleInfo.label}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statutInfo.bg} ${statutInfo.color}`}>
                          {statutInfo.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{c.email}</p>

                      {/* Projets partagés */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {c.projetsPartages.map((pid) => {
                          const p = projets.find((x) => x.id === pid);
                          if (!p) return null;
                          return (
                            <span key={pid} className="text-[10px] bg-[#0A2342]/5 text-[#0A2342] px-2 py-0.5 rounded-full font-medium">
                              {p.nom}
                            </span>
                          );
                        })}
                      </div>

                      {/* Permissions */}
                      <div className="flex items-center gap-2 mt-2">
                        {c.permissions.map((p) => (
                          <span key={p} className="text-[10px] text-gray-500 flex items-center gap-1">
                            <i className={`${p === "voir" ? "ri-eye-line" : p === "commenter" ? "ri-chat-3-line" : "ri-layout-column-line"} text-[9px] text-[#C9A227]`} />
                            {p === "voir" ? "Voir" : p === "commenter" ? "Commenter" : "Comparer"}
                          </span>
                        ))}
                        {c.datePartage && (
                          <span className="text-[10px] text-gray-400 ml-auto">{formatDate(c.datePartage)}</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => { setSelectedContact(c.id); setView("detail"); }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#C9A227]/15 transition-colors cursor-pointer"
                        title="Voir détail"
                      >
                        <i className="ri-eye-line text-[#0A2342] text-sm" />
                      </button>
                      <button
                        onClick={() => removeContact(c.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                        title="Révoquer l'accès"
                      >
                        <i className="ri-delete-bin-line text-rose-500 text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ─── DÉTAIL CONTACT ─── */}
      {view === "detail" && detailContact && (
        <div className="space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg ${ROLE_LABELS[detailContact.role].bg} ${ROLE_LABELS[detailContact.role].color}`}>
                {detailContact.avatar}
              </div>
              <div>
                <p className="font-bold text-[#0A2342] text-base">{detailContact.nom}</p>
                <p className="text-xs text-gray-400">{detailContact.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${ROLE_LABELS[detailContact.role].bg} ${ROLE_LABELS[detailContact.role].color}`}>
                    {ROLE_LABELS[detailContact.role].label}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUT_LABELS[detailContact.statut].bg} ${STATUT_LABELS[detailContact.statut].color}`}>
                    {STATUT_LABELS[detailContact.statut].label}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-[#F8F8F8] rounded-xl p-3">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Permissions</p>
                <div className="space-y-1.5">
                  {(["voir", "commenter", "comparer"] as const).map((p) => {
                    const active = detailContact.permissions.includes(p);
                    return (
                      <div key={p} className={`flex items-center gap-2 text-xs ${active ? "text-[#0A2342]" : "text-gray-300"}`}>
                        <i className={`${active ? "ri-checkbox-circle-fill text-emerald-500" : "ri-checkbox-blank-circle-line"} text-sm`} />
                        {p === "voir" ? "Voir les projets" : p === "commenter" ? "Ajouter des commentaires" : "Comparer les biens"}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="bg-[#F8F8F8] rounded-xl p-3">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Infos partage</p>
                <div className="space-y-1.5 text-xs text-gray-600">
                  {detailContact.datePartage && (
                    <div className="flex items-center gap-2">
                      <i className="ri-calendar-line text-[#C9A227] text-xs" />
                      Partagé le {formatDate(detailContact.datePartage)}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <i className="ri-building-2-line text-[#C9A227] text-xs" />
                    {detailContact.projetsPartages.length} projet{detailContact.projetsPartages.length > 1 ? "s" : ""} partagé{detailContact.projetsPartages.length > 1 ? "s" : ""}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Projets partagés</p>
              <div className="space-y-2">
                {detailContact.projetsPartages.map((pid) => {
                  const p = projets.find((x) => x.id === pid);
                  if (!p) return null;
                  return (
                    <div key={pid} className="flex items-center gap-3 p-3 bg-[#F8F8F8] rounded-xl">
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                        <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#0A2342] truncate">{p.nom}</p>
                        <p className="text-[10px] text-gray-400">{p.wilaya} · {p.gamme}</p>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${p.disponibilite === "Disponible" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                        {p.disponibilite}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── NOUVEAU PARTAGE ─── */}
      {view === "nouveau" && (
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          {/* Stepper */}
          <div className="flex border-b border-gray-100">
            {[
              { n: 1, label: "Contact" },
              { n: 2, label: "Projets" },
              { n: 3, label: "Droits" },
              { n: 4, label: "Envoi" },
            ].map((s) => (
              <div key={s.n} className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-semibold transition-colors ${step === s.n ? "bg-[#C9A227]/10 text-[#C9A227]" : step > s.n ? "text-emerald-600" : "text-gray-400"}`}>
                <div className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black ${step === s.n ? "bg-[#C9A227] text-[#0A2342]" : step > s.n ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-400"}`}>
                  {step > s.n ? <i className="ri-check-line" /> : s.n}
                </div>
                <span className="hidden sm:inline">{s.label}</span>
              </div>
            ))}
          </div>

          <div className="p-5">
            {/* Succès */}
            {successMsg && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-100 mb-4">
                  <i className="ri-check-double-line text-emerald-500 text-3xl" />
                </div>
                <p className="text-base font-bold text-[#0A2342]">Invitation envoyée !</p>
                <p className="text-xs text-gray-400 mt-1">{form.nom} recevra un email avec le lien d'accès.</p>
              </div>
            )}

            {!successMsg && (
              <>
                {/* Étape 1 : Contact */}
                {step === 1 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-[#0A2342] mb-4">Informations du contact</h4>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Nom complet</label>
                      <input
                        type="text"
                        value={form.nom}
                        onChange={(e) => setForm((p) => ({ ...p, nom: e.target.value }))}
                        placeholder="Prénom Nom"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Adresse email</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="email@exemple.dz"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Rôle</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(Object.entries(ROLE_LABELS) as [Contact["role"], typeof ROLE_LABELS[Contact["role"]]][]).map(([key, val]) => (
                          <button
                            key={key}
                            onClick={() => setForm((p) => ({ ...p, role: key }))}
                            className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer text-left ${form.role === key ? `border-[#C9A227] ${val.bg}` : "border-gray-200 hover:border-gray-300"}`}
                          >
                            <div className={`w-7 h-7 flex items-center justify-center rounded-lg ${form.role === key ? "bg-[#C9A227] text-white" : val.bg}`}>
                              <i className={`${val.icon} text-xs ${form.role === key ? "text-white" : val.color}`} />
                            </div>
                            <span className={`text-xs font-semibold ${form.role === key ? val.color : "text-gray-600"}`}>{val.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Étape 2 : Projets */}
                {step === 2 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-[#0A2342] mb-4">Sélectionner les projets à partager</h4>
                    <p className="text-xs text-gray-500 mb-3">{form.projets.length} projet{form.projets.length !== 1 ? "s" : ""} sélectionné{form.projets.length !== 1 ? "s" : ""}</p>
                    {projets.map((p) => {
                      const sel = form.projets.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          onClick={() => toggleProjet(p.id)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer text-left ${sel ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-gray-200"}`}
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                            <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#0A2342] truncate">{p.nom}</p>
                            <p className="text-[10px] text-gray-400">{p.wilaya} · {p.gamme}</p>
                          </div>
                          <div className={`w-5 h-5 flex items-center justify-center rounded-full border-2 shrink-0 ${sel ? "bg-[#C9A227] border-[#C9A227]" : "border-gray-300"}`}>
                            {sel && <i className="ri-check-line text-white text-[10px]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Étape 3 : Droits */}
                {step === 3 && (
                  <div className="space-y-5">
                    <h4 className="text-sm font-bold text-[#0A2342] mb-2">Permissions d'accès</h4>
                    <div className="space-y-3">
                      {([
                        { key: "voir", label: "Voir les projets", desc: "Accès en lecture aux fiches projets et photos", icon: "ri-eye-line" },
                        { key: "commenter", label: "Ajouter des commentaires", desc: "Peut laisser des notes et avis sur les projets", icon: "ri-chat-3-line" },
                        { key: "comparer", label: "Comparer les biens", desc: "Accès au comparateur côte à côte", icon: "ri-layout-column-line" },
                      ] as const).map((perm) => {
                        const active = form.permissions.includes(perm.key);
                        return (
                          <button
                            key={perm.key}
                            onClick={() => { if (perm.key !== "voir") togglePermission(perm.key); }}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer text-left ${active ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-200 hover:border-gray-300"} ${perm.key === "voir" ? "opacity-80 cursor-default" : ""}`}
                          >
                            <div className={`w-9 h-9 flex items-center justify-center rounded-xl shrink-0 ${active ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-500"}`}>
                              <i className={`${perm.icon} text-sm`} />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-[#0A2342]">{perm.label}</p>
                              <p className="text-xs text-gray-400">{perm.desc}</p>
                            </div>
                            <div className={`w-5 h-5 flex items-center justify-center rounded-full border-2 shrink-0 ${active ? "bg-[#C9A227] border-[#C9A227]" : "border-gray-300"}`}>
                              {active && <i className="ri-check-line text-white text-[10px]" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Expiration du lien</label>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { v: "7", label: "7 jours" },
                          { v: "14", label: "14 jours" },
                          { v: "30", label: "30 jours" },
                          { v: "0", label: "Sans limite" },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            onClick={() => setForm((p) => ({ ...p, expiration: opt.v }))}
                            className={`text-xs font-semibold py-2 rounded-xl border-2 transition-all cursor-pointer whitespace-nowrap ${form.expiration === opt.v ? "border-[#C9A227] bg-[#C9A227]/10 text-[#C9A227]" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Étape 4 : Message & Envoi */}
                {step === 4 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-[#0A2342] mb-2">Message personnel (optionnel)</h4>
                    <textarea
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder={`Bonjour ${form.nom.split(" ")[0] || ""},\n\nJe te partage quelques projets immobiliers qui m'intéressent. N'hésite pas à me donner ton avis...`}
                      maxLength={500}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 resize-none"
                    />
                    <p className="text-[10px] text-gray-400 text-right">{form.message.length}/500</p>

                    {/* Récapitulatif */}
                    <div className="bg-[#F8F8F8] rounded-xl p-4 space-y-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Récapitulatif</p>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-gray-400">Contact</p>
                          <p className="font-bold text-[#0A2342]">{form.nom || "—"}</p>
                          <p className="text-gray-500">{form.email || "—"}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Rôle</p>
                          <p className="font-bold text-[#0A2342]">{ROLE_LABELS[form.role].label}</p>
                          <p className="text-gray-400">Expiration : {form.expiration === "0" ? "Aucune" : `${form.expiration} jours`}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Projets</p>
                          <p className="font-bold text-[#0A2342]">{form.projets.length} projet{form.projets.length !== 1 ? "s" : ""}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Permissions</p>
                          <p className="font-bold text-[#0A2342]">{form.permissions.length} droit{form.permissions.length !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation steps */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    disabled={step === 1}
                    className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-600 text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default hover:border-gray-300 whitespace-nowrap"
                  >
                    <i className="ri-arrow-left-line" />
                    Précédent
                  </button>

                  {step < 4 ? (
                    <button
                      onClick={() => setStep((s) => s + 1)}
                      disabled={(step === 1 && (!form.nom || !form.email)) || (step === 2 && form.projets.length === 0)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default whitespace-nowrap"
                    >
                      Suivant
                      <i className="ri-arrow-right-line" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSend}
                      disabled={!form.nom || !form.email || form.projets.length === 0}
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default whitespace-nowrap"
                    >
                      <i className="ri-send-plane-line" />
                      Envoyer l&apos;invitation
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
