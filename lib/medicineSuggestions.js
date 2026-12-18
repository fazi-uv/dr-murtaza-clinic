// Medicine name suggestions for scanner Search (Faraz 19 Dec 2026).
// Suggestions are only choices for the user to confirm by tapping —
// nothing is searched or assumed until the user picks one.
export const MEDICINE_SUGGESTIONS = [
  // Homeopathic remedies
  "Ignatia Amara", "Arnica Montana", "Magnesia Phosphorica", "Nux Vomica",
  "Pulsatilla", "Bryonia", "Rhus Toxicodendron", "Calcarea Carbonica",
  "Belladonna", "Aconitum Napellus", "Chamomilla", "Apis Mellifica",
  "Ledum Palustre", "Hypericum", "Calendula", "Gelsemium", "Lycopodium",
  "Sulphur", "Silicea", "Natrum Muriaticum", "Phosphorus",
  "Hepar Sulphuris", "Mercurius Solubilis", "Cantharis", "Colocynthis",
  "China Officinalis", "Ipecacuanha", "Antimonium Tartaricum", "Drosera",
  "Spongia Tosta", "Ferrum Phosphoricum", "Kali Bichromicum",
  "Allium Cepa", "Euphrasia", "Ruta Graveolens", "Symphytum",
  "Staphysagria", "Sepia", "Lachesis", "Thuja Occidentalis", "Graphites",
  "Petroleum", "Dulcamara", "Argentum Nitricum", "Carbo Vegetabilis",
  "Veratrum Album", "Podophyllum", "Aloe Socotrina", "Hamamelis",
  "Millefolium", "Eupatorium Perfoliatum", "Baptisia", "Pyrogenium",
  "Coffea Cruda", "Passiflora", "Valeriana", "Zincum Metallicum",
  "Cuprum Metallicum", "Stramonium", "Hyoscyamus", "Baryta Carbonica",
  "Calcarea Phosphorica", "Calcarea Fluorica", "Kali Phosphoricum",
  "Natrum Phosphoricum", "Natrum Sulphuricum", "Magnesia Carbonica",
  "Magnesia Muriatica", "Borax", "Kreosotum", "Nitricum Acidum",
  "Chelidonium", "Carduus Marianus", "Berberis Vulgaris",
  "Sarsaparilla", "Urtica Urens", "Ocimum Canum", "Plantago Major",
  "Spigelia", "Verbascum",
  // Common allopathic medicines / brands
  "Panadol", "Paracetamol", "Acetaminophen", "Tylenol", "Calpol",
  "Brufen", "Ibuprofen", "Advil", "Disprin", "Aspirin", "Ponstan",
  "Cataflam", "Diclofenac", "Voltaren", "Naproxen", "Flagyl",
  "Metronidazole", "Augmentin", "Amoxicillin", "Keflex", "Cephalexin",
  "Zithromax", "Azithromycin", "Ciprofloxacin", "Levofloxacin",
  "Doxycycline", "Clarithromycin", "Cefixime", "Rigix", "Cetirizine",
  "Zyrtec", "Loratadine", "Telfast", "Fexofenadine", "Benadryl",
  "Gravinate", "Ventolin", "Salbutamol", "Singulair", "Montelukast",
  "Risek", "Omeprazole", "Nexum", "Esomeprazole", "Famotidine",
  "Glucophage", "Metformin", "Norvasc", "Amlodipine", "Concor",
  "Bisoprolol", "Atenolol", "Lasix", "Furosemide", "Lipitor",
  "Atorvastatin", "Crestor", "Rosuvastatin", "Plavix", "Clopidogrel",
  "Levothyroxine", "Diflucan", "Fluconazole", "Tamiflu", "Oseltamivir",
  "Lyrica", "Pregabalin", "Zoloft", "Sertraline", "Lexapro",
  "Escitalopram", "Prozac", "Fluoxetine", "Prednisolone",
  "Dexamethasone", "Albendazole", "Mebendazole", "Acyclovir",
];

function norm(s) {
  // Same potency normalization as the lookup API (Faraz 19 Dec 2026):
  // typing "Arnica D6" / "Ignatia 30C" still suggests the bare remedy.
  return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()
    .replace(/\bvitamin\s+d\d+\b/g, "vitamin")
    .replace(/\b(mother tinctures?|homeopathic|homoeopathic|mt)\b/g, "")
    .replace(/\b(?:\d+\s*(?:d|x|c|ch|lm|m)|(?:d|x|c|ch|lm)\s*\d+|cm|lm|q)\b/g, "")
    .replace(/\b\d+\b/g, "")
    .replace(/\b(d|x|c|ch|q)\b/g, "")
    .replace(/\s+/g, " ").trim();
}

function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}

function isSubsequence(needle, hay) {
  let i = 0;
  for (const ch of hay) if (ch === needle[i]) i++;
  return i >= needle.length;
}

// Fuzzy/partial matching, best first. Exact full match is excluded
// (no need to suggest what the user already typed exactly).
export function suggestMedicines(query, limit = 6) {
  const q = norm(query);
  if (q.length < 2) return [];
  const scored = [];
  for (const name of MEDICINE_SUGGESTIONS) {
    const n = norm(name);
    if (n === q) continue;
    let score = -1;
    if (n.startsWith(q)) score = 100 - n.length;
    else if (n.split(" ").some((w) => w.startsWith(q))) score = 80 - n.length;
    else if (n.includes(q)) score = 60 - n.length;
    else if (q.length >= 4 && editDistance(q, n) <= 2) score = 50 - editDistance(q, n) * 5;
    else if (q.length >= 4 && n.split(" ").some((w) => editDistance(q, w) <= 2)) score = 45;
    else if (q.length >= 3 && isSubsequence(q.replace(/ /g, ""), n.replace(/ /g, ""))) score = 30 - n.length;
    if (score >= 0) scored.push({ name, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.name);
}
