import { googleGroundedInfo } from "../../../lib/googleGrounding";

export const runtime = "nodejs";

// General-information lookup by medicine name from openFDA drug labels
// (free, no API key). Returns label purpose/indications text only —
// no diagnosis, no prescribing, no dosage instructions.
function clean(text, max) {
  return String(text || "").replace(/\s+/g, " ").trim().slice(0, max);
}

// Brand / non-US names (incl. common Pakistani brands) -> US label name.
const ALIASES = {
  paracetamol: "acetaminophen", panadol: "acetaminophen", calpol: "acetaminophen",
  disprol: "acetaminophen", tylenol: "acetaminophen", febrol: "acetaminophen",
  brufen: "ibuprofen", arinac: "ibuprofen", advil: "ibuprofen", motrin: "ibuprofen",
  disprin: "aspirin", ponstan: "mefenamic acid", cataflam: "diclofenac",
  voltaren: "diclofenac", dicloran: "diclofenac", naproxen: "naproxen",
  flagyl: "metronidazole", augmentin: "amoxicillin", amoxil: "amoxicillin",
  keflex: "cephalexin", zithromax: "azithromycin", azomax: "azithromycin",
  cipro: "ciprofloxacin", ciprofloxacin: "ciprofloxacin", levofloxacin: "levofloxacin",
  doxycycline: "doxycycline", clarithromycin: "clarithromycin", cefixime: "cefixime",
  rigix: "cetirizine", zyrtec: "cetirizine", claritin: "loratadine",
  telfast: "fexofenadine", benadryl: "diphenhydramine", gravinate: "dimenhydrinate",
  ventolin: "albuterol", salbutamol: "albuterol", singulair: "montelukast",
  risek: "omeprazole", nexum: "esomeprazole", pepcid: "famotidine",
  glucophage: "metformin", norvasc: "amlodipine", concor: "bisoprolol",
  tenormin: "atenolol", lasix: "furosemide", lipitor: "atorvastatin",
  crestor: "rosuvastatin", plavix: "clopidogrel", synthroid: "levothyroxine",
  thyroxine: "levothyroxine", eltrosin: "levothyroxine", thyronorm: "levothyroxine",
  diflucan: "fluconazole", tamiflu: "oseltamivir", lyrica: "pregabalin",
  zoloft: "sertraline", lexapro: "escitalopram", prozac: "fluoxetine",
  deltacortril: "prednisolone", decadron: "dexamethasone",
  albendazole: "albendazole", mebendazole: "mebendazole", acyclovir: "acyclovir",
};

