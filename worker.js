const TO = "connect@observeri.com";
const FROM = "Observeri <noreply@observeritechnologies.com>";

const LIMITS = {
  name: 120,
  email: 200,
  company: 160,
  interest: 80,
  role: 160,
  message: 4000,
};

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function clip(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204 });
      }
      if (request.method !== "POST") {
        return json({ ok: false, error: "Method not allowed" }, 405);
      }
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  if (!env.RESEND_API_KEY) {
    return json({ ok: false, error: "Mail is not configured" }, 503);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "Send a JSON body" }, 400);
  }

  const form = payload.form === "applications" ? "applications" : "briefings";
  const name = clip(payload.name, LIMITS.name);
  const email = clip(payload.email, LIMITS.email);
  const message = String(payload.message || "").trim().slice(0, LIMITS.message);
  const company = clip(payload.company, LIMITS.company);
  const interest = clip(payload.interestLabel || payload.interest, LIMITS.interest);
  const role = clip(payload.role, LIMITS.role);

  if (!name || !validEmail(email) || !message) {
    return json({ ok: false, error: "Name, email, and message are required" }, 400);
  }
  if (form === "briefings" && (!company || !interest)) {
    return json({ ok: false, error: "Company and focus are required" }, 400);
  }
  if (form === "applications" && !role) {
    return json({ ok: false, error: "Role is required" }, 400);
  }

  const subject = form === "applications"
    ? `Application: ${role} — ${name}`
    : `Briefing request: ${company} — ${name}`;

  const rows = form === "applications"
    ? [
        ["Name", name],
        ["Email", email],
        ["Role", role],
      ]
    : [
        ["Name", name],
        ["Email", email],
        ["Company", company],
        ["Focus", interest],
      ];

  const text = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    message,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;color:#0a1e52;line-height:1.5">
      ${rows.map(([label, value]) => `<p style="margin:0 0 8px"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("")}
      <p style="white-space:pre-wrap;margin:16px 0 0">${escapeHtml(message)}</p>
    </div>
  `;

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject,
      text,
      html,
    }),
  });

  if (!sent.ok) {
    return json({ ok: false, error: "The message could not be sent" }, 502);
  }

  return json({ ok: true }, 200);
}
