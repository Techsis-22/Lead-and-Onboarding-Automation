// One row for the team saying what failed and where. In the real version this also goes to team chat or email.
return $input.all().map(({ json: j }) => {
  const e = j.execution || {}, w = j.workflow || {};
  return { json: { message_id: `failure|${w.id || 'unknown'}|${e.id || Date.now()}`, kind: 'Failure alert', recipient: 'Automation owner', send_on: new Date().toISOString().slice(0, 10),
    subject: `"${w.name || 'A workflow'}" failed`, body: `Step: ${e.lastNodeExecuted || 'unknown'}\nReason: ${(e.error && e.error.message) || (j.trigger && j.trigger.error && j.trigger.error.message) || 'unknown'}\nRun number: ${e.id || 'unknown'}`, status: 'To do' } };
});
