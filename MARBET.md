# Marbet on the portfolio

The case study is at #/projects/marbet. The interactive guide is at #/labs/marbet. The public dataset is the fictional Paper Coast voyage. The service has no connection to passenger accounts, Coder or the original course materials.

## What visitors can assess

- [Guide CSV](public/marbet/marbet_guide.csv) contains all 22 numbered passages. The port and date fields are blank for entries without a specific port.
- [Questions CSV](public/marbet/marbet_questions.csv) contains 36 questions in 26 conversations. Group by scenario_id and sort by turn. Multiple acceptable keys or sources are separated by a vertical bar. Empty passage IDs denote responses such as clarifications and refusals.
- Open Examples, choose a conversation and select Try it. Each example starts with clear context. Select Next question to use the previous answer. Expand the comparison under each reply to see the reference. You can also type a new question at any point.
- An example matches when the returned key is accepted and a factual quote comes from the right passage. These are development checks. They do not measure unrestricted conversation quality.

## Run locally

From the portfolio root, use Node 22 and Git. The project keeps the existing React and Vite dependencies.

    npm ci
    node --test src/marbet/guide.test.js src/marbet/hybrid.test.js
    npm run build
    npm run dev -- --open "/#/labs/marbet"

Vite alone serves the local guide. The local tests use simulated responses to exercise the AI boundary, failures, context and answer checking. CSV files are UTF-8 with a byte order mark. Choose comma as the separator when importing them in a spreadsheet. To rebuild both CSVs after changing the sample, run this from the portfolio root in a terminal with Node 22.

    node --input-type=module -e "import {datasets} from './src/marbet/examples.js'; import {writeFileSync} from 'node:fs'; for (const d of Object.values(datasets)) writeFileSync('public/marbet/'+d.file,d.text)"

## Enable hosted Qwen

This integration assumes the existing site is a Cloudflare Pages project with Git integration. Keep the build command npm run build, the output directory dist and the repository root as the project root. Pages discovers functions/api/marbet.js separately. Uploading only the built static files leaves guide mode available.

1. In Workers & Pages, open the portfolio Pages project and Settings.
2. Select the intended environment, then Bindings, Add, Workers AI. Enter AI as the variable name and save. Use the same name if you also enable it on a preview branch.
3. Deploy the changed repository through Git after saving the binding. If it is already deployed, redeploy it after binding. The production environment controls the custom domain.
4. Open /api/marbet on the deployment domain. A JSON response with configured set to true confirms binding detection. It does not execute the model.
5. On the lab page, check the Qwen switch, then use Try a paraphrase with Qwen. The laundry example should cite passage 14. A reply marked Guide fallback came from the local lookup. Check the function logs, model availability and usage limits before claiming live inference.

For a separate deployment check, provide the HTTPS site origin. This submits one fictional question, using up to two model calls, and fails if a rule-only fallback would be needed.

    node scripts/check-marbet.mjs https://nsappliedai.com

## Interpretation and limits

The [hosted Qwen model](https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/) is @cf/qwen/qwen3.8-27b. The earlier 35/36 result belongs to a different experiment on a private guide with local Qwen3-4B-Instruct-2507. Run a fresh evaluation before citing any hosted quality score.

With the binding available, Marbet initially enables Qwen. Visitors can switch it off. Known refusals and requests for clarification stay in the browser. The Pages Function receives a question of at most 400 characters and a small set of topic IDs. The server independently resolves the context and asks the model to choose a key from 46 excerpts. A match with a direct selection preserves that answer. Without an explicit match, another call checks the candidate against the passage. Marbet accepts only a known key or an abstention and renders source text from the catalog. A key can still point to the wrong option. The example answers never enter the prompt as grading data.

Browser history holds up to 50 turns in memory. Requests are marked no-store. This code does not write chats to a database. The hosting provider processes AI requests. Avoid personal information.

## Budget and operations

Cloudflare accounts have a daily free allowance. Paid plans can incur overage charges. Check your plan and monitor usage before sharing. Only /api/marbet invokes this Pages Function. The code checks browser origin and request size and allows a burst of 10 requests per IP per minute within each running instance. This is a soft throttle. Separate instances do not share counters. Add an edge rate limit for /api/marbet where supported, especially on a paid plan. Set MARBET_AI_DISABLED to 1 in the Pages environment and redeploy to stop inference while keeping the guide available. No client API key is required.

- [Cloudflare Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/#workers-ai)
- [Workers AI usage and pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [Pages Functions routing](https://developers.cloudflare.com/pages/functions/routing/)
