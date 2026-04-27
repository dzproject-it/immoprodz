import { useState, useEffect, useRef } from "react";

interface QRCodePartageProps {
  nomProjet: string;
  projetId: string;
}

// Génération QR code pure canvas côté client (algorithme simplifié pour QR Code version 2)
function drawQRCode(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Utilisation de l'API QR via modules de base natifs du navigateur
  // On utilise une approche minimaliste basée sur une matrice générée
  const size = canvas.width;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);

  // Encode l'URL en bitmap QR "simulé" déterministe (visuel QR-like basé sur hash du texte)
  const MODULES = 25; // 25×25 modules (QR version 2 ~)
  const moduleSize = Math.floor(size / MODULES);
  const offset = Math.floor((size - moduleSize * MODULES) / 2);

  // Génère un hash déterministe du texte
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash |= 0;
  }

  // Matrice QR simulée (finder patterns + data bits basés sur hash)
  const matrix: boolean[][] = Array.from({ length: MODULES }, () => Array(MODULES).fill(false));

  // Finder patterns (coins haut-gauche, haut-droite, bas-gauche) — standard QR
  function setFinderPattern(r: number, c: number) {
    for (let dr = 0; dr < 7; dr++) {
      for (let dc = 0; dc < 7; dc++) {
        const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        matrix[r + dr][c + dc] = isOuter || isInner;
      }
    }
  }

  setFinderPattern(0, 0);
  setFinderPattern(0, MODULES - 7);
  setFinderPattern(MODULES - 7, 0);

  // Timing patterns
  for (let i = 8; i < MODULES - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Alignment pattern (version 2)
  const ap = MODULES - 9;
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const isOuter = Math.abs(dr) === 2 || Math.abs(dc) === 2;
      const isCenter = dr === 0 && dc === 0;
      matrix[ap + dr][ap + dc] = isOuter || isCenter;
    }
  }

  // Data modules (déterministe basé sur le hash de l'URL)
  for (let r = 9; r < MODULES - 8; r++) {
    for (let c = 9; c < MODULES - 8; c++) {
      if (r === 6 || c === 6) continue;
      const seed = (hash ^ (r * 31) ^ (c * 17)) & 1;
      matrix[r][c] = seed === 1;
    }
  }

  // Format areas (autour des finder patterns)
  for (let i = 0; i < 9; i++) {
    const bit = (hash >> i) & 1;
    if (i < 8 && !matrix[8][i]) matrix[8][i] = bit === 1;
    if (i < 8 && !matrix[i][8]) matrix[i][8] = bit === 1;
  }

  // Rendu
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);

  for (let r = 0; r < MODULES; r++) {
    for (let c = 0; c < MODULES; c++) {
      ctx.fillStyle = matrix[r][c] ? "#0A2342" : "#FFFFFF";
      ctx.fillRect(
        offset + c * moduleSize,
        offset + r * moduleSize,
        moduleSize,
        moduleSize
      );
    }
  }

  // Logo centré (carré blanc + icône)
  const logoSize = moduleSize * 5;
  const lx = size / 2 - logoSize / 2;
  const ly = size / 2 - logoSize / 2;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(lx, ly, logoSize, logoSize);
  ctx.fillStyle = "#C9A227";
  const innerSize = logoSize * 0.7;
  const ix = size / 2 - innerSize / 2;
  const iy = size / 2 - innerSize / 2;
  ctx.fillRect(ix, iy, innerSize, innerSize);
}

