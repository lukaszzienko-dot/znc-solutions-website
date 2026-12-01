/**
 * Quote request handler for zncsolutions.com.
 *
 * Sends the request (and an optional tax-exempt attachment) to info@zncsolutions.com.
 * Never emails the client.
 *
 * Email is sent when one of these env vars is set on the Vercel project
 * (Preview and Production):
 *   RESEND_API_KEY     preferred — free Resend account, no paid plan required
 *   SENDGRID_API_KEY   alternative
 * Optional:
 *   QUOTE_NOTIFY_EMAIL  default info@zncsolutions.com
 *   QUOTE_FROM_EMAIL    Resend default: "ZNC Solutions Quotes <onboarding@resend.dev>"
 *                       (change to a verified domain sender after DNS is set up)
 *
 * If neither API key is set, this function returns 503 { error: "email_not_configured" }
 * and the site form falls back to FormSubmit (text only, no attachment).
 */
const MAX_FILE = 4 * 1024 * 1024;
const ALLOWED = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png"
};
const ALLOWED_EXT = { ".pdf": 1, ".jpg": 1, ".jpeg": 1, ".png": 1 };

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function clean(v) {
  return String(v == null ? "" : v).replace(/\s+/g, " ").trim();
}

function extOf(name) {
  const m = String(name || "").toLowerCase().match(/(\.[a-z0-9]+)$/);
  return m ? m[1] : "";
}

function formatTime(t) {
  const p = String(t || "").split(":");
  if (p.length < 2) return clean(t);
  let h = parseInt(p[0], 10);
  const m = p[1];
  if (isNaN(h)) return clean(t);
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (!h) h = 12;
  return h + ":" + m + " " + ap;
}

function windowLine(windowVal, timeVal) {
  const w = clean(windowVal);
  if (!w) return timeVal ? "Request a specific time (extra cost add-on): " + formatTime(timeVal) : "";
  if (/specific time|extra cost/i.test(w)) {
    const t = clean(timeVal);
    return t ? "Request a specific time (extra cost add-on): " + formatTime(t) : "Request a specific time (extra cost add-on)";
  }
  return w;
}

