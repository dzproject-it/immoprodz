import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { type Message } from "@/mocks/dashboard";
import { useMessages } from "@/hooks/useMessages";
import { useMessageTags, ALL_TAGS, type TagId, type TagDef } from "@/hooks/useMessageTags";
import { messagesApi } from "@/api/messages";
import { emailApi } from "@/api/email";

type ReplyStatus = "idle" | "sending" | "sent" | "error";
type FilterLu = "tous" | "non_lus" | "lus";

/* ─── Tag badge ──────────────────────────────────────────────────────── */
function TagBadge({ tag, onRemove }: { tag: TagDef; onRemove?: () => void }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tag.bg} ${tag.color} whitespace-nowrap`}
    >
      <i className={`${tag.icon} text-[10px]`} />
      {tag.label}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-0.5 hover:opacity-70 cursor-pointer"
        >
          <i className="ri-close-line text-[10px]" />
        </button>
      )}
    </span>
  );
}

/* ─── Tag picker popover ─────────────────────────────────────────────── */
function TagPicker({
  messageId,
  activeTags,
  onToggle,
  onClose,
}: {
  messageId: string;
  activeTags: TagId[];
  onToggle: (tagId: TagId) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute right-0 top-full mt-1 z-50 bg-white rounded-xl border border-gray-200 p-3 w-52"
      style={{ boxShadow: "0 4px 20px rgba(10,35,66,0.12)" }}
      onClick={(e) => e.stopPropagation()}
    >
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
        Ajouter un label
      </p>
      <div className="space-y-1">
        {ALL_TAGS.map((tag) => {
          const active = activeTags.includes(tag.id);
          return (
            <button
              key={tag.id}
              onClick={() => onToggle(tag.id)}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                active ? `${tag.bg} ${tag.color}` : "hover:bg-gray-50 text-gray-600"
              }`}
            >
              <i className={`${tag.icon} text-sm`} />
              <span className="flex-1 text-left">{tag.label}</span>
              {active && <i className="ri-check-line text-xs" />}
            </button>
          );
        })}
      </div>
      <button
        onClick={onClose}
        className="mt-2 w-full text-center text-[10px] text-gray-400 hover:text-gray-600 cursor-pointer"
      >
        Fermer
      </button>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────── */
