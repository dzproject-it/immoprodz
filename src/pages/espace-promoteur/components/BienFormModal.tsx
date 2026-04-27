import { useState, useEffect } from "react";
import { Bien, projets } from "@/mocks/projets";

interface BienFormModalProps {
  bien?: Bien & { projetId?: string };
  onClose: () => void;
  onSave: (bien: Bien, projetId: string) => void;
}

const TYPES = ["F1", "F2", "F3", "F4", "F5", "Duplex", "Studio", "Local", "Bureau", "Villa"];
const DISPOS = ["Disponible", "Réservé", "Vendu"] as const;

function genRef(type: string, etage: number, projetNom: string): string {
  const prefix = projetNom
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 4);
  const t = type.replace(/\s/g, "").toUpperCase();
  const e = etage === 0 ? "RDC" : `E${etage}`;
  return `${prefix}-${t}-${e}-${Math.floor(Math.random() * 900) + 100}`;
}

export default function BienFormModal({ bien, onClose, onSave }: BienFormModalProps) {
  const isEdit = !!bien;

  const [projetId, setProjetId] = useState<string>(bien?.projetId ?? projets[0]?.id ?? "");
  const [type, setType] = useState(bien?.type ?? "F3");
  const [superficie, setSuperficie] = useState<number>(bien?.superficie ?? 80);
  const [prix, setPrix] = useState<number>(bien?.prix ?? 15000000);
  const [etage, setEtage] = useState<number>(bien?.etage ?? 1);
  const [disponibilite, setDisponibilite] = useState<Bien["disponibilite"]>(bien?.disponibilite ?? "Disponible");
  const [reference, setReference] = useState<string>(bien?.reference ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isEdit && projetId) {
      const p = projets.find((x) => x.id === projetId);
      if (p) setReference(genRef(type, etage, p.nom));
    }
  }, [type, etage, projetId, isEdit]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!projetId) e.projetId = "Sélectionnez un projet";
    if (superficie <= 0) e.superficie = "Superficie invalide";
    if (prix <= 0) e.prix = "Prix invalide";
    if (etage < 0) e.etage = "Étage invalide";
    if (!reference.trim()) e.reference = "Référence requise";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const newBien: Bien = {
      id: bien?.id ?? `b-${Date.now()}`,
      type,
      superficie,
      prix,
      etage,
      disponibilite,
      reference,
    };
    onSave(newBien, projetId);
    onClose();
  };

  const formatMillions = (v: number) => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)} M DA`;
    return `${v.toLocaleString("fr-DZ")} DA`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {isEdit ? "Modifier le bien" : "Ajouter un bien"}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {isEdit ? `Référence : ${bien!.reference}` : "Nouveau bien à enregistrer"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer transition-colors"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Projet */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Projet <span className="text-rose-500">*</span>
            </label>
            <select
              value={projetId}
              onChange={(e) => setProjetId(e.target.value)}
              disabled={isEdit}
              className={`w-full border ${errors.projetId ? "border-rose-300" : "border-gray-200"} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] bg-white cursor-pointer disabled:bg-gray-50 disabled:text-gray-400`}
            >
              {projets.map((p) => (
                <option key={p.id} value={p.id}>{p.nom} — {p.wilaya}</option>
              ))}
            </select>
            {errors.projetId && <p className="text-xs text-rose-500 mt-1">{errors.projetId}</p>}
          </div>

          {/* Type + Étage */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Étage <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={etage}
                  onChange={(e) => setEtage(Number(e.target.value))}
                  className={`w-full border ${errors.etage ? "border-rose-300" : "border-gray-200"} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">
                  {etage === 0 ? "RDC" : `Ét. ${etage}`}
                </span>
              </div>
              {errors.etage && <p className="text-xs text-rose-500 mt-1">{errors.etage}</p>}
            </div>
          </div>

          {/* Superficie + Prix */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Superficie (m²) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                value={superficie}
                onChange={(e) => setSuperficie(Number(e.target.value))}
                className={`w-full border ${errors.superficie ? "border-rose-300" : "border-gray-200"} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]`}
              />
              {errors.superficie && <p className="text-xs text-rose-500 mt-1">{errors.superficie}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Prix (DA) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={0}
                step={500000}
                value={prix}
                onChange={(e) => setPrix(Number(e.target.value))}
                className={`w-full border ${errors.prix ? "border-rose-300" : "border-gray-200"} rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]`}
              />
              {errors.prix && <p className="text-xs text-rose-500 mt-1">{errors.prix}</p>}
              {prix > 0 && (
                <p className="text-[10px] text-gray-400 mt-1">{formatMillions(prix)}</p>
              )}
            </div>
          </div>

          {/* Disponibilité */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Disponibilité</label>
            <div className="flex gap-2">
              {DISPOS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDisponibilite(d)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                    disponibilite === d
                      ? d === "Disponible"
                        ? "bg-emerald-50 border-emerald-400 text-emerald-700"
                        : d === "Réservé"
                        ? "bg-amber-50 border-amber-400 text-amber-700"
                        : "bg-gray-100 border-gray-400 text-gray-600"
                      : "border-gray-200 text-gray-400 hover:border-gray-300"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Référence */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Référence <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
              placeholder="ex: JAS-F3-201"
              className={`w-full border ${errors.reference ? "border-rose-300" : "border-gray-200"} rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#C9A227]`}
            />
            {errors.reference && <p className="text-xs text-rose-500 mt-1">{errors.reference}</p>}
          </div>

          {/* Récap */}
          {superficie > 0 && prix > 0 && (
            <div className="bg-[#F8F8F8] rounded-xl p-4 flex items-center justify-between">
              <div className="text-center">
                <p className="text-[10px] text-gray-400">Surface</p>
                <p className="text-sm font-bold text-[#0A2342]">{superficie} m²</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-gray-400">Prix total</p>
                <p className="text-sm font-bold text-[#C9A227]">{formatMillions(prix)}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-gray-400">Prix/m²</p>
                <p className="text-sm font-bold text-[#0A2342]">
                  {Math.round(prix / superficie).toLocaleString("fr-DZ")} DA
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors whitespace-nowrap"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 bg-[#0A2342] text-white rounded-xl text-sm font-semibold hover:bg-[#0d2d54] cursor-pointer transition-colors whitespace-nowrap flex items-center justify-center gap-2"
          >
            <i className={isEdit ? "ri-save-line" : "ri-add-line"} />
            {isEdit ? "Enregistrer" : "Ajouter le bien"}
          </button>
        </div>
      </div>
    </div>
  );
}
