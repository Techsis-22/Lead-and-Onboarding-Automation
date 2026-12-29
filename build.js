// node build.js : turns src/*.js into the three importable workflows in workflows/.
const fs = require('fs'), path = require('path');
const code = f => fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8');
const ID = { setup: 'practiceSetup001', leads: 'practiceLeads001', onboard: 'practiceOnbrd001', all: 'practiceRunAll01', approve: 'practiceApprov01', daily: 'practiceDaily001', fail: 'practiceFailed01' };
const TABLES = {
  practice_leads: { email: 'string', email_valid: 'boolean', name: 'string', company: 'string', role: 'string', team_size: 'number', source: 'string', message: 'string', marketing_ok: 'boolean', score: 'number', tier: 'string', reason: 'string' },
  practice_customers: { email: 'string', name: 'string', company: 'string', plan: 'string', day: 'number', steps_done: 'number', next_step: 'string', state: 'string' },
  practice_outbox: { message_id: 'string', kind: 'string', recipient: 'string', send_on: 'string', subject: 'string', body: 'string', status: 'string' },
};
let n = 0;
const node = (name, type, typeVersion, x, y, parameters = {}, extra = {}) => ({ id: `n${++n}`, name, type: 'n8n-nodes-base.' + type, typeVersion, position: [x, y], parameters, ...extra });
const js = (name, f, x, y) => node(name, 'code', 2, x, y, { jsCode: code(f) });
const tbl = value => ({ __rl: true, mode: 'name', value });
const match = key => ({ matchType: 'anyCondition', filters: { conditions: [{ keyName: key, condition: 'eq', keyValue: `={{ $json.${key} }}` }] } });
const auto = { columns: { mappingMode: 'autoMapInputData', value: {}, matchingColumns: [], schema: [] } };
const isNew = (name, t, key, x, y) => node(name, 'dataTable', 1.1, x, y, { resource: 'row', operation: 'rowNotExists', dataTableId: tbl(t), ...match(key) });
const insert = (name, t, x, y) => node(name, 'dataTable', 1.1, x, y, { resource: 'row', operation: 'insert', dataTableId: tbl(t), ...auto, options: {} });
const note = (content, x, y, width, height, color = 7) => node(`Note ${n + 1}`, 'stickyNote', 1, x, y, { content, width, height, color });
const called = (x, y) => node('Called by run everything', 'executeWorkflowTrigger', 1.1, x, y, { inputSource: 'passthrough' });
const call = (name, id, label, x, y) => node(name, 'executeWorkflow', 1.2, x, y, { workflowId: { __rl: true, mode: 'list', value: id, cachedResultName: label }, workflowInputs: { mappingMode: 'defineBelow', value: {} }, mode: 'once', options: { waitForSubWorkflow: true } }, { alwaysOutputData: true });
const wf = (id, name, nodes, links) => {
  const connections = {};
  for (const [a, b, out = 0] of links) { const m = (connections[a] ??= { main: [] }).main; while (m.length <= out) m.push([]); m[out].push({ node: b, type: 'main', index: 0 }); }
  const names = nodes.map(x => x.name); links.flatMap(l => l.slice(0, 2)).forEach(l => { if (!names.includes(l)) throw Error('no node ' + l); });
  fs.mkdirSync(path.join(__dirname, 'workflows'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'workflows', id + '.json'), JSON.stringify({ id, name, active: false, nodes, connections, settings: { executionOrder: 'v1', timezone: 'Africa/Lagos', ...(id === ID.fail ? {} : { errorWorkflow: ID.fail }) } }, null, 2));
};

const create = Object.entries(TABLES).map(([t, cols], i) => node(`Create ${t}`, 'dataTable', 1.1, 260 + i * 240, 0, { resource: 'table', operation: 'create', tableName: t,
  columns: { column: Object.entries(cols).map(([name, type]) => ({ name, type })) }, options: { createIfNotExists: true } }));
wf(ID.setup, 'Practice 0: set up tables (run once)', [node('Run once', 'manualTrigger', 1, 0, 0), called(0, 200), ...create],
  [['Run once', create[0].name], ['Called by run everything', create[0].name], [create[0].name, create[1].name], [create[1].name, create[2].name]]);

