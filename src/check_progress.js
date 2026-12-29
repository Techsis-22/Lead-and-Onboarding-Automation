// Decide what each customer needs today. Steps and days are made up until the client confirms theirs.
const STEPS = ['Create your first project', 'Import your data', 'Invite your team', 'Set up your first weekly report'];
const EXPECTED = day => day >= 7 ? 4 : day >= 3 ? 2 : day >= 1 ? 1 : 0;   // steps we hope to see by day 1, 3 and 7
return $input.all().map(({ json: j }) => {
  const day = Math.max(0, Number(j.day) || 0);
  const done = Math.min(STEPS.length, Math.max(0, Number(j.steps_done) || 0));
  const plan = String(j.plan || 'Standard');
  const behind = EXPECTED(day) - done;
  let state;
  if (done === STEPS.length) state = 'finished';
  else if (day === 0) state = 'new';
  else if (behind <= 0) state = 'on track';
  else if (day >= 7 || /premium/i.test(plan)) state = 'needs a person';
  else state = 'stuck';
  return { json: { email: String(j.email).trim().toLowerCase(), name: String(j.name || '').trim(), company: String(j.company || '').trim(),
    plan, day, steps_done: done, next_step: STEPS[done] || 'All done', state } };
});
