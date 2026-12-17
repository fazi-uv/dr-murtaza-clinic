export const runtime = "nodejs";

// General-information lookup by medicine name from openFDA drug labels
// (free, no API key). Returns label purpose/indications text only —
// no diagnosis, no prescribing, no dosage instructions.
function clean(text, max) {
  return String(text || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export async function GET(req) {
  const raw = (new URL(req.url).searchParams.get("name") || "").trim().slice(0, 80);
  if (!raw) return Response.json({ error: "name required" }, { status: 400 });
  // Common non-US names -> US label name (openFDA is US labels).
  const aliases = { paracetamol: "acetaminophen", panadol: "acetaminophen", tylenol: "acetaminophen" };
  const name = aliases[raw.toLowerCase()] || raw;

  const q = encodeURIComponent(`openfda.brand_name:"${name}" OR openfda.generic_name:"${name}" OR openfda.substance_name:"${name}"`);
  try {
    const res = await fetch(`https://api.fda.gov/drug/label.json?search=${q}&limit=1`, { headers: { Accept: "application/json" } });
    if (!res.ok) return Response.json({ error: "not found" }, { status: 404 });
    const data = await res.json();
    const label = data?.results?.[0];
    if (!label) return Response.json({ error: "not found" }, { status: 404 });

    const brand = clean(label.openfda?.brand_name?.[0] || name, 120);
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
