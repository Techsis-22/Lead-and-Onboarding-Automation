// PRACTICE STAND-IN FOR THE AI STEP. Fixed rules, no AI, no cost.
// The real version swaps this for an AI model that returns the same three fields: score, tier, reason.
return $input.all().map(({ json: j }) => {
  const why = [];
  let score = 0;
  const add = (n, r) => { score += n; why.push(`${r} (${n > 0 ? '+' : ''}${n})`); };
  const msg = j.message.toLowerCase();
  const selling = /\b(seo services|backlinks|our packages|we offer)\b/.test(msg);

  if (j.team_size >= 20 && j.team_size <= 500) add(35, `team of ${j.team_size} is the ideal size`);
  else if (j.team_size > 500) add(25, `large team of ${j.team_size}`);
  else if (j.team_size >= 5) add(20, `small team of ${j.team_size}`);
  if (/\b(founder|owner|head|director|chief|ceo|coo|cto|vp)\b/i.test(j.role)) add(25, `${j.role} can decide`);
  else if (/\b(manager|lead)\b/i.test(j.role)) add(15, `${j.role} can influence`);
  if (/demo/i.test(j.source)) add(25, 'asked for a demo');
  else if (/trial/i.test(j.source)) add(25, 'started a trial');
  else if (/website/i.test(j.source)) add(10, 'used the website form');
  if (/\b(pricing|price|demo|this month|move off|import)\b/.test(msg)) add(15, 'message shows intent to buy');

  let tier = score >= 70 ? 'strong' : score >= 35 ? 'medium' : 'weak';
  if (selling) { score = 0; tier = 'weak'; why.length = 0; why.push('is trying to sell to us, not buy'); }
  if (!j.email_valid) { tier = 'check'; why.unshift('email address looks wrong, a person should check it'); }
  return { json: { ...j, score, tier, reason: why.join('; ') || 'no signs of a fit yet' } };
});
