import { useState } from "react";

interface ShareButtonProps {
  url?: string;
  title: string;
  description?: string;
  variant?: "compact" | "full" | "icon";
  className?: string;
}

export default function ShareButton({
  url,
  title,
  description = "",
  variant = "compact",
  className = "",
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = url || window.location.href;
  const whatsappText = encodeURIComponent(`${title}\n${description}\n${shareUrl}`);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title, text: description, url: shareUrl });
    }
  };

  const hasMobileShare = typeof navigator !== "undefined" && !!navigator.share;

  return (
    <div className={`relative ${className}`}>
      {/* Trigger */}
      {variant === "icon" ? (
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          title="Partager"
        >
          <i className="ri-share-line text-base" />
        </button>
      ) : variant === "full" ? (
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-gray-700 hover:border-[#C9A227] rounded-xl text-sm font-semibold text-[#0A2342] dark:text-gray-200 transition-colors cursor-pointer whitespace-nowrap bg-white dark:bg-gray-800"
        >
          <i className="ri-share-forward-line text-[#C9A227]" />
          Partager
        </button>
      ) : (
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          title="Partager ce projet"
        >
          <i className="ri-share-forward-line text-sm" />
          <span className="hidden sm:inline">Partager</span>
        </button>
      )}

      {/* Dropdown */}
      {open && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute right-0 top-full mt-2 w-60 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-fadeInDown"
            style={{ boxShadow: "0 8px 32px rgba(10,35,66,0.15)" }}
          >
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
              <p className="text-xs font-bold text-[#0A2342] dark:text-gray-100 uppercase tracking-wider">Partager ce projet</p>
            </div>

            {/* WhatsApp */}
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-green-500">
                <i className="ri-whatsapp-line text-white text-base" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0A2342] dark:text-gray-100">WhatsApp</p>
                <p className="text-xs text-gray-400">Envoyer via WhatsApp</p>
              </div>
            </a>

            {/* Facebook */}
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#1877F2]">
                <i className="ri-facebook-fill text-white text-base" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0A2342] dark:text-gray-100">Facebook</p>
                <p className="text-xs text-gray-400">Partager sur Facebook</p>
              </div>
            </a>

            {/* Email */}
            <a
              href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${description}\n\nVoir le projet : ${shareUrl}`)}`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#0A2342]">
                <i className="ri-mail-line text-white text-base" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0A2342] dark:text-gray-100">Email</p>
                <p className="text-xs text-gray-400">Envoyer par email</p>
              </div>
            </a>

            {/* Native share (mobile) */}
            {hasMobileShare && (
              <button
                onClick={() => { handleNativeShare(); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#C9A227]">
                  <i className="ri-share-2-line text-[#0A2342] text-base" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0A2342] dark:text-gray-100">Plus d&apos;options</p>
                  <p className="text-xs text-gray-400">Partager autrement</p>
                </div>
              </button>
            )}

            {/* Copy link */}
            <div className="border-t border-gray-100 dark:border-gray-700 p-3">
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                <p className="flex-1 text-xs text-gray-500 dark:text-gray-400 truncate font-mono">{shareUrl.replace(/^https?:\/\//, "")}</p>
                <button
                  onClick={handleCopy}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    copied
                      ? "bg-emerald-500 text-white"
                      : "bg-[#0A2342] dark:bg-[#C9A227] text-white dark:text-[#0A2342] hover:opacity-90"
                  }`}
                >
                  <i className={copied ? "ri-check-line" : "ri-file-copy-line"} />
                  {copied ? "Copié !" : "Copier"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
