// Turn each scored lead into rows for the practice outbox. NOTHING IS SENT from here.
const plus = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const out = [];
for (const { json: j } of $input.all()) {
  const first = j.name.split(' ')[0] || 'there';
  const row = (kind, day, recipient, subject, body, status) => out.push({ json: {
    message_id: `lead|${j.email}|${kind}`, kind, recipient, send_on: plus(day), subject, body, status } });
  if (j.tier === 'strong') {
    row('Sales alert', 0, 'Sales team', `Strong lead: ${j.name}, ${j.company || 'no company given'} (${j.score})`,
      `Why: ${j.reason}\nThey wrote: "${j.message}"`, 'Practice only, not sent');
    row('Reply draft', 0, j.email, `Your question about SampleApp`,
      `Hi ${first},\n\nThanks for getting in touch${j.company ? ` about ${j.company}` : ''}. I'd love to understand what you need and show you how SampleApp could help your team of ${j.team_size}.\n\nWould a 20 minute call this week suit you?\n\nThe SampleApp team`,
      'Waiting for approval');
  } else if (j.tier === 'medium' && j.marketing_ok) {
    const foot = '\n\nThe SampleApp team\n\nUnsubscribe: [link added in the real version]';
    row('Follow-up 1', 0, j.email, 'Thanks for looking at SampleApp', `Hi ${first},\n\nHere is a two minute tour of how teams like yours use SampleApp.${foot}`, 'Practice only, not sent');
    row('Follow-up 2', 3, j.email, 'How one small team saved a day a week', `Hi ${first},\n\n[A real customer story goes here, supplied by the client.]${foot}`, 'Practice only, not sent');
    row('Follow-up 3', 7, j.email, 'Shall we show you around?', `Hi ${first},\n\nIf SampleApp looks useful, reply to this email and we'll set up a short demo.${foot}`, 'Practice only, not sent');
  } else if (j.tier === 'medium') {
    row('Team task', 0, 'Sales team', `Answer ${j.name} by hand`, `They asked: "${j.message}"\nThey did not agree to marketing emails, so no follow-up series was started.`, 'To do');
  } else if (j.tier === 'check') {
    row('Team task', 0, 'Sales team', `Check contact details for ${j.name}`, `"${j.email}" does not look like an email address. They wrote: "${j.message}"`, 'To do');
  }
}
return out;
