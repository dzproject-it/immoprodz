import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Format NRC algérien : WW/AA-NNNNNNN (ex: 16/00-1234567)
// WW = code wilaya (01-58), AA = année (2 chiffres), NNNNNNN = numéro séquentiel
const NRC_REGEX = /^(\d{1,2})\/(\d{2})-(\d{5,8})[A-Z]?$/;

const WILAYA_CODES: Record<string, string> = {
  "01": "Adrar", "02": "Chlef", "03": "Laghouat", "04": "Oum El Bouaghi",
  "05": "Batna", "06": "Béjaïa", "07": "Biskra", "08": "Béchar",
  "09": "Blida", "10": "Bouira", "11": "Tamanrasset", "12": "Tébessa",
  "13": "Tlemcen", "14": "Tiaret", "15": "Tizi Ouzou", "16": "Alger",
  "17": "Djelfa", "18": "Jijel", "19": "Sétif", "20": "Saïda",
  "21": "Skikda", "22": "Sidi Bel Abbès", "23": "Annaba", "24": "Guelma",
  "25": "Constantine", "26": "Médéa", "27": "Mostaganem", "28": "M'Sila",
  "29": "Mascara", "30": "Ouargla", "31": "Oran", "32": "El Bayadh",
  "33": "Illizi", "34": "Bordj Bou Arréridj", "35": "Boumerdès", "36": "El Tarf",
  "37": "Tindouf", "38": "Tissemsilt", "39": "El Oued", "40": "Khenchela",
  "41": "Souk Ahras", "42": "Tipaza", "43": "Mila", "44": "Aïn Defla",
  "45": "Naâma", "46": "Aïn Témouchent", "47": "Ghardaïa", "48": "Relizane",
  "49": "Timimoun", "50": "Bordj Badji Mokhtar", "51": "Ouled Djellal",
  "52": "Béni Abbès", "53": "In Salah", "54": "In Guezzam", "55": "Touggourt",
  "56": "Djanet", "57": "El M'Ghair", "58": "El Meniaa",
};

interface VerifyNRCRequest {
  nrc: string;
  societe?: string;
  wilaya?: string;
}

interface VerifyNRCResponse {
  valid: boolean;
  formatted?: string;
  wilaya_code?: string;
  wilaya_name?: string;
  year?: string;
  numero?: string;
  message: string;
  warnings?: string[];
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body: VerifyNRCRequest = await req.json();
    const { nrc, societe, wilaya } = body;

    if (!nrc) {
      return new Response(
        JSON.stringify({ valid: false, message: "Le numéro RC est requis." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Nettoyer le NRC (supprimer espaces)
    const cleanNRC = nrc.trim().replace(/\s+/g, "");

    // Vérifier le format
    const match = cleanNRC.match(NRC_REGEX);
    if (!match) {
      return new Response(
        JSON.stringify({
          valid: false,
          message: "Format invalide. Le NRC doit être au format WW/AA-NNNNNNN (ex: 16/00-1234567).",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    const [, wilayaCode, year, numero] = match;
    const paddedCode = wilayaCode.padStart(2, "0");
    const warnings: string[] = [];

    // Vérifier le code wilaya
    const wilayaName = WILAYA_CODES[paddedCode];
    if (!wilayaName) {
      return new Response(
        JSON.stringify({
          valid: false,
          message: `Code wilaya invalide : ${paddedCode}. Les codes valides sont de 01 à 58.`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Vérifier l'année (doit être entre 70 et l'année actuelle)
    const currentYear = new Date().getFullYear() % 100;
    const nrcYear = parseInt(year, 10);
    if (nrcYear > currentYear) {
      warnings.push(`L'année ${year} semble être dans le futur. Vérifiez votre NRC.`);
    }

    // Vérifier cohérence wilaya si fournie
    if (wilaya && wilayaName) {
      const normalizeStr = (s: string) =>
        s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (!normalizeStr(wilaya).includes(normalizeStr(wilayaName)) &&
          !normalizeStr(wilayaName).includes(normalizeStr(wilaya))) {
        warnings.push(
          `Le code wilaya du NRC (${wilayaName}) ne correspond pas à la wilaya sélectionnée (${wilaya}).`
        );
      }
    }

    // Vérifier longueur du numéro séquentiel
    if (numero.length < 5) {
      warnings.push("Le numéro séquentiel semble trop court.");
    }

    const formatted = `${paddedCode}/${year}-${numero}`;

    const response: VerifyNRCResponse = {
      valid: true,
      formatted,
      wilaya_code: paddedCode,
      wilaya_name: wilayaName,
      year,
      numero,
      message: warnings.length > 0
        ? `NRC valide avec avertissements.`
        : `NRC valide — Wilaya : ${wilayaName}, Année : 20${year}`,
      warnings: warnings.length > 0 ? warnings : undefined,
    };

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (err) {
    return new Response(
      JSON.stringify({ valid: false, message: "Erreur interne du serveur." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