const field = (fieldLabel, fieldName, o = {}) => ({ fieldLabel, fieldName, fieldType: 'text', requiredField: true, ...o });
const opts = (...a) => ({ fieldType: 'dropdown', fieldOptions: { values: a.map(option => ({ option })) } });
wf(ID.leads, 'Practice 1: lead generation', [
  note('## 1. A lead arrives\nRun the made-up batch, or fill in the form yourself.', -60, -160, 480, 760),
  note('## 2. Tidy and score\nRepeats are dropped. **The score is a stand-in with fixed rules: no AI yet, no cost.**', 440, -160, 900, 760, 5),
  note('## 3. Save and write messages\nEverything lands in the practice_outbox table. **Nothing is sent.** Replies to strong leads wait for a person to approve.', 1360, -160, 920, 340),
  note('## 4. Hand over\nTrial sign-ups go straight to onboarding.', 1360, 200, 920, 260, 4),
  node('Run practice batch', 'manualTrigger', 1, 0, 0),
  called(0, 420),
  js('Made-up leads', 'sample_leads', 240, 0),
  node('Lead form', 'formTrigger', 2.6, 0, 220, { formTitle: 'Talk to SampleApp (practice)', formDescription: 'Practice form. Please use made-up details.',
    formFields: { values: [ field('Your name', 'name'), field('Work email', 'email', { fieldType: 'email' }), field('Company', 'company', { requiredField: false }), field('Your role', 'role', { requiredField: false }),
      field('Team size', 'team_size', { fieldType: 'number' }), field('What would you like?', 'source', opts('Demo request', 'Trial sign-up', 'Website form')),
      field('How can we help?', 'message', { fieldType: 'textarea', requiredField: false }), field('Can we email you tips and news?', 'marketing_ok', opts('No', 'Yes')) ] },
    responseMode: 'onReceived', options: {} }, { webhookId: 'practice-lead-form' }),
  js('Form to lead', 'form_to_lead', 240, 220),
  js('Tidy and drop repeats', 'clean_leads', 480, 100),
  isNew('Only new leads', 'practice_leads', 'email', 700, 100),
  js('Score lead (AI stand-in)', 'score_leads', 920, 100),
  insert('Save lead', 'practice_leads', 1140, 100),
  js('Write messages', 'lead_messages', 1420, 20),
  isNew('Not already written', 'practice_outbox', 'message_id', 1660, 20),
  insert('Save to outbox', 'practice_outbox', 1900, 20),
  node('Started a trial?', 'if', 2.2, 1420, 300, { conditions: { options: { caseSensitive: false, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and', conditions: [
    { id: 'c1', leftValue: '={{ $json.source }}', rightValue: 'trial', operator: { type: 'string', operation: 'contains' } },
    { id: 'c2', leftValue: '={{ $json.email_valid }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } } ] }, options: {} }),
  js('Lead becomes customer', 'new_trial_customers', 1660, 300),
  node('Start onboarding', 'executeWorkflow', 1.2, 1900, 300, { workflowId: { __rl: true, mode: 'list', value: ID.onboard, cachedResultName: 'Practice 2: customer onboarding' }, workflowInputs: { mappingMode: 'defineBelow', value: {} }, mode: 'once', options: { waitForSubWorkflow: true } }),
], [['Run practice batch', 'Made-up leads'], ['Called by run everything', 'Made-up leads'], ['Made-up leads', 'Tidy and drop repeats'], ['Lead form', 'Form to lead'], ['Form to lead', 'Tidy and drop repeats'],
  ['Tidy and drop repeats', 'Only new leads'], ['Only new leads', 'Score lead (AI stand-in)'], ['Score lead (AI stand-in)', 'Save lead'], ['Save lead', 'Write messages'],
  ['Write messages', 'Not already written'], ['Not already written', 'Save to outbox'], ['Save lead', 'Started a trial?'], ['Started a trial?', 'Lead becomes customer'], ['Lead becomes customer', 'Start onboarding']]);

wf(ID.onboard, 'Practice 2: customer onboarding', [
  note('## 1. Who are we checking?\nMade-up customers at different stages, or a new trial handed over from the lead workflow.', -60, -160, 480, 560),
  note('## 2. Decide what each one needs\nNew, on track, stuck, needs a person, or finished. **The setup steps are made up until the client confirms theirs.**', 440, -160, 500, 560, 5),
  note('## 3. Write the message\nWelcome, next step, help or an alert to the team, saved in practice_outbox. **Nothing is sent.**', 960, -160, 760, 560),
  node('Run practice check', 'manualTrigger', 1, 0, 0),
  js('Made-up customers', 'sample_customers', 240, 0),
  node('From lead workflow', 'executeWorkflowTrigger', 1.1, 0, 220, { inputSource: 'passthrough' }),
  js('Check progress', 'check_progress', 480, 100),
  node('Save customer', 'dataTable', 1.1, 720, 100, { resource: 'row', operation: 'upsert', dataTableId: tbl('practice_customers'), ...match('email'), ...auto, options: {} }),
  js('Write messages', 'customer_messages', 1000, 100),
  isNew('Not already written', 'practice_outbox', 'message_id', 1240, 100),
  insert('Save to outbox', 'practice_outbox', 1480, 100),
], [['Run practice check', 'Made-up customers'], ['Made-up customers', 'Check progress'], ['From lead workflow', 'Check progress'], ['Check progress', 'Save customer'], ['Save customer', 'Write messages'], ['Write messages', 'Not already written'], ['Not already written', 'Save to outbox']]);
wf(ID.all, 'Practice: run everything', [
  note('## One click runs the whole practice\nTables, then leads, then onboarding. Safe to run again: nobody gets a message twice. **Nothing is sent.** Results are in Data tables.', -60, -200, 1260, 540),
  node('Run everything', 'manualTrigger', 1, 0, 0),
  node('Run from this PC', 'webhook', 2, 0, 160, { httpMethod: 'POST', path: 'practice-run-everything', responseMode: 'lastNode', responseData: 'noData', options: {} }, { webhookId: 'practice-run-everything' }),
  call('Set up tables', ID.setup, 'Practice 0: set up tables (run once)', 260, 80),
  call('Lead generation', ID.leads, 'Practice 1: lead generation', 500, 80),
  js('Made-up customers', 'sample_customers', 740, 80),
  call('Customer onboarding', ID.onboard, 'Practice 2: customer onboarding', 980, 80),
], [['Run everything', 'Set up tables'], ['Run from this PC', 'Set up tables'], ['Set up tables', 'Lead generation'], ['Lead generation', 'Made-up customers'], ['Made-up customers', 'Customer onboarding']]);
const where = (...c) => ({ matchType: 'allConditions', filters: { conditions: c.map(([keyName, keyValue]) => ({ keyName, condition: 'eq', keyValue })) } });
const draft = f => `={{ $('Oldest waiting draft').item.json.${f} }}`;
const ending = (name, title, message, x, y) => node(name, 'form', 2.5, x, y, { operation: 'completion', respondWith: 'text', completionTitle: title, completionMessage: message, options: {} }, { webhookId: 'practice-approve-' + name.toLowerCase().replace(/\W+/g, '-') });
wf(ID.approve, 'Practice 3: approve replies', [
  note('## A person approves every sales reply\nOpen the form, read the draft, change it if you like, then approve or reject it. One draft at a time, oldest first. **Approved replies are only marked as approved. Nothing is sent.**', -60, -200, 1500, 620),
  node('Review form', 'formTrigger', 2.6, 0, 100, { formTitle: 'Review reply drafts (practice)', formDescription: 'Shows the oldest reply that is waiting for approval.', formFields: { values: [field('Your name', 'reviewer')] }, responseMode: 'lastNode', options: { buttonLabel: 'Show me the next draft', path: 'practice-approve' } }, { webhookId: 'practice-approve' }),
  node('Oldest waiting draft', 'dataTable', 1.1, 240, 100, { resource: 'row', operation: 'get', dataTableId: tbl('practice_outbox'), ...where(['status', 'Waiting for approval']), returnAll: false, limit: 1, orderBy: true, orderByColumn: 'createdAt', orderByDirection: 'ASC' }, { alwaysOutputData: true }),
  node('Anything waiting?', 'if', 2.2, 480, 100, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and', conditions: [{ id: 'c1', leftValue: '={{ $json.message_id }}', rightValue: '', operator: { type: 'string', operation: 'notEmpty', singleValue: true } }] }, options: {} }),
  node('Show the draft', 'form', 2.5, 720, 0, { operation: 'page', defineForm: 'fields', formFields: { values: [
    field('Subject', 'subject', { defaultValue: '={{ $json.subject }}' }), field('Reply', 'body', { fieldType: 'textarea', defaultValue: '={{ $json.body }}' }), field('Decision', 'decision', opts('Approve', 'Reject')) ] },
    options: { formTitle: '=Reply to {{ $json.recipient }}', formDescription: 'Read it, change anything you like, then decide.', buttonLabel: 'Save my decision' } }, { webhookId: 'practice-approve-draft' }),
  node('Save the decision', 'dataTable', 1.1, 960, 0, { resource: 'row', operation: 'update', dataTableId: tbl('practice_outbox'), ...where(['message_id', draft('message_id')], ['status', 'Waiting for approval']),
    columns: { mappingMode: 'defineBelow', value: { subject: '={{ $json.subject }}', body: '={{ $json.body }}', status: "={{ ($json.decision === 'Approve' ? 'Approved by ' : 'Rejected by ') + $('Review form').item.json.reviewer + ' (practice, not sent)' }}" },
      matchingColumns: [], schema: ['subject', 'body', 'status'].map(id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true })) }, options: {} }, { alwaysOutputData: true }),
  ending('Decision saved', 'Saved', 'Your decision is saved. Nothing was sent: this is practice. Open the form again for the next draft.', 1200, 0),
  ending('Nothing waiting', 'All done', 'There are no replies waiting for approval.', 720, 220),
], [['Review form', 'Oldest waiting draft'], ['Oldest waiting draft', 'Anything waiting?'], ['Anything waiting?', 'Show the draft', 0], ['Anything waiting?', 'Nothing waiting', 1], ['Show the draft', 'Save the decision'], ['Save the decision', 'Decision saved']]);

wf(ID.daily, 'Practice 4: daily customer check', [
  note('## Every morning at 9:00\nMoves each customer on by the days that have passed, then runs the onboarding check. Finished customers are left alone.\n\nIt only runs if this PC and n8n are on at that time. To pretend a customer made progress, change **steps_done** in the practice_customers table.', -60, -240, 1000, 640),
  node('Every day at 9:00', 'scheduleTrigger', 1.2, 0, 0, { rule: { interval: [{ field: 'days', daysInterval: 1, triggerAtHour: 9, triggerAtMinute: 0 }] } }),
  node('Check now', 'manualTrigger', 1, 0, 200),
  node('All customers', 'dataTable', 1.1, 240, 100, { resource: 'row', operation: 'get', dataTableId: tbl('practice_customers'), returnAll: true }),
  js('Count the days', 'days_passed', 480, 100),
  { ...call('Run onboarding check', ID.onboard, 'Practice 2: customer onboarding', 720, 100), alwaysOutputData: false },
], [['Every day at 9:00', 'All customers'], ['Check now', 'All customers'], ['All customers', 'Count the days'], ['Count the days', 'Run onboarding check']]);

wf(ID.fail, 'Practice 5: failure alert', [
  note('## If any practice workflow breaks\nThis writes a task to the practice_outbox table saying what failed and why. n8n uses it for automatic runs, not when you click Execute yourself.', -60, -200, 800, 420),
  node('When something fails', 'errorTrigger', 1, 0, 60), js('Write the alert', 'failure_alert', 240, 60), insert('Save the alert', 'practice_outbox', 480, 60),
], [['When something fails', 'Write the alert'], ['Write the alert', 'Save the alert']]);
console.log('built', fs.readdirSync(path.join(__dirname, 'workflows')).join(', '));