function ymdOk(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

async function parseRequest(request) {
  const ct = request.headers.get("content-type") || "";
  const fields = {};
  let file = null;
  if (ct.includes("multipart/form-data")) {
    const fd = await request.formData();
    for (const [k, v] of fd.entries()) {
      if (typeof v === "string") fields[k] = v;
      else if (v && typeof v === "object" && typeof v.arrayBuffer === "function") file = v;
    }
  } else {
    const body = await request.json();
    Object.keys(body || {}).forEach((k) => {
      if (k !== "tax_file_base64" && k !== "tax_file") fields[k] = body[k];
    });
  }
  return { fields, file };
}

function isSpecificWindow(w) {
  return clean(w) === "specific" || /specific time|extra cost/i.test(clean(w));
}

const POLICY = [
  "$200 merchandise minimum, plus delivery",
  "NYC sales tax 8.875% when applicable",
  "4% card processing fee",
  "Additional fee for stairs, quoted per job",
  "Delivery and pickup windows (8 AM–2 PM or 12 PM–6 PM); a specific time costs extra",
  "Tax-exempt forms are reviewed before tax is removed"
];

function validate(fields) {
  const name = clean(fields.name);
  const email = clean(fields.email);
  const phone = clean(fields.phone);
  const date = clean(fields.date);
  const street = clean(fields.venue_street);
  const city = clean(fields.venue_city);
  const delivery = clean(fields.delivery_date);
  const pickup = clean(fields.pickup_date);
  const deliveryW = clean(fields.delivery_window);
  const pickupW = clean(fields.pickup_window);
  if (!name) return "Name is required.";
  if (!email && !phone) return "Email or phone is required.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email.";
  if (!date || !ymdOk(date)) return "Event date is required.";
  if (!street) return "Venue street address is required.";
  if (!city) return "Venue city is required.";
  if (!delivery || !ymdOk(delivery)) return "Delivery date is required.";
  if (!deliveryW) return "Delivery window is required.";
  if (isSpecificWindow(deliveryW) && !clean(fields.delivery_time)) return "Please enter the requested delivery time.";
  if (!pickup || !ymdOk(pickup)) return "Pickup date is required.";
  if (!pickupW) return "Pickup window is required.";
  if (isSpecificWindow(pickupW) && !clean(fields.pickup_time)) return "Please enter the requested pickup time.";
  if (delivery > date) return "Delivery date must be on or before the event date.";
  if (pickup < date) return "Pickup date must be on or after the event date.";
  if (pickup < delivery) return "Pickup date must be on or after the delivery date.";
  if ((clean(fields.stairs) === "yes" || /stairs/i.test(clean(fields.stairs))) && !clean(fields.stairs_floors)) return "Enter the number of floors for stairs.";
  return "";
}

function buildMessage(fields, fileMeta) {
  const deliveryW = windowLine(fields.delivery_window, fields.delivery_time);
  const pickupW = windowLine(fields.pickup_window, fields.pickup_time);
  const venue = [clean(fields.venue_street), clean(fields.venue_city)].filter(Boolean).join(", ");
  const lines = [
    ["Name", clean(fields.name)],
    ["Email", clean(fields.email) || "(not provided)"],
    ["Phone", clean(fields.phone) || "(not provided)"],
    ["Event name", clean(fields.event_name)],
    ["Event date", clean(fields.date)],
    ["Event type", clean(fields.event_type)],
    ["Guest count", clean(fields.guests)],
    ["Venue street (client event location)", clean(fields.venue_street)],
    ["Venue city", clean(fields.venue_city)],
    ["Venue", venue],
    ["Delivery date", clean(fields.delivery_date)],
    ["Delivery window", deliveryW],
    ["Pickup date", clean(fields.pickup_date)],
    ["Pickup window", pickupW],
    ["Stairs", (clean(fields.stairs) === "yes" || /stairs/i.test(clean(fields.stairs))) ? ("Stairs at delivery/pickup (additional fee)" + (clean(fields.stairs_floors) ? ": " + clean(fields.stairs_floors) + " floor" + (clean(fields.stairs_floors) === "1" ? "" : "s") : (clean(fields.stairs_note) ? ": " + clean(fields.stairs_note) : ""))) : ""],
    ["Floors", clean(fields.stairs_floors)],
    ["Elevator", clean(fields.elevator) === "yes" ? "Elevator available" : ""],
    ["Ground floor", clean(fields.ground_floor) === "yes" ? "Ground floor" : ""],
    ["Quote list", clean(fields.quote_list)],
    ["Quote list count", clean(fields.quote_list_count)],
    ["Items not in catalog", clean(fields.custom_items)],
    ["What they need / notes", clean(fields.needs)],
    ["Tax-exempt form", fileMeta ? fileMeta.name + " (" + fileMeta.type + ", " + fileMeta.size + " bytes)" : (clean(fields.tax_exempt_name) || "Not uploaded")],
    ["Source page", clean(fields._source)]
  ];
  const text = lines
    .filter((r) => r[1])
    .map((r) => r[0] + ": " + r[1])
    .join("\n");
  const policyText = "\n\nQuote policy\n" + POLICY.map((l) => "- " + l).join("\n");
  const policyHtml = "<h3>Quote policy</h3><ul>" + POLICY.map((l) => "<li>" + escapeHtml(l) + "</li>").join("") + "</ul>";
  const html =
    "<h2>New website quote request</h2><p>Do not reply to the submitter automatically. Review and follow up from info@zncsolutions.com or 917-536-1245.</p><table>" +
    lines
      .filter((r) => r[1])
      .map((r) => "<tr><th align='left' style='padding:4px 12px 4px 0;vertical-align:top'>" + escapeHtml(r[0]) + "</th><td style='padding:4px 0'>" + escapeHtml(r[1]).replace(/\n/g, "<br>") + "</td></tr>")
      .join("") +
    "</table>" + policyHtml;
  return { text: text + policyText, html, deliveryW, pickupW, venue };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function subjectFor(fields) {
  const name = clean(fields.name);
  const needs = clean(fields.needs);
  const base = "ZNC Solutions website quote request";
  if (/^test\b/i.test(name) || /\bTEST\b/.test(name) || /^test\b/i.test(needs)) return "TEST — " + base + " — please ignore";
  return base;
}

async function sendResend({ key, to, from, subject, text, html, attachment }) {
  const payload = { from, to: [to], subject, text, html };
  if (attachment) {
    payload.attachments = [
      {
        filename: attachment.name,
        content: attachment.b64,
        content_type: attachment.type || "application/octet-stream"
      }
    ];
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, detail: body && (body.message || body.name) || ("Resend HTTP " + r.status) };
  return { ok: true, id: body.id || "" };
}

async function sendSendgrid({ key, to, from, subject, text, html, attachment }) {
  const fromEmail = (from.match(/<([^>]+)>/) || [null, from])[1].trim();
  const fromName = from.includes("<") ? from.replace(/<[^>]+>/, "").trim() : "ZNC Solutions Quotes";
  const payload = {
    personalizations: [{ to: [{ email: to }] }],
    from: { email: fromEmail, name: fromName },
    subject,
    content: [
      { type: "text/plain", value: text },
      { type: "text/html", value: html }
    ]
  };
  if (attachment) {
    payload.attachments = [
      {
        content: attachment.b64,
        filename: attachment.name,
        type: attachment.type || "application/octet-stream",
        disposition: "attachment"
      }
    ];
  }
  const r = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (r.status === 202 || r.ok) return { ok: true };
  const body = await r.json().catch(() => ({}));
  const msg = (body.errors && body.errors[0] && body.errors[0].message) || ("SendGrid HTTP " + r.status);
  return { ok: false, detail: msg };
}

export const config = { runtime: "edge" };

export default async function handler(request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (request.method !== "POST") return json(405, { ok: false, error: "method_not_allowed" });

  let fields, file;
  try {
    ({ fields, file } = await parseRequest(request));
  } catch (e) {
    return json(400, { ok: false, error: "invalid_body" });
  }

  // Honeypot — do not send mail, pretend success so bots are not coached.
  if (clean(fields.company_website) || clean(fields._gotcha)) {
    return json(200, { ok: true, skipped: "spam" });
  }

  const err = validate(fields);
  if (err) return json(400, { ok: false, error: "validation", message: err });

  let attachment = null;
  if (file && file.size) {
    if (file.size > MAX_FILE) return json(400, { ok: false, error: "file_too_large", message: "Tax-exempt form must be 4 MB or smaller." });
    const name = clean(file.name) || "tax-exempt";
    const type = (file.type || "").toLowerCase();
    const ext = extOf(name);
    if (!(ALLOWED[type] || ALLOWED_EXT[ext])) {
      return json(400, { ok: false, error: "file_type", message: "Tax-exempt form must be a PDF, JPG, or PNG." });
    }
    const buf = new Uint8Array(await file.arrayBuffer());
    let b64 = "";
    const chunk = 0x8000;
    for (let i = 0; i < buf.length; i += chunk) {
      b64 += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
    }
    attachment = { name, type: type || (ext === ".pdf" ? "application/pdf" : "image/" + ext.slice(1)), size: file.size, b64: btoa(b64) };
  }

  const msg = buildMessage(fields, attachment);
  const subject = subjectFor(fields);
  const to = clean(process.env.QUOTE_NOTIFY_EMAIL) || "info@zncsolutions.com";
  const resendKey = clean(process.env.RESEND_API_KEY);
  const sendgridKey = clean(process.env.SENDGRID_API_KEY);

  if (!resendKey && !sendgridKey) {
    return json(503, {
      ok: false,
      error: "email_not_configured",
      message: "Quote email is not configured. Set RESEND_API_KEY (or SENDGRID_API_KEY) on the Vercel project."
    });
  }

  let sent;
  try {
    if (resendKey) {
      const from = clean(process.env.QUOTE_FROM_EMAIL) || "ZNC Solutions Quotes <onboarding@resend.dev>";
      sent = await sendResend({ key: resendKey, to, from, subject, text: msg.text, html: msg.html, attachment });
    } else {
      const from = clean(process.env.QUOTE_FROM_EMAIL) || "ZNC Solutions Quotes <info@zncsolutions.com>";
      sent = await sendSendgrid({ key: sendgridKey, to, from, subject, text: msg.text, html: msg.html, attachment });
    }
  } catch (e) {
    return json(502, { ok: false, error: "send_failed", message: "Could not send the quote email." });
  }

  if (!sent || !sent.ok) {
    return json(502, { ok: false, error: "send_failed", message: sent && sent.detail ? String(sent.detail) : "Could not send the quote email." });
  }

  return json(200, { ok: true, emailed: true, to: "info@zncsolutions.com" });
}
