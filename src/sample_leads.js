// Made-up people. example.com addresses can never reach a real inbox.
const L = (name, email, company, role, team_size, source, message, marketing_ok) =>
  ({ json: { name, email, company, role, team_size, source, message, marketing_ok } });
return [
  L('Amara Cole', 'amara@northpeak.example.com', 'Northpeak Studio', 'Head of Operations', 45, 'Demo request', 'We want to move off spreadsheets this month. Can we see a demo and pricing?', true),
  L('  ben ortiz ', ' BEN@Fernway.example.com ', 'Fernway Logistics', 'Founder', 120, 'Trial sign-up', 'Starting a trial with my team, need help with import.', true),
  L('Chen Wu', 'chen@brightdesk.example.com', 'Brightdesk', 'Project Manager', 12, 'Website form', 'Looking at options for next quarter.', true),
  L('Dana Reid', 'dana@smallbatch.example.com', 'Small Batch Co', 'Manager', 8, 'Website form', 'Does it work with our calendar?', false),
  L('Eli Stone', 'eli@studentmail.example.com', '', 'Student', 1, 'Newsletter', 'Just curious.', true),
  L('Rank Boosters', 'sales@rankboosters.example.com', 'Rank Boosters', 'Director', 30, 'Website form', 'We offer SEO services and backlinks. Get a demo of our packages!', false),
  L('Amara Cole', 'Amara@northpeak.example.com', 'Northpeak Studio', 'Head of Operations', 45, 'Website form', 'Sending this again in case it did not go through.', true),
  L('Femi Lake', 'femi.example.com', 'Lakehouse Ltd', 'Owner', 25, 'Demo request', 'Please call me about a demo.', true),
];
