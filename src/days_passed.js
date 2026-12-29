// Move each customer's day count on by the calendar days since they were last checked.
const midnight = d => { const x = new Date(d); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()); };
return $input.all().filter(({ json: j }) => j.email && j.state !== 'finished').map(({ json: j }) => {
  const passed = Math.max(0, Math.round((midnight(new Date()) - midnight(j.updatedAt || new Date())) / 864e5));
  return { json: { name: j.name, email: j.email, company: j.company, plan: j.plan, day: (Number(j.day) || 0) + passed, steps_done: j.steps_done } };
});
