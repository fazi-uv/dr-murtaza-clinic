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

  const candidates = [...new Set([name, name.split(" ")[0], raw.toLowerCase()])].filter(Boolean);
  try {
    let label = null;
    for (const cand of candidates) {
      const q = encodeURIComponent(`openfda.brand_name:"${cand}" OR openfda.generic_name:"${cand}" OR openfda.substance_name:"${cand}"`);
      const res = await fetch(`https://api.fda.gov/drug/label.json?search=${q}&limit=5`, { headers: { Accept: "application/json" } });
      if (!res.ok) continue;
      const data = await res.json();
      label = (data?.results || []).find((l) => (l.purpose || l.indications_and_usage || [])[0]) || null;
      if (label) break;
    }
    if (!label) return Response.json({ error: "not found" }, { status: 404 });

    const labelBrand = clean(label.openfda?.brand_name?.[0] || name, 120);
    const brand = raw.length > labelBrand.length && resolveName(raw) !== raw.toLowerCase() ? clean(raw, 120) : labelBrand;
    const generic = clean(label.openfda?.generic_name?.[0] || label.openfda?.substance_name?.join(", ") || "", 160);
    const benefits = clean((label.purpose || label.indications_and_usage || [])[0] || "", 650);
    if (!benefits) return Response.json({ error: "not found" }, { status: 404 });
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