export default function GestionMessages() {
  const { t } = useTranslation();
  const { messages: data, marquerLu, marquerTousLus, nbNonLus, fromSupabase } = useMessages();
  const { getTagsForMessage, toggleTag } = useMessageTags();

  const [selected, setSelected] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState<ReplyStatus>("idle");
  const [search, setSearch] = useState("");
  const [filterLu, setFilterLu] = useState<FilterLu>("tous");
  const [filterTag, setFilterTag] = useState<TagId | null>(null);
  const [tagPickerFor, setTagPickerFor] = useState<string | null>(null);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Close tag picker on outside click
  useEffect(() => {
    if (!tagPickerFor) return;
    const handler = () => setTagPickerFor(null);
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [tagPickerFor]);

  const filtered = useMemo(() => {
    let list = [...data];
    if (filterLu === "non_lus") list = list.filter((m) => !m.lu);
    if (filterLu === "lus") list = list.filter((m) => m.lu);
    if (filterTag) list = list.filter((m) => getTagsForMessage(m.id).includes(filterTag));
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.client.toLowerCase().includes(q) ||
          m.sujet.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q)
      );
    }
    return list;
  }, [data, filterLu, filterTag, search, getTagsForMessage]);

  const filterCounts = useMemo(() => ({
    tous: data.length,
    non_lus: data.filter((m) => !m.lu).length,
    lus: data.filter((m) => m.lu).length,
  }), [data]);

  const handleSelect = (m: Message) => {
    setSelected(m);
    setReplyText("");
    setReplyStatus("idle");
    setTagPickerFor(null);
    marquerLu(m.id);
  };

  const handleSendReply = useCallback(async () => {
    if (!selected || !replyText.trim()) return;
    setReplyStatus("sending");
    try {
      await messagesApi.create({
        promoteurId: "p1",
        clientNom: "Groupe IMMOTEC",
        clientEmail: "promoteur@immotec.dz",
        sujet: `RE: ${selected.sujet}`,
        message: replyText.trim(),
        projetId: undefined,
      });

      await emailApi.sendAlerte({
        type: "nouveau_projet",
        email: selected.email,
        projetNom: selected.sujet,
        wilaya: "",
        details: replyText.trim(),
      });

      setReplyStatus("sent");
      setReplyText("");
      setTimeout(() => setReplyStatus("idle"), 3500);
    } catch (e) {
      console.warn("Erreur envoi réponse:", e);
      setReplyStatus("error");
      setTimeout(() => setReplyStatus("idle"), 3000);
    }
  }, [selected, replyText]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.messages.title")}
          </h2>
          <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
            {nbNonLus > 0 ? (
              <span className="inline-flex items-center gap-1 text-[#C9A227] font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A227] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C9A227]" />
                </span>
                {nbNonLus} {t("promo.messages.unread")}
              </span>
            ) : (
              <span className="text-emerald-600 font-semibold">{t("promo.messages.allRead")}</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {fromSupabase ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
              <i className="ri-database-2-line text-emerald-600" />
              <span className="font-semibold">Données Supabase</span>
              <span className="relative flex h-1.5 w-1.5 ml-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
              <i className="ri-test-tube-line text-amber-600" />
              <span className="font-semibold">Données de démonstration</span>
            </div>
          )}
          {nbNonLus > 0 && (
            <button
              onClick={marquerTousLus}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-check-double-line text-[#C9A227]" />
              {t("promo.messages.markAllRead")}
            </button>
          )}
        </div>
      </div>

      {/* Tag filter bar */}
      <div className="flex items-center gap-2 flex-wrap reveal delay-50">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Labels :</span>
        <button
          onClick={() => setFilterTag(null)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
            filterTag === null
              ? "bg-[#0A2342] text-white border-[#0A2342]"
              : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
          }`}
        >
          <i className="ri-apps-line text-xs" />
          Tous
        </button>
        {ALL_TAGS.map((tag) => {
          const count = data.filter((m) => getTagsForMessage(m.id).includes(tag.id)).length;
          return (
            <button
              key={tag.id}
              onClick={() => setFilterTag(filterTag === tag.id ? null : tag.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                filterTag === tag.id
                  ? `${tag.bg} ${tag.color}`
                  : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
              }`}
            >
              <i className={`${tag.icon} text-xs`} />
              {tag.label}
              {count > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  filterTag === tag.id ? "bg-white/40" : "bg-gray-100 text-gray-500"
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3 reveal delay-100">
        <div className="flex gap-1.5 flex-wrap">
          {(["tous", "non_lus", "lus"] as FilterLu[]).map((f) => {
            const labels: Record<FilterLu, string> = { tous: "Tous", non_lus: "Non lus", lus: "Lus" };
            const icons: Record<FilterLu, string> = { tous: "ri-mail-line", non_lus: "ri-mail-unread-line", lus: "ri-mail-check-line" };
            return (
              <button
                key={f}
                onClick={() => setFilterLu(f)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  filterLu === f ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#C9A227]"
                }`}
              >
                <i className={`${icons[f]} text-xs`} />
                {labels[f]}
                <span className="opacity-60">({filterCounts[f]})</span>
              </button>
            );
          })}
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un client, sujet, message..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:border-[#C9A227] focus:outline-none bg-white"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
              <i className="ri-close-line text-sm" />
            </button>
          )}
        </div>
      </div>

      {(search || filterLu !== "tous" || filterTag) && (
        <p className="text-xs text-gray-400 -mt-2">
          {filtered.length} message{filtered.length !== 1 ? "s" : ""} trouvé{filtered.length !== 1 ? "s" : ""}
          {filterTag && <span> · Label : <span className="font-semibold">{ALL_TAGS.find((t) => t.id === filterTag)?.label}</span></span>}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 reveal delay-200">
        {/* Message list */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-xl border border-gray-100">
              <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                <i className="ri-search-line text-2xl text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">Aucun message trouvé</p>
              <p className="text-xs text-gray-300 mt-1">Essayez d&apos;autres critères</p>
            </div>
          ) : (
            filtered.map((m) => {
              const msgTags = getTagsForMessage(m.id);
              const tagDefs = msgTags.map((tid) => ALL_TAGS.find((t) => t.id === tid)).filter(Boolean) as TagDef[];
              return (
                <div
                  key={m.id}
                  onClick={() => handleSelect(m)}
                  className={`relative w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    selected?.id === m.id ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white text-sm font-bold ${!m.lu ? "bg-[#0A2342]" : "bg-gray-300"}`}>
                      {m.client.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm ${!m.lu ? "font-bold text-[#0A2342]" : "font-medium text-gray-700"} truncate`}>
                          {m.client}
                        </p>
                        <span className="text-xs text-gray-400 shrink-0">{m.date}</span>
                      </div>
                      <p className="text-xs font-medium text-[#C9A227] truncate">{m.sujet}</p>
                      <p className="text-xs text-gray-500 mt-1 truncate">{m.message}</p>
                      {/* Tags row */}
                      {tagDefs.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {tagDefs.map((tag) => (
                            <TagBadge
                              key={tag.id}
                              tag={tag}
                              onRemove={() => toggleTag(m.id, tag.id)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                      {!m.lu && <div className="w-2 h-2 rounded-full bg-[#C9A227]" />}
                      {/* Tag button */}
                      <div className="relative">
                        <button
                          onClick={(e) => { e.stopPropagation(); setTagPickerFor(tagPickerFor === m.id ? null : m.id); }}
                          className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-[#C9A227] transition-colors cursor-pointer"
                          title="Ajouter un label"
                        >
                          <i className="ri-price-tag-3-line text-xs" />
                        </button>
                        {tagPickerFor === m.id && (
                          <TagPicker
                            messageId={m.id}
                            activeTags={msgTags}
                            onToggle={(tagId) => toggleTag(m.id, tagId)}
                            onClose={() => setTagPickerFor(null)}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Message detail */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 self-start sticky top-4">
          {selected ? (
            <>
              {/* Client info */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-[#0A2342] flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {selected.client.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#0A2342] truncate">{selected.client}</p>
                  <p className="text-xs text-gray-400 truncate">{selected.email}</p>
                  <p className="text-xs text-gray-400">{selected.date}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 ${selected.lu ? "bg-gray-100 text-gray-500" : "bg-[#C9A227]/10 text-[#C9A227]"}`}>
                  {selected.lu ? "Lu" : "Non lu"}
                </span>
              </div>

              {/* Tags on selected message */}
              <div className="mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  {getTagsForMessage(selected.id).map((tid) => {
                    const tag = ALL_TAGS.find((t) => t.id === tid);
                    if (!tag) return null;
                    return (
                      <TagBadge
                        key={tid}
                        tag={tag}
                        onRemove={() => toggleTag(selected.id, tid)}
                      />
                    );
                  })}
                  <div className="relative">
                    <button
                      onClick={() => setTagPickerFor(tagPickerFor === `detail-${selected.id}` ? null : `detail-${selected.id}`)}
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#C9A227] border border-dashed border-gray-300 hover:border-[#C9A227] px-2 py-0.5 rounded-full transition-all cursor-pointer"
                    >
                      <i className="ri-price-tag-3-line text-xs" />
                      Ajouter un label
                    </button>
                    {tagPickerFor === `detail-${selected.id}` && (
                      <TagPicker
                        messageId={selected.id}
                        activeTags={getTagsForMessage(selected.id)}
                        onToggle={(tagId) => toggleTag(selected.id, tagId)}
                        onClose={() => setTagPickerFor(null)}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Subject + message */}
              <div className="mb-5">
                <p className="text-sm font-semibold text-[#C9A227] mb-2">{selected.sujet}</p>
                <p className="text-sm text-gray-600 leading-relaxed">{selected.message}</p>
              </div>

              {/* Reply area */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                  <i className="ri-reply-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-500">Répondre à {selected.client}</span>
                  <span className="ml-auto text-xs text-gray-400 flex items-center gap-1">
                    <i className="ri-mail-send-line" />
                    Email automatique
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value.slice(0, 500))}
                  placeholder="Tapez votre réponse ici..."
                  disabled={replyStatus === "sending" || replyStatus === "sent"}
                  className="w-full px-4 py-3 text-sm focus:outline-none resize-none disabled:bg-gray-50 disabled:text-gray-400"
                />
                <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-t border-gray-200">
                  <span className={`text-xs ${replyText.length >= 480 ? "text-amber-500 font-semibold" : "text-gray-400"}`}>
                    {replyText.length}/500
                  </span>
                  <button
                    onClick={handleSendReply}
                    disabled={!replyText.trim() || replyStatus === "sending" || replyStatus === "sent"}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                      replyStatus === "sent" ? "bg-emerald-500 text-white"
                      : replyStatus === "error" ? "bg-rose-500 text-white"
                      : "bg-[#0A2342] hover:bg-[#0d2d54] text-white"
                    }`}
                  >
                    {replyStatus === "sending" && <i className="ri-loader-4-line animate-spin" />}
                    {replyStatus === "sent" && <i className="ri-check-double-line" />}
                    {replyStatus === "error" && <i className="ri-error-warning-line" />}
                    {replyStatus === "idle" && <i className="ri-send-plane-line" />}
                    {replyStatus === "sending" ? "Envoi..." : replyStatus === "sent" ? "Envoyé !" : replyStatus === "error" ? "Erreur" : t("promo.messages.send")}
                  </button>
                </div>
              </div>

              {replyStatus === "sent" && (
                <div className="mt-3 flex items-start gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2.5 rounded-lg">
                  <i className="ri-check-double-line text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Réponse envoyée avec succès</p>
                    <p className="text-emerald-600 mt-0.5">Enregistrée dans Supabase · Email envoyé à {selected.email}</p>
                  </div>
                </div>
              )}
              {replyStatus === "error" && (
                <div className="mt-3 flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2.5 rounded-lg">
                  <i className="ri-error-warning-line text-rose-600 shrink-0" />
                  <span className="font-semibold">Impossible d&apos;envoyer la réponse. Vérifiez la connexion.</span>
                </div>
              )}
            </>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-gray-100 mb-4">
                <i className="ri-message-3-line text-3xl text-gray-300" />
              </div>
              <p className="text-gray-400 text-sm">{t("promo.messages.selectMsg")}</p>
              <p className="text-gray-300 text-xs mt-1">Sélectionnez un message pour lire et répondre</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
