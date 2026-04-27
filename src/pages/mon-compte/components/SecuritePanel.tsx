import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/api/auth";

export default function SecuritePanel() {
  const { user, signOut } = useAuth();
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const handleChangePassword = async () => {
    setPwError("");
    if (!pwForm.next || !pwForm.confirm) { setPwError("Veuillez remplir tous les champs."); return; }
    if (pwForm.next !== pwForm.confirm) { setPwError("Les mots de passe ne correspondent pas."); return; }
    if (pwForm.next.length < 8) { setPwError("Le mot de passe doit contenir au moins 8 caractères."); return; }
    setPwLoading(true);
    try {
      await authApi.updateMe({ password: pwForm.next });
      setPwSuccess(true);
      setPwForm({ current: "", next: "", confirm: "" });
      setTimeout(() => setPwSuccess(false), 4000);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Erreur lors du changement");
    } finally {
      setPwLoading(false);
    }
  };

  const handleSendReset = async () => {
    if (!user?.email) return;
    setResetLoading(true);
    setResetError("");
    try {
      await authApi.resetPasswordRequest(user.email);
      setResetSent(true);
    } catch (err) {
      setResetError(err instanceof Error ? err.message : "Erreur lors de l'envoi");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Changer le mot de passe */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 shrink-0">
            <i className="ri-lock-password-line text-[#0A2342] text-lg" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2342]">Changer le mot de passe</h3>
            <p className="text-xs text-gray-400">Définissez un nouveau mot de passe sécurisé</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { label: "Nouveau mot de passe", key: "next" as const },
            { label: "Confirmer le mot de passe", key: "confirm" as const },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                {f.label}
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                  <i className="ri-lock-line text-gray-400 text-xs" />
                </div>
                <input
                  type={showPw ? "text" : "password"}
                  value={pwForm[f.key]}
                  onChange={(e) => setPwForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 bg-white transition-all"
                />
                {f.key === "next" && (
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-gray-400 hover:text-[#0A2342] cursor-pointer"
                  >
                    <i className={showPw ? "ri-eye-off-line text-xs" : "ri-eye-line text-xs"} />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Indicateur de force */}
          {pwForm.next && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((i) => {
                  const strength = [
                    pwForm.next.length >= 8,
                    /[A-Z]/.test(pwForm.next),
                    /[0-9]/.test(pwForm.next),
                    /[^A-Za-z0-9]/.test(pwForm.next),
                  ].filter(Boolean).length;
                  return (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i <= strength
                          ? strength <= 1 ? "bg-red-400" : strength <= 2 ? "bg-amber-400" : strength <= 3 ? "bg-[#C9A227]" : "bg-emerald-500"
                          : "bg-gray-200"
                      }`}
                    />
                  );
                })}
              </div>
              <p className="text-[10px] text-gray-400">
                {[
                  pwForm.next.length >= 8,
                  /[A-Z]/.test(pwForm.next),
                  /[0-9]/.test(pwForm.next),
                  /[^A-Za-z0-9]/.test(pwForm.next),
                ].filter(Boolean).length <= 1 ? "Faible" :
                [
                  pwForm.next.length >= 8,
                  /[A-Z]/.test(pwForm.next),
                  /[0-9]/.test(pwForm.next),
                  /[^A-Za-z0-9]/.test(pwForm.next),
                ].filter(Boolean).length <= 2 ? "Moyen" :
                [
                  pwForm.next.length >= 8,
                  /[A-Z]/.test(pwForm.next),
                  /[0-9]/.test(pwForm.next),
                  /[^A-Za-z0-9]/.test(pwForm.next),
                ].filter(Boolean).length <= 3 ? "Bon" : "Excellent"}
              </p>
            </div>
          )}

          {pwError && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-xl">
              <i className="ri-error-warning-line text-red-500 text-sm" />
              <p className="text-xs text-red-600">{pwError}</p>
            </div>
          )}
          {pwSuccess && (
            <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
              <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />
              <p className="text-xs text-emerald-700 font-semibold">Mot de passe mis à jour !</p>
            </div>
          )}

          <button
            onClick={handleChangePassword}
            disabled={pwLoading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-60 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {pwLoading
              ? <><i className="ri-loader-4-line animate-spin" /> Mise à jour...</>
              : <><i className="ri-lock-line" /> Mettre à jour</>
            }
          </button>
        </div>
      </div>

      {/* Réinitialisation par email */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-amber-50 shrink-0">
            <i className="ri-mail-send-line text-amber-500 text-lg" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2342]">Réinitialisation par email</h3>
            <p className="text-xs text-gray-400">Recevez un lien de réinitialisation sur <strong>{user?.email}</strong></p>
          </div>
        </div>

        {resetSent ? (
          <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
            <i className="ri-checkbox-circle-line text-emerald-500 text-lg" />
            <div>
              <p className="text-sm font-semibold text-emerald-700">Email envoyé !</p>
              <p className="text-xs text-emerald-600">Vérifiez votre boîte mail et suivez le lien.</p>
            </div>
          </div>
        ) : (
          <>
            {resetError && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-xl mb-3">
                <i className="ri-error-warning-line text-red-500 text-sm" />
                <p className="text-xs text-red-600">{resetError}</p>
              </div>
            )}
            <button
              onClick={handleSendReset}
              disabled={resetLoading}
              className="flex items-center gap-2 px-5 py-2.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {resetLoading
                ? <><i className="ri-loader-4-line animate-spin" /> Envoi...</>
                : <><i className="ri-mail-send-line" /> Envoyer le lien de réinitialisation</>
              }
            </button>
          </>
        )}
      </div>

      {/* Session active */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-50 shrink-0">
            <i className="ri-shield-check-line text-emerald-600 text-lg" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2342]">Session active</h3>
            <p className="text-xs text-gray-400">Appareils connectés à votre compte</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-[#F8F8F8] rounded-xl">
          <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-white border border-gray-100 shrink-0">
            <i className="ri-computer-line text-[#0A2342] text-sm" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#0A2342]">Navigateur web — Session actuelle</p>
            <p className="text-[10px] text-gray-400">{user?.email} · Connecté maintenant</p>
          </div>
          <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Actif
          </span>
        </div>
        <button
          onClick={() => signOut()}
          className="mt-3 flex items-center gap-2 text-xs text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
        >
          <i className="ri-logout-box-r-line" /> Déconnecter toutes les sessions
        </button>
      </div>

      {/* Zone danger */}
      <div className="bg-white rounded-2xl border border-red-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 shrink-0">
            <i className="ri-delete-bin-line text-red-500 text-lg" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2342]">Zone de danger</h3>
            <p className="text-xs text-gray-400">Actions irréversibles sur votre compte</p>
          </div>
        </div>
        {!deleteConfirm ? (
          <button
            onClick={() => setDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-500 hover:bg-red-50 font-semibold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-delete-bin-line" /> Supprimer mon compte
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-red-700 mb-1">Êtes-vous sûr ?</p>
            <p className="text-xs text-red-600 mb-3">Cette action est irréversible. Toutes vos données seront supprimées.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-600 font-semibold rounded-xl text-xs cursor-pointer hover:bg-gray-50 whitespace-nowrap"
              >
                Annuler
              </button>
              <button className="px-4 py-2 bg-red-500 text-white font-semibold rounded-xl text-xs cursor-pointer hover:bg-red-600 whitespace-nowrap">
                Confirmer la suppression
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
