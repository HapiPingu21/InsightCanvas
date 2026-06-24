# InsightCanvas — LLM-Powered Data Storytelling Platform

InsightCanvas transforms uploaded CSV and Excel data into data-quality signals, interactive Plotly visualisations, and traceable executive stories.

## Features

- CSV, XLSX, and XLS imports; processing stays in the browser in demo mode.
- Built-in business dataset, channel filter, KPI calculations, and data coverage checks.
- Interactive Plotly revenue dashboard with hover values.
- Evidence-aware insight surface: each narrative is derived from the same displayed metrics and periods.
- Cute but restrained motion, including staggered dashboard entrance, gentle logo float, and button feedback. Respects reduced-motion preferences.
- `/api/insights` is the secure Vercel Function boundary for the live LLM integration.

## Run locally

Prerequisite: Node.js 20+.

```bash
git clone https://github.com/YOUR-USERNAME/insight-canvas.git
cd insight-canvas
npm install
npm run dev
```

Open `http://localhost:3000`. To verify the production build:

```bash
npm run build
npm run start
```

## Dataset format

Use columns named `month` / `date` / `period`, `revenue` / `sales` / `amount`, and `orders` / `transactions`. `channel` and `region` are optional.

```csv
month,revenue,orders,channel,region
Jan,48200,642,Direct,DACH
Feb,51600,684,Partner,UK
```

## Deploy free on Vercel

1. Create a GitHub repository named `insight-canvas`.
2. From this folder, commit and push:

   ```bash
   git add .
   git commit -m "Build InsightCanvas MVP"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/insight-canvas.git
   git push -u origin main
   ```

3. Sign in to [Vercel](https://vercel.com) using GitHub.
4. Select **Add New → Project**, import `insight-canvas`, then click **Deploy**.
5. Every later push to `main` deploys automatically. No environment variables are required for demo mode.

## Add secure LLM orchestration

Never put a model API key in frontend code. Add `OPENAI_API_KEY` in **Vercel → Project Settings → Environment Variables**, then implement the provider call in `src/app/api/insights/route.ts`.

Send a compact profile—not raw sensitive data—to the route: headers, data types, aggregates, anomalies, and chart IDs. Require structured model output:

```json
{ "claim": "…", "evidence": ["revenue-chart", "metric-growth"], "confidence": "high" }
```

Only render insights whose evidence IDs exist in the dashboard. This keeps the portfolio statement “every generated insight is traceable” true.

## Recommended next work

1. Build a general-purpose data profiler for types, missing values, duplicates, and outliers.
2. Use the LLM route to suggest three analytical questions based on that profile.
3. Add a structured-output validator and an evaluation dataset for evidence checking.
4. Add Supabase Auth and saved projects only after deciding which customer data may be stored.
5. Add PDF export and shareable read-only links.

## Project structure

```text
src/app/page.tsx                Import, profile, dashboard, insight UI
src/components/PlotlyChart.tsx  Client-side Plotly wrapper
src/app/api/insights/route.ts   Secure server endpoint for LLM calls
```
