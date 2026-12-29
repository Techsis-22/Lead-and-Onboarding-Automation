// node test_rules.js : checks the rules on the made-up people. No n8n needed.
const fs = require('fs'), path = require('path'), assert = require('assert');
const run = (f, items = []) => new Function('$input', fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'))({ all: () => items });
const leads = run('score_leads', run('clean_leads', run('sample_leads')));
const tier = Object.fromEntries(leads.map(l => [l.json.name, l.json.tier]));
assert.deepStrictEqual(tier, { 'Amara Cole': 'strong', 'Ben Ortiz': 'strong', 'Chen Wu': 'medium', 'Dana Reid': 'medium', 'Eli Stone': 'weak', 'Rank Boosters': 'weak', 'Femi Lake': 'check' });
const lm = run('lead_messages', leads).map(m => m.json);
const kinds = who => lm.filter(m => m.message_id.includes(who)).map(m => m.kind);
assert.deepStrictEqual(kinds('amara'), ['Sales alert', 'Reply draft']);
assert.deepStrictEqual(kinds('chen'), ['Follow-up 1', 'Follow-up 2', 'Follow-up 3']);
assert.deepStrictEqual(kinds('dana'), ['Team task']);          // no marketing consent: no email series
assert.deepStrictEqual(kinds('eli'), []); assert.deepStrictEqual(kinds('rankboosters'), []);
assert(lm.filter(m => m.kind === 'Reply draft').every(m => m.status === 'Waiting for approval'));
const cust = run('check_progress', run('sample_customers'));
assert.deepStrictEqual(cust.map(c => c.json.state), ['new', 'on track', 'stuck', 'needs a person', 'needs a person', 'finished']);
const cm = run('customer_messages', cust).map(m => m.json);
assert.deepStrictEqual(cm.map(m => m.kind), ['Welcome', 'Team task', 'Next step', 'Help', 'Team alert', 'Team alert', 'Feedback request']);
const ids = [...lm, ...cm].map(m => m.message_id); assert.strictEqual(new Set(ids).size, ids.length);
assert.deepStrictEqual(run('clean_leads', [{ json: {} }]), []);
const ago = n => new Date(Date.now() - n * 864e5).toISOString();
const later = run('days_passed', [{ json: { email: 'a@x.example.com', day: 1, steps_done: 1, state: 'on track', updatedAt: ago(2) } }, { json: { email: 'b@x.example.com', day: 0, steps_done: 0, state: 'new', updatedAt: ago(0) } }, { json: { email: 'c@x.example.com', day: 5, steps_done: 4, state: 'finished', updatedAt: ago(1) } }, { json: {} }]);
assert.deepStrictEqual(later.map(l => l.json.day), [3, 0]);
assert.strictEqual(run('check_progress', later)[0].json.state, 'stuck');
const fa = run('failure_alert', [{ json: { workflow: { id: 'w', name: 'Test' }, execution: { id: '9', lastNodeExecuted: 'Step A', error: { message: 'boom' } } } }])[0].json;
assert(fa.subject.includes('Test') && fa.body.includes('Step A') && fa.body.includes('boom'));
leads.forEach(l => console.log(l.json.tier.padEnd(7), String(l.json.score).padStart(3), l.json.name, '|', l.json.reason));
console.log('leads', leads.length, 'lead messages', lm.length, 'customers', cust.length, 'customer messages', cm.length, '\nAll rules pass.');
