# Lead and onboarding automation

A new lead fills in a form. The system scores it, drafts a reply for a person to approve, and then helps new customers finish setup. Built in n8n for a software company.

**This is a practice version.** The people, product and scoring rules are made up. No email is sent, and the scoring uses fixed rules where an AI model will go.

## What it does

| Workflow | Job |
|---|---|
| 0. Set up tables | Creates the three tables where results are saved |
| 1. Lead generation | Tidies each lead, drops repeats, scores it, gives the reason and drafts the messages |
| 2. Customer onboarding | Decides if each customer is new, on track, stuck, needs a person or finished |
| 3. Approve replies | A page where a person edits, approves or rejects each drafted reply |
| 4. Daily customer check | Runs at 9:00 each day and finds customers who have become stuck |
| 5. Failure alert | Writes a task saying what broke and why |
| Run everything | Runs 0, 1 and 2 with one click |

## What happens in the practice run

Eight made-up form entries become seven leads, because one person sent the form twice.

| Result | Leads | What happens |
|---|---|---|
| Strong | 2 | Sales alert, and a reply waits for approval |
| Medium | 2 | Follow-up emails if they agreed to them, otherwise a person answers |
| Weak | 2 | Saved only |
| Check | 1 | The email address is wrong, so a person checks it |

One lead started a trial, so it moves into onboarding by itself. The whole run writes 18 messages and tasks. Running it again adds nothing twice.

## Safety choices

- A person approves every sales reply.
- People who did not agree to marketing emails do not get a follow-up series.
- Every lead's score comes with its reason.
- When an automatic run fails, the team gets a task.

## Try it

You need Node 24 and n8n 2.49.9. On Windows, n8n did not install with Node 26.

1. Test the rules: `node test_rules.js`
2. Load the workflows: `n8n import:workflow --separate --input=workflows`
3. Switch each one on: `n8n publish:workflow --id=<id>`, where the id is the file name in `workflows/`. Start with `practiceFailed01`, `practiceSetup001` and `practiceOnbrd001`, because the others use them.
4. Start n8n, open "Practice: run everything" and click **Execute workflow**.
5. Look in **Data tables**, at `practice_outbox`.

Use the import command, not the import button. It keeps the links between the workflows.

## Files

- `src/`: the rules, one small file each
- `build.js`: turns the rules into the workflow files
- `workflows/`: the finished workflows
- `test_rules.js`: checks the rules on the made-up people

## Not built yet

A real AI model, real email, and links to a customer list and team chat.