// Homeopathic remedies (Faraz 19 Dec 2026): a typed homeopathic name must
// NEVER fall through to openFDA, where a similar allopathic name gives a
// wrong use (e.g. "Magnesia ..." matching stomach antacid labels).
// Only exact, well-known remedies get cautious traditional-use wording;
// anything else homeopathic/ambiguous returns an uncertain result that
// asks for the full exact name / clear picture instead of guessing.
const HOMEOPATHIC = {
  "arnica montana": "Traditionally used in homeopathy for bruises, soreness and minor injury discomfort.",
  "arnica": "Traditionally used in homeopathy for bruises, soreness and minor injury discomfort.",
  "magnesia phosphorica": "Traditionally used in homeopathy for cramps and spasmodic, shooting pains.",
  "mag phos": "Traditionally used in homeopathy for cramps and spasmodic, shooting pains.",
  "nux vomica": "Traditionally used in homeopathy for digestive upset and irritability after overindulgence.",
  "pulsatilla": "Traditionally used in homeopathy for colds with thick discharge and changeable symptoms.",
  "bryonia": "Traditionally used in homeopathy for dry cough and pains that worsen with movement.",
  "rhus toxicodendron": "Traditionally used in homeopathy for stiff, aching joints and skin eruptions.",
  "rhus tox": "Traditionally used in homeopathy for stiff, aching joints and skin eruptions.",
  "calcarea carbonica": "Traditionally used in homeopathy for slow development, sweating and chilliness in some constitutions.",
  "belladonna": "Traditionally used in homeopathy for sudden high fever with redness and throbbing pain.",
  "aconitum napellus": "Traditionally used in homeopathy for sudden onset of fever, fear and restlessness.",
  "aconite": "Traditionally used in homeopathy for sudden onset of fever, fear and restlessness.",
  "chamomilla": "Traditionally used in homeopathy for teething pain and irritability in children.",
  "apis mellifica": "Traditionally used in homeopathy for swelling, stinging pain and allergic-type reactions.",
  "ledum palustre": "Traditionally used in homeopathy for puncture wounds and insect bites.",
  "hypericum": "Traditionally used in homeopathy for nerve-rich area injuries and shooting pains.",
  "calendula": "Traditionally used in homeopathy for minor cuts, wounds and skin healing support.",
  "gelsemium": "Traditionally used in homeopathy for flu-like weakness, drowsiness and anticipatory anxiety.",
  "ignatia": "Traditionally used in homeopathy for emotional distress, grief, stress and sighing.",
  "ignatia amara": "Traditionally used in homeopathy for emotional distress, grief, stress and sighing.",
  "lycopodium": "Traditionally used in homeopathy for bloating and digestive weakness.",
  "sulphur": "Traditionally used in homeopathy for itchy skin conditions and burning sensations.",
  "silicea": "Traditionally used in homeopathy for slow-healing skin, brittle nails and splinters.",
  "natrum muriaticum": "Traditionally used in homeopathy for headaches, cold sores and grief held inwardly.",
  "phosphorus": "Traditionally used in homeopathy for bleeding tendency, cough and anxiety.",
  "hepar sulphuris": "Traditionally used in homeopathy for painful, sensitive suppurating conditions.",
  "mercurius solubilis": "Traditionally used in homeopathy for sore throat, mouth ulcers and excess salivation.",
  "cantharis": "Traditionally used in homeopathy for burning urinary discomfort.",
  "colocynthis": "Traditionally used in homeopathy for cramping abdominal pain relieved by pressure.",
  "china officinalis": "Traditionally used in homeopathy for weakness after fluid loss and bloating.",
  "ipecacuanha": "Traditionally used in homeopathy for persistent nausea and vomiting.",
  "antimonium tartaricum": "Traditionally used in homeopathy for rattling cough with difficult expectoration.",
  "drosera": "Traditionally used in homeopathy for spasmodic, barking cough.",
  "spongia tosta": "Traditionally used in homeopathy for dry, croupy cough.",
  "ferrum phosphoricum": "Traditionally used in homeopathy for early stages of fever and inflammation.",
  "kali bichromicum": "Traditionally used in homeopathy for thick, stringy nasal discharge and sinus congestion.",
  "allium cepa": "Traditionally used in homeopathy for watery cold with burning nasal discharge.",
  "euphrasia": "Traditionally used in homeopathy for eye irritation with watery discharge.",
  "ruta graveolens": "Traditionally used in homeopathy for tendon and ligament strain.",
  "symphytum": "Traditionally used in homeopathy for bone injury recovery support.",
  "staphysagria": "Traditionally used in homeopathy for suppressed anger and post-surgical pain.",
  "sepia": "Traditionally used in homeopathy for hormonal and menstrual complaints with exhaustion.",
  "lachesis": "Traditionally used in homeopathy for throat and hormonal complaints worse after sleep.",
  "thu ja": "Traditionally used in homeopathy for warts and skin growths.",
  "thuja occidentalis": "Traditionally used in homeopathy for warts and skin growths.",
  "graphites": "Traditionally used in homeopathy for cracked, oozing skin eruptions.",
  "petroleum": "Traditionally used in homeopathy for dry, cracked skin worse in winter.",
  "dulcamara": "Traditionally used in homeopathy for complaints from damp, cold weather.",
  "argentum nitricum": "Traditionally used in homeopathy for anticipatory anxiety and digestive upset.",
  "carbo vegetabilis": "Traditionally used in homeopathy for bloating, gas and sluggish digestion.",
  "veratrum album": "Traditionally used in homeopathy for severe diarrhoea and vomiting with cold sweat.",
  "podophyllum": "Traditionally used in homeopathy for watery diarrhoea.",
  "aloe socotrina": "Traditionally used in homeopathy for urgent diarrhoea and haemorrhoids.",
  "hamamelis": "Traditionally used in homeopathy for varicose veins and bruising.",
  "millefolium": "Traditionally used in homeopathy for bleeding from minor injuries.",
  "eupatorium perfoliatum": "Traditionally used in homeopathy for flu with deep bone aches.",
  "baptisia": "Traditionally used in homeopathy for severe flu-like prostration.",
  "pyrogenium": "Traditionally used in homeopathy for septic fever states.",
  "tarentula hispanica": "Traditionally used in homeopathy for restlessness and nervous excitement.",
  "coffea cruda": "Traditionally used in homeopathy for sleeplessness from an overactive mind.",
  "passiflora": "Traditionally used in homeopathy for restlessness and sleeplessness.",
  "valeriana": "Traditionally used in homeopathy for nervous restlessness and insomnia.",
  "zincum metallicum": "Traditionally used in homeopathy for restless legs and nervous exhaustion.",
  "cuprum metallicum": "Traditionally used in homeopathy for severe cramps and spasms.",
  "cicuta virosa": "Traditionally used in homeopathy for convulsive conditions.",
  "stramonium": "Traditionally used in homeopathy for fear, agitation and night terrors.",
  "hyoscyamus": "Traditionally used in homeopathy for agitation, jealousy and sleeplessness.",
  "opium": "Traditionally used in homeopathy for drowsiness, constipation and shock after fright.",
  "cannabis indica": "Traditionally used in homeopathy for altered perception and anxiety states.",
  "agaricus muscarius": "Traditionally used in homeopathy for twitching and chilblain-type itching.",
  "baryta carbonica": "Traditionally used in homeopathy for slow development and enlarged tonsils in children.",
  "calcarea phosphorica": "Traditionally used in homeopathy for bone growth and delayed dentition.",
  "calcarea fluorica": "Traditionally used in homeopathy for hard swellings and dental enamel weakness.",
  "kali phosphoricum": "Traditionally used in homeopathy for nervous exhaustion and mental fatigue.",
  "natrum phosphoricum": "Traditionally used in homeopathy for acidity and sour eructations.",
  "natrum sulphuricum": "Traditionally used in homeopathy for complaints worse in damp weather and asthma.",
  "magnesia carbonica": "Traditionally used in homeopathy for sour diarrhoea and digestive complaints in infants.",
  "magnesia muriatica": "Traditionally used in homeopathy for liver and constipation complaints.",
  "borax": "Traditionally used in homeopathy for mouth ulcers and fear of downward motion.",
  "kreosotum": "Traditionally used in homeopathy for dental decay pain and offensive discharges.",
  "nitricum acidum": "Traditionally used in homeopathy for splinter-like pains and fissures.",
  "fluoricum acidum": "Traditionally used in homeopathy for varicose veins and bone complaints.",
  "iodum": "Traditionally used in homeopathy for thyroid-type complaints with restlessness and hunger.",
  "spigelia": "Traditionally used in homeopathy for neuralgic and eye pains.",
  "verbascum": "Traditionally used in homeopathy for facial neuralgia and ear complaints.",
  "plantago major": "Traditionally used in homeopathy for toothache and earache.",
  "chelidonium": "Traditionally used in homeopathy for liver and gallbladder-type complaints.",
  "carduus marianus": "Traditionally used in homeopathy for liver congestion and varicose veins.",
  "berberis vulgaris": "Traditionally used in homeopathy for kidney and urinary tract complaints.",
  "ocimum canum": "Traditionally used in homeopathy for kidney stone-type pains.",
  "sarsaparilla": "Traditionally used in homeopathy for urinary pain at the end of urination.",
  "apis": "Traditionally used in homeopathy for swelling, stinging pain and allergic-type reactions.",
  "urtica urens": "Traditionally used in homeopathy for hives and minor burns.",
  "radium bromatum": "Traditionally used in homeopathy for rheumatic pains and skin eruptions.",
  "x ray": "Traditionally used in homeopathy for skin conditions after radiation exposure.",
  "xray": "Traditionally used in homeopathy for skin conditions after radiation exposure.",
};
const HOMEOPATHIC_HINTS = ["homeopathic","homoeopathic","mother tincture","mother tinctures","biochemic","schuessler","tissue salt","dilution","globules","pellets"];
// Single words that are ambiguous between systems — never guess from these.
const AMBIGUOUS = new Set(["magnesia","calcarea","natrum","kali","ferrum","sulphur","phosphorus","china","apis","arnica","belladonna","aconite","opium","iodum","borax","silicea","graphites","sepia","lachesis","gelsemium","bryonia","pulsatilla","chamomilla","calendula","hypericum","ledum","cantharis","drosera","spongia","dulcamara","petroleum","hamamelis","millefolium","baptisia","coffea","passiflora","valeriana","chelidonium","sarsaparilla","verbascum","spigelia"]);
// Homeopathic potency tokens in every common notation (Faraz 19 Dec 2026:
// "Arnica D6" typed search failed while scanning worked). Strip them all
// before remedy matching so any potency resolves to the remedy itself:
// D6 / 6D / D 6, 6X / 3X, 30C / 30CH, 200, 1M / 10M / CM, LM1, Q,
// mother tincture. Vitamin D2/D3 is allopathic, never a D-potency.
const POTENCY_RE = /\b(?:\d+\s*(?:d|x|c|ch|lm|m)|(?:d|x|c|ch|lm)\s*\d+|cm|lm|q)\b/g;
function normName(raw) {
  return raw.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()
    .replace(/\bx ray\b/g, "xray")
    .replace(/\bvitamin\s+d\d+\b/g, "vitamin")
    .replace(/\b(mother tinctures?|homeopathic|homoeopathic|tablets?|globules|pellets|drops?|mt)\b/g, "")
    .replace(POTENCY_RE, "")
    .replace(/\b\d+\b/g, "")
    .replace(/\b(d|x|c|ch|q)\b/g, "")
    .replace(/\s+/g, " ").trim();
}
function potencyOf(raw) {
  const m = raw.match(/\b(?:\d+\s*(?:d|x|c|ch|lm|m)|(?:d|x|c|ch|lm)\s*\d+|cm|q)\b/i)
    || raw.match(/\bmother tincture\b/i);
  return m ? m[0].replace(/\s+/g, "").toUpperCase().replace("MOTHERTINCTURE", "Mother Tincture") : "";
}

