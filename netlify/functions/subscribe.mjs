// Seniors of NY email signup: adds the reader to Resend, tagged by site and page
// Welcome email is off until seniorsofny.com is verified in Resend.
const SITE = "Seniors of NY";
const ok = (body = { ok: true }, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export default async (req) => {
  if (req.method !== "POST") return ok({ ok: false }, 405);
  let email = "", page = "", bot = "";
  try {
    const ct = req.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const j = await req.json();
      email = j.email || ""; page = j.page || ""; bot = j["bot-field"] || "";
    } else {
      const f = new URLSearchParams(await req.text());
      email = f.get("email") || ""; page = f.get("page") || ""; bot = f.get("bot-field") || "";
    }
  } catch { return ok({ ok: false }, 400); }
  email = String(email).trim().toLowerCase().slice(0, 200);
  page = String(page).slice(0, 200);
  if (bot) return ok(); // honeypot
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return ok({ ok: false, error: "email" }, 400);

  // Content sites use their own Resend account, never the Home Happenings one.
  const key = process.env.CONTENT_RESEND_API_KEY;
  if (!key) return ok({ ok: true, resend: "off" }); // Netlify Forms still keeps the signup
  const H = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  await fetch("https://api.resend.com/contacts", {
    method: "POST", headers: H,
    body: JSON.stringify({ email, unsubscribed: false, properties: { source_site: SITE, signup_page: page, network: "content_sites" } }),
  }).catch(() => null);

  return ok();
};
