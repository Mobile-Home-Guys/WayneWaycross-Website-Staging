import { writeLead } from "../../lib/ghl";

const REQUIRED = ["name", "email", "phone"] as const;
const FIELDS = [...REQUIRED, "buyerType", "budget", "location", "home", "where", "timeline", "pay"] as const;

/** The designer's three taps at the end, as they read in GHL. */
const DESIGNER_QUESTIONS = [
  ["where", "Where do you picture your new home?"],
  ["timeline", "When would you love to move in?"],
  ["pay", "How are you thinking of paying?"],
] as const;

/**
 * Receives quote requests from the closing-section form, and from the home designer
 * (/homes/<slug>/design), which adds the home and the buyer's picks as `design`.
 * Each lead goes to GHL when the GHL token and location are set (see app/lib/ghl.ts),
 * and to LEAD_WEBHOOK_URL (e.g. a Zapier hook) when that is set.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Invalid request" }, { status: 400 });

  const lead: Record<string, string> = {};
  for (const k of FIELDS) lead[k] = String(body[k] ?? "").trim().slice(0, 300);
  const design = String(body.design ?? "").trim().slice(0, 2000);
  if (design) lead.design = design;
  const fromDesigner = Boolean(lead.design);
  /* The closing-section form asks "What best describes you?"; the designer asks its three taps instead. */
  const asked: string[] = fromDesigner ? DESIGNER_QUESTIONS.map(([k]) => k) : ["buyerType"];
  if ([...REQUIRED, ...asked].some((k) => !lead[k]) || !/^\S+@\S+\.\S+$/.test(lead.email)) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  const ghl = await writeLead({
    form: fromDesigner ? "home-designer" : "quote",
    final: true,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    source: fromDesigner ? "Website – Home Designer" : "Website – Quote Form",
    tags: ["website lead", fromDesigner ? "home designer" : "quote form"],
    answers: fromDesigner
      ? DESIGNER_QUESTIONS.map(([k, label]) => [label, lead[k]] as [string, string])
      : [
          ["What best describes you?", lead.buyerType],
          ["What's your budget?", lead.budget],
        ],
    note: [
      fromDesigner ? `Website lead – Home designer: ${lead.home}\n` : "Website lead – Quote form\n",
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Email: ${lead.email}`,
      ...(fromDesigner
        ? DESIGNER_QUESTIONS.map(([k, label]) => `${label} ${lead[k]}`)
        : [`What best describes you? ${lead.buyerType}`]),
      lead.budget && `Budget: ${lead.budget}`,
      lead.location && `Location: ${lead.location}`,
      lead.home && !fromDesigner && `Home: ${lead.home}`,
      lead.design && `Design picks: ${lead.design}`,
    ]
      .filter(Boolean)
      .join("\n"),
  });
  if (typeof ghl === "string" && ghl !== "not configured") console.error("Quote lead failed to reach GHL:", ghl);
  const savedInGhl = typeof ghl !== "string";

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!hook) {
    /* Nothing took the lead: the form shows the error with the phone number. */
    if (!savedInGhl) console.error("Quote request NOT delivered (no GHL or LEAD_WEBHOOK_URL):", lead);
    return savedInGhl ? Response.json({ ok: true }) : Response.json({ error: "Could not deliver lead" }, { status: 502 });
  }

  const res = await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...lead, source: "waynefrierwaycross.com", submittedAt: new Date().toISOString() }),
  }).catch(() => null);
  if (!res?.ok && !savedInGhl) return Response.json({ error: "Could not deliver lead" }, { status: 502 });
  return Response.json({ ok: true });
}