// Did-you-mean choices (user confirms by tapping; never auto-searched).
function didYouMean(raw) {
  const q = normName(raw);
  if (q.length < 2) return [];
  const title = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());
  const pool = [...new Set([...Object.keys(HOMEOPATHIC), ...Object.keys(ALIASES)])];
  const dist = (a, b) => {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  };
  return pool
    .filter((n) => n !== q && (n.startsWith(q) || n.split(" ").some((w) => w.startsWith(q)) || n.includes(q) || (q.length >= 4 && dist(q, n) <= 2)))
    .sort((a, b) => a.length - b.length)
    .slice(0, 6)
    .map(title);
}

const FORM_WORDS = new Set(["syrup","pediatric","paediatric","suspension","tablet","tablets","capsule","capsules","drops","cream","ointment","gel","injection","solution","forte","extra","plus","ds","sr","er","xr","mg","ml","g","mcg","iu","w/v","oral"]);

function resolveName(raw) {
  const lower = raw.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  // Alias anywhere in the full name, e.g. "Brufen Pediatric Syrup" -> ibuprofen.
  for (const [brand, generic] of Object.entries(ALIASES)) {
    if (new RegExp(`\\b${brand}\\b`).test(lower)) return generic;
  }
  // Strip form/dose words: "Ibuprofen 100mg/5ml Syrup" -> "ibuprofen".
  const words = lower.split(" ").filter((w) => w && !FORM_WORDS.has(w) && !/^\d+$/.test(w));
  return words.join(" ") || raw;
}

