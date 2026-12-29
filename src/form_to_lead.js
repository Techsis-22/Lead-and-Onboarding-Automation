// The form uses friendly labels; give the fields the names the other steps expect.
const pick = (j, a, b) => j[a] ?? j[b] ?? '';
return $input.all().map(({ json: j }) => ({ json: {
  name: pick(j, 'name', 'Your name'), email: pick(j, 'email', 'Work email'), company: pick(j, 'company', 'Company'),
  role: pick(j, 'role', 'Your role'), team_size: pick(j, 'team_size', 'Team size'), source: pick(j, 'source', 'What would you like?'),
  message: pick(j, 'message', 'How can we help?'), marketing_ok: pick(j, 'marketing_ok', 'Can we email you tips and news?') } }));
