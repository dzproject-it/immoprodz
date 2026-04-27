import { useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { AppUser } from "@/contexts/AuthContext";
import { authApi } from "@/api/auth";
import { avatarsApi } from "@/api/avatars";

interface Props {
  onSaved: () => void;
}

export default function ProfilEditor({ onSaved }: Props) {
  const { user, refreshUser } = useAuth();
  const appUser = user as AppUser | null;

  const [prenom, setPrenom] = useState<string>(appUser?.prenom ?? "");
  const [nom, setNom] = useState<string>(appUser?.nom ?? "");
  const [telephone, setTelephone] = useState<string>(appUser?.telephone ?? "");
  const [ville, setVille] = useState<string>(appUser?.ville ?? "");
  const [bio, setBio] = useState<string>(appUser?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string>(appUser?.avatarUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const initials = prenom && nom
    ? `${prenom[0]}${nom[0]}`.toUpperCase()
    : appUser?.email?.[0]?.toUpperCase() ?? "U";

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 2 * 1024 * 1024) { setError("Image trop lourde (max 2 Mo)"); return; }

    setUploading(true);
    setError("");
    try {
      const { data } = await avatarsApi.upload(file);
      setAvatarUrl(data.avatarUrl);
    } catch {
      const localUrl = URL.createObjectURL(file);
      setAvatarUrl(localUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError("");
    try {
      await authApi.updateMe({ prenom, nom, telephone, ville, bio, avatarUrl });
      if (refreshUser) await refreshUser();
      setSuccess(true);
      setTimeout(() => { setSuccess(false); onSaved(); }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Avatar */}
      <div className="flex items-center gap-5 p-5 bg-[#F8F8F8] rounded-2xl">
        <div className="relative shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Avatar"
              className="w-20 h-20 rounded-2xl object-cover object-top"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-[#C9A227] flex items-center justify-center">
              <span className="text-[#0A2342] font-bold text-3xl">{initials}</span>
            </div>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#0A2342] hover:bg-[#0d2d57] text-white rounded-full flex items-center justify-center cursor-pointer transition-colors"
          >
            {uploading
              ? <i className="ri-loader-4-line animate-spin text-xs" />
              : <i className="ri-camera-line text-xs" />
            }
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>
        <div>
          <p className="text-sm font-bold text-[#0A2342]">{prenom || "Prénom"} {nom || "Nom"}</p>
          <p className="text-xs text-gray-400">{user?.email}</p>
          <button
            onClick={() => fileRef.current?.click()}
            className="mt-2 text-xs text-[#C9A227] hover:underline cursor-pointer font-medium"
          >
            {uploading ? "Chargement..." : "Changer la photo"}
          </button>
          <p className="text-[10px] text-gray-400 mt-0.5">JPG, PNG · max 2 Mo</p>
        </div>
      </div>

      {/* Champs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
            Prénom *
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <i className="ri-user-line text-gray-400 text-xs" />
            </div>
            <input
              type="text"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              placeholder="Votre prénom"
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 bg-white transition-all"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
            Nom *
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <i className="ri-user-line text-gray-400 text-xs" />
            </div>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Votre nom"
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 bg-white transition-all"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
            Téléphone
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <i className="ri-phone-line text-gray-400 text-xs" />
            </div>
            <input
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="0555 00 00 00"
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 bg-white transition-all"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
            Ville / Wilaya
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <i className="ri-map-pin-line text-gray-400 text-xs" />
            </div>
            <input
              type="text"
              value={ville}
              onChange={(e) => setVille(e.target.value)}
              placeholder="Ex: Alger, Oran..."
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 bg-white transition-all"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
          Bio / Description
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Quelques mots sur vous, vos projets immobiliers..."
          rows={3}
          maxLength={300}
          className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 bg-white transition-all resize-none"
        />
        <p className="text-[10px] text-gray-400 text-right mt-1">{bio.length}/300</p>
      </div>

      {/* Email (readonly) */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
          Email (non modifiable)
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
            <i className="ri-mail-line text-gray-300 text-xs" />
          </div>
          <input
            type="email"
            value={user?.email ?? ""}
            readOnly
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-100 rounded-xl bg-gray-50 text-gray-400 cursor-not-allowed"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
          <i className="ri-error-warning-line text-red-500 text-sm" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />
          <p className="text-sm text-emerald-700 font-semibold">Profil mis à jour avec succès !</p>
        </div>
      )}

      <div className="flex gap-3 pt-2 border-t border-gray-100">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          {saving
            ? <><i className="ri-loader-4-line animate-spin" /> Sauvegarde...</>
            : <><i className="ri-save-line" /> Sauvegarder</>
          }
        </button>
      </div>
    </div>
  );
}
