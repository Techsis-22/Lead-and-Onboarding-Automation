// A lead who started a trial becomes a day 0 customer.
return $input.all().map(({ json: j }) => ({ json: { name: j.name, email: j.email, company: j.company, plan: 'Trial', day: 0, steps_done: 0 } }));