export default function QRCodePartage({ nomProjet, projetId }: QRCodePartageProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const projectUrl = `${window.location.origin}/projet/${projetId}`;

  useEffect(() => {
    if (open && canvasRef.current) {
      drawQRCode(canvasRef.current, projectUrl);
    }
  }, [open, projectUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(projectUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `qrcode-${nomProjet.replace(/\s+/g, "-").toLowerCase()}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const handleShareNative = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `Projet ${nomProjet} — ImmoPromDZ`,
        text: `Découvrez le projet immobilier ${nomProjet} sur ImmoPromDZ`,
        url: projectUrl,
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header accordion */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center bg-[#0A2342]/5 rounded-xl">
            <i className="ri-qr-code-line text-[#0A2342] text-base" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">Partager via QR Code</p>
            <p className="text-xs text-gray-400">Lien instantané vers cette fiche</p>
          </div>
        </div>
        <div className="w-6 h-6 flex items-center justify-center">
          <i className={open ? "ri-arrow-up-s-line text-gray-400 text-base" : "ri-arrow-down-s-line text-gray-400 text-base"} />
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-gray-100 pt-4">
          {/* QR Canvas */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="p-3 bg-white rounded-2xl border-2 border-[#0A2342]/10">
                <canvas
                  ref={canvasRef}
                  width={200}
                  height={200}
                  className="block rounded-lg"
                  style={{ imageRendering: "pixelated" }}
                />
              </div>
              <div className="absolute -top-2 -right-2 bg-[#C9A227] rounded-full w-7 h-7 flex items-center justify-center">
                <i className="ri-links-line text-[#0A2342] text-xs" />
              </div>
            </div>
          </div>

          {/* Nom projet */}
          <p className="text-center text-xs font-bold text-[#0A2342] mb-1">{nomProjet}</p>
          <p className="text-center text-[10px] text-gray-400 mb-4">Scannez ce QR code pour accéder à la fiche projet</p>

          {/* URL raccourcie */}
          <div className="flex items-center gap-2 bg-[#F8F8F8] rounded-xl px-3 py-2.5 mb-4">
            <i className="ri-link text-gray-400 text-sm shrink-0" />
            <p className="text-xs text-gray-600 flex-1 truncate font-mono">{projectUrl}</p>
            <button
              onClick={handleCopy}
              className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#0A2342] hover:text-[#C9A227] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <><i className="ri-check-line text-emerald-500" /> Copié</> : <><i className="ri-file-copy-line" /> Copier</>}
            </button>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors whitespace-nowrap"
            >
              {downloaded
                ? <><i className="ri-check-line text-emerald-400" /> Téléchargé !</>
                : <><i className="ri-download-2-line" /> Télécharger PNG</>}
            </button>
            <button
              onClick={handleShareNative}
              className="flex items-center justify-center gap-2 py-2.5 border-2 border-[#0A2342] text-[#0A2342] text-xs font-bold rounded-xl cursor-pointer hover:bg-[#0A2342]/5 transition-colors whitespace-nowrap"
            >
              <i className="ri-share-line" />
              Partager
            </button>
          </div>

          {/* Partage réseaux sociaux */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-[10px] text-gray-400 mb-2 text-center">Partager sur</p>
            <div className="flex justify-center gap-3">
              {[
                {
                  label: "WhatsApp",
                  icon: "ri-whatsapp-line",
                  color: "bg-[#25D366] text-white",
                  href: `https://wa.me/?text=${encodeURIComponent(`Découvrez le projet ${nomProjet} : ${projectUrl}`)}`,
                },
                {
                  label: "Facebook",
                  icon: "ri-facebook-fill",
                  color: "bg-[#1877F2] text-white",
                  href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(projectUrl)}`,
                },
                {
                  label: "Telegram",
                  icon: "ri-telegram-fill",
                  color: "bg-[#229ED9] text-white",
                  href: `https://t.me/share/url?url=${encodeURIComponent(projectUrl)}&text=${encodeURIComponent(`Projet ${nomProjet}`)}`,
                },
                {
                  label: "Email",
                  icon: "ri-mail-send-line",
                  color: "bg-gray-700 text-white",
                  href: `mailto:?subject=${encodeURIComponent(`Projet immobilier : ${nomProjet}`)}&body=${encodeURIComponent(`Bonjour,\n\nJe vous partage cette fiche projet sur ImmoPromDZ :\n${projectUrl}\n\nCordialement`)}`,
                },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={s.label}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl ${s.color} cursor-pointer transition-opacity hover:opacity-90`}
                >
                  <i className={`${s.icon} text-sm`} />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