export async function GET(req) {
  const raw = (new URL(req.url).searchParams.get("name") || "").trim().slice(0, 80);
  if (!raw) return Response.json({ error: "name required" }, { status: 400 });
  const name = resolveName(raw);
  const disclaimer0 = "This is general information only, not medical advice and not a prescription or personal dose. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine.";
  const norm = normName(raw);
  // D/X/C/CH/LM/M/Q potency in either order (D6, 6D, 6X, 30C, 1M, LM1, Q).
  // Vitamin D2/D3 excluded — that is allopathic, not a D-potency.
  const rawNoVitaminD = raw.replace(/\bvitamin\s*d\s*\d+\b/gi, "vitamin");
  const hasPotency = /\b(?:\d+\s*(?:d|x|c|ch|lm|m)|(?:d|x|c|ch|lm)\s*\d+|cm|q)\b/i.test(rawNoVitaminD);
  // Bare number potency ("Arnica 200") only counts when the name itself is
  // a known remedy, so "Panadol 500" still goes to the allopathic lookup.
  const hasBareNumber = /\b\d+\b/.test(raw);
  const hinted = HOMEOPATHIC_HINTS.some((h) => raw.toLowerCase().includes(h));
  const homeoUse = HOMEOPATHIC[norm];
  if (homeoUse && (norm.includes(" ") || hasPotency || hasBareNumber || hinted || !AMBIGUOUS.has(norm))) {
    const groundedHomeo = await googleGroundedInfo(norm === "ignatia" ? "Ignatia Amara" : raw, "homeopathic");
    const potency = potencyOf(rawNoVitaminD);
    const display = (norm === "ignatia" || norm === "ignatia amara")
      ? "Ignatia Amara" + (potency ? " " + potency : "")
      : raw.replace(/\s+/g, " ").trim().slice(0, 120);
    return Response.json({ result: {
      name: display, generic: "Homeopathic remedy", medicineType: "homeopathic",
      benefits: groundedHomeo?.benefits || homeoUse, generalUse: groundedHomeo?.benefits || homeoUse,
      howUsed: "Homeopathic remedies are chosen for the individual person. Use only as directed by Dr. Murtaza or on the label; no personal dose is given here.",
      sideEffects: groundedHomeo?.sideEffects || "If symptoms worsen or do not improve, stop and consult Dr. Murtaza or your doctor.",
      warnings: groundedHomeo?.warnings || "Traditional homeopathic use only — this is not a proven cure claim. Consult Dr. Murtaza about this medicine.",
      sources: groundedHomeo?.sources || [],
      disclaimer: disclaimer0,
      voiceText: `This is ${display}, a homeopathic remedy. ${groundedHomeo?.benefits || homeoUse} Please consult Dr. Murtaza about this medicine.`,
      source: groundedHomeo ? "Google Search verified (Gemini grounding) — general information only" : "Traditional homeopathic reference — general information only",
    }});
  }
  if (hasPotency || hinted || AMBIGUOUS.has(norm)) {
    // Homeopathic-looking or ambiguous single name we are not certain of:
    // say so and ask for the full exact name / clear picture. Never fall
    // through to allopathic labels and guess a use.
    const msg = "We are not certain about this medicine from that name alone, so we will not guess its use. Please type the full exact name including potency, for example Arnica Montana 30C, or scan a clear picture of the label. Please consult Dr. Murtaza about this medicine.";
    return Response.json({ result: {
      name: raw.slice(0, 120), generic: "", medicineType: "unknown", readable: false,
      benefits: msg, generalUse: msg, howUsed: "", sideEffects: "", warnings: "",
      disclaimer: disclaimer0, message: msg, voiceText: msg,
      suggestions: didYouMean(raw),
      source: "Uncertain name — no guess made",
    }});
  }

  const grounded = await googleGroundedInfo(raw, "");
  if (grounded) {
    const strip = (t) => String(t || "").replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|tablets?|capsules?|caplets?|drops?|puffs?)\b/gi, "the labelled amount");
    return Response.json({ result: {
      name: grounded.exactName, generic: name !== raw.toLowerCase() ? name : "",
      benefits: grounded.benefits, generalUse: grounded.benefits,
      howUsed: strip(grounded.howUsed) || "Use only as directed on the package label or by your doctor or pharmacist.",
      sideEffects: grounded.sideEffects || "Ask your doctor or pharmacist what to watch for.",
      warnings: grounded.warnings || "Confirm with your doctor or pharmacist before taking any medicine.",
      disclaimer: disclaimer0, sources: grounded.sources,
      voiceText: `This is ${grounded.exactName}. ${grounded.benefits} Please consult Dr. Murtaza about this medicine.`,
      source: "Google Search verified (Gemini grounding) — general information only",
    }});
  }
  const candidates = [...new Set([name, raw.toLowerCase()])].filter(Boolean);
  try {
    let label = null;
    for (const cand of candidates) {
      const q = encodeURIComponent(`openfda.brand_name:"${cand}" OR openfda.generic_name:"${cand}" OR openfda.substance_name:"${cand}"`);
      const res = await fetch(`https://api.fda.gov/drug/label.json?search=${q}&limit=5`, { headers: { Accept: "application/json" } });
      if (!res.ok) continue;
      const data = await res.json();
      label = (data?.results || []).find((l) => {
        if (!(l.purpose || l.indications_and_usage || [])[0]) return false;
        const names = [...(l.openfda?.brand_name || []), ...(l.openfda?.generic_name || []), ...(l.openfda?.substance_name || [])]
          .map((n) => n.toLowerCase());
        const c = cand.toLowerCase();
        return names.some((n) => n === c || n.includes(c) || c.includes(n));
      }) || null;
      if (label) break;
    }
    if (!label) return Response.json({ error: "not found", suggestions: didYouMean(raw) }, { status: 404 });

    const labelBrand = clean(label.openfda?.brand_name?.[0] || name, 120);
    const brand = raw.length > labelBrand.length && resolveName(raw) !== raw.toLowerCase() ? clean(raw, 120) : labelBrand;
    const generic = clean(label.openfda?.generic_name?.[0] || label.openfda?.substance_name?.join(", ") || "", 160);
    const benefits = clean((label.purpose || label.indications_and_usage || [])[0] || "", 650);
    if (!benefits) return Response.json({ error: "not found", suggestions: didYouMean(raw) }, { status: 404 });
    // When/how generally used: label directions/instructions, with specific
    // dose amounts stripped so this never becomes a personal dose instruction.
    const stripDoses = (t) => t
      .replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|tablets?|capsules?|caplets?|drops?|puffs?)\b/gi, "the labelled amount")
      .replace(/\b(take|use)\s+\d+\b/gi, "$1 the labelled amount");
    const howUsed = stripDoses(clean((label.instructions_for_use || label.dosage_and_administration || label.information_for_patients || [])[0] || "", 650))
      || "Use only as directed on the package label or by your doctor or pharmacist.";
    const sideEffects = clean((label.adverse_reactions || [])[0] || "", 650)
      || "Side effects are not listed in the label section retrieved. Ask your doctor or pharmacist what to watch for.";
    const warnings = clean([label.warnings, label.do_not_use, label.ask_doctor, label.stop_use]
      .map((v) => (v || [])[0] || "").filter(Boolean).join(" "), 700)
      || "Confirm with your doctor or pharmacist before taking any medicine.";
    const disclaimer = "This is general information only, not medical advice and not a prescription or personal dose. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine.";

    return Response.json({
      result: {
        name: brand,
        generic,
        benefits,
        generalUse: benefits,
        howUsed,
        sideEffects,
        warnings,
        disclaimer,
        voiceText: `This is ${brand}. Benefits and uses: ${benefits} When and how it is generally used: ${howUsed} Possible side effects listed on the label: ${sideEffects} Warnings: ${warnings} ${disclaimer}`,
        source: "openFDA official drug label — general information only",
      },
    });
  } catch {
    return Response.json({ error: "lookup failed" }, { status: 502 });
  }
}
