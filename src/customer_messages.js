// Turn each customer's state into rows for the practice outbox. NOTHING IS SENT from here.
const today = new Date().toISOString().slice(0, 10);
const TIPS = {
  'Create your first project': 'Start from a template: it takes about two minutes.',
  'Import your data': 'Export your spreadsheet as a CSV file, then choose Import. We can do it with you if you like.',
  'Invite your team': 'Invite just one colleague first. You can add the rest later.',
  'Set up your first weekly report': 'Pick the ready-made weekly report and choose who receives it.',
};
const out = [];
for (const { json: j } of $input.all()) {
  const first = j.name.split(' ')[0] || 'there';
  const row = (kind, recipient, subject, body, status = 'Practice only, not sent') => out.push({ json: {
    message_id: `customer|${j.email}|${kind}|${j.steps_done}`, kind, recipient, send_on: today, subject, body, status } });
  const sign = '\n\nThe SampleApp team';
  if (j.state === 'new') {
    row('Welcome', j.email, 'Welcome to SampleApp: one thing to do first', `Hi ${first},\n\nWelcome aboard. Your first step: ${j.next_step.toLowerCase()}. ${TIPS[j.next_step] || ''}${sign}`);
    row('Team task', 'Onboarding team', `New customer: ${j.company || j.name} (${j.plan})`, 'Check the account is set up and note their main goal.', 'To do');
  } else if (j.state === 'on track') {
    row('Next step', j.email, `Nice work. Next: ${j.next_step.toLowerCase()}`, `Hi ${first},\n\nYou've finished ${j.steps_done} of 4 steps. ${TIPS[j.next_step] || ''}${sign}`);
  } else if (j.state === 'stuck') {
    row('Help', j.email, `Need a hand? ${j.next_step}`, `Hi ${first},\n\nThis step can be fiddly, so here is a tip. ${TIPS[j.next_step] || ''}${sign}`);
  } else if (j.state === 'needs a person') {
    row('Team alert', 'Onboarding team', `Call ${j.name} at ${j.company}: stuck on "${j.next_step}"`, `${j.plan} plan, day ${j.day}, ${j.steps_done} of 4 steps done.`, 'To do');
  } else if (j.state === 'finished') {
    row('Feedback request', j.email, "You're all set up. How did it go?", `Hi ${first},\n\nYou've finished setup. What was the hardest part? Just reply to this email.${sign}`);
  }
}
return out;
