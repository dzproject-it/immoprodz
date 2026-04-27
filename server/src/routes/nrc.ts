import { Router } from "express";

const router = Router();

// Carte des 58 wilayas algériennes
const WILAYAS: Record<string, string> = {
  "01":"Adrar","02":"Chlef","03":"Laghouat","04":"Oum El Bouaghi","05":"Batna",
  "06":"Béjaïa","07":"Biskra","08":"Béchar","09":"Blida","10":"Bouira",
  "11":"Tamanrasset","12":"Tébessa","13":"Tlemcen","14":"Tiaret","15":"Tizi Ouzou",
  "16":"Alger","17":"Djelfa","18":"Jijel","19":"Sétif","20":"Saïda",
  "21":"Skikda","22":"Sidi Bel Abbès","23":"Annaba","24":"Guelma","25":"Constantine",
  "26":"Médéa","27":"Mostaganem","28":"M'Sila","29":"Mascara","30":"Ouargla",
  "31":"Oran","32":"El Bayadh","33":"Illizi","34":"Bordj Bou Arréridj","35":"Boumerdès",
  "36":"El Tarf","37":"Tindouf","38":"Tissemsilt","39":"El Oued","40":"Khenchela",
  "41":"Souk Ahras","42":"Tipaza","43":"Mila","44":"Aïn Defla","45":"Naâma",
  "46":"Aïn Témouchent","47":"Ghardaïa","48":"Relizane","49":"Timimoun","50":"Bordj Badji Mokhtar",
  "51":"Ouled Djellal","52":"Béni Abbès","53":"In Salah","54":"In Guezzam","55":"Touggourt",
  "56":"Djanet","57":"El M'Ghair","58":"El Meniaa",
};

// POST /verify-nrc
router.post("/", (req, res) => {
  const { nrc, wilaya } = req.body as { nrc: string; wilaya?: string };
  if (!nrc) { res.status(400).json({ error: "NRC requis" }); return; }

  const clean = nrc.trim().toUpperCase();
  const regex = /^(\d{1,2})\/(\d{2})-(\d{5,8})[A-Z]?$/;
  const match = regex.exec(clean);

  if (!match) {
    res.json({ valid: false, message: "Format invalide. Attendu: WW/AA-NNNNNNN" });
    return;
  }

  const [, w, year, numero] = match;
  const wilayaCode = w.padStart(2, "0");
  const wilayaName = WILAYAS[wilayaCode];

  if (!wilayaName) {
    res.json({ valid: false, message: `Code wilaya invalide: ${wilayaCode}` });
    return;
  }

  const currentYear = new Date().getFullYear() % 100;
  if (parseInt(year) > currentYear) {
    res.json({ valid: false, message: "Année dans le futur" });
    return;
  }

  const warnings: string[] = [];
  if (wilaya && wilayaName.toLowerCase() !== wilaya.toLowerCase()) {
    warnings.push(`Wilaya du NRC (${wilayaName}) ≠ wilaya saisie (${wilaya})`);
  }

  res.json({
    valid: true,
    formatted: `${wilayaCode}/${year}-${numero}`,
    wilaya_code: wilayaCode,
    wilaya_name: wilayaName,
    year: `20${year}`,
    numero,
    message: "NRC valide",
    warnings,
  });
});

export default router;
