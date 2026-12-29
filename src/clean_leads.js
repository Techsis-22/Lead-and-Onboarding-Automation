// Tidy each lead, mark broken ones for a person to check, and drop repeats in this batch.
const text = v => String(v ?? '').replace(/\s+/g, ' ').trim();
const yes = v => v === true || /^(yes|true)/i.test(text(Array.isArray(v) ? v[0] : v));
const seen = new Set();
const out = [];
for (const { json: j } of $input.all()) {
  const email = text(j.email).toLowerCase();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const name = text(j.name).split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const key = email || name.toLowerCase();
  if (!key || seen.has(key)) continue;
  seen.add(key);
  out.push({ json: {
    email: key, email_valid: valid, name, company: text(j.company), role: text(j.role),
    team_size: Math.max(0, Math.round(Number(j.team_size) || 0)),
    source: text(j.source), message: text(j.message).slice(0, 2000), marketing_ok: yes(j.marketing_ok),
  } });
}
return out;
