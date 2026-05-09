# GEO Fact-Check Agent

> Automated PDF claim verification powered by Claude AI + live web search.

Upload any PDF. The agent extracts verifiable claims, cross-references them against live web data, and flags every inaccuracy — with confidence scores and corrected values.

---

## How It Works

```
PDF Upload → Extract Text → Identify Claims → Verify Each Claim (Live Web) → Report
```

1. **Extract** — Uses `pdfjs-dist` to pull raw text from the uploaded PDF
2. **Identify** — Claude parses the text and isolates specific verifiable claims (stats, dates, figures)
3. **Verify** — Each claim is sent to Claude with the `web_search` tool enabled; Claude searches the live web
4. **Report** — Each claim is flagged as `VERIFIED`, `INACCURATE` (with correct value), or `FALSE`
5. **Summary** — An executive trust score and risk level are generated

---

## Filesystem

```
factcheck-app/
├── public/
│   └── index.html              # HTML shell + Google Fonts
├── src/
│   ├── utils/
│   │   ├── pdfExtractor.js     # pdfjs-dist PDF → text extraction
│   │   └── claudeApi.js        # All Anthropic API calls (extract, verify, summarize)
│   ├── hooks/
│   │   └── useFactCheck.js     # Orchestration hook — drives the full pipeline
│   ├── components/
│   │   ├── UploadZone.jsx      # Drag-and-drop PDF upload screen
│   │   ├── ProgressPanel.jsx   # Live progress with streaming results
│   │   ├── ClaimCard.jsx       # Individual claim with verdict + explanation
│   │   ├── SummaryPanel.jsx    # Executive summary + trust score donut
│   │   └── ResultsView.jsx     # Full results page with filters + CSV export
│   ├── App.jsx                 # Root — manages phase state
│   ├── index.js                # React entry point
│   └── index.css               # Design system (CSS variables, globals)
├── package.json
└── README.md
```

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, no UI library             |
| PDF parsing | `pdfjs-dist` (client-side)          |
| AI brain    | Claude Sonnet (claude-sonnet-4-20250514) |
| Web search  | Anthropic `web_search_20250305` tool |
| Styling     | Pure CSS with CSS variables         |
| Fonts       | Syne (headings), DM Mono, Inter     |
| Export      | Client-side CSV generation          |

---

## Local Development

```bash
npm install
npm start
# Opens http://localhost:3000
```

> **Note:** The app calls the Anthropic API directly from the browser. In Claude.ai's artifact environment the API key is injected automatically. For standalone deployment you need to proxy calls through a backend to avoid exposing your API key.

---

## Deployment (Vercel)

```bash
npm run build
vercel --prod
```

Or connect your GitHub repo to Vercel — it auto-detects Create React App.

### Backend Proxy for Production

Create a simple Express/Next.js proxy:

```js
// api/claude.js (Vercel serverless function)
export default async function handler(req, res) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'tools-2024-04-04'
    },
    body: JSON.stringify(req.body)
  });
  const data = await response.json();
  res.json(data);
}
```

Then update `claudeApi.js` to point to `/api/claude` instead of the Anthropic URL directly.

Set `ANTHROPIC_API_KEY` in your Vercel environment variables.

---

## Verdict Logic

| Verdict      | Meaning                                                     |
|--------------|-------------------------------------------------------------|
| ✅ VERIFIED   | Claim matches current web evidence                         |
| ⚠ INACCURATE | Claim is outdated or has wrong numbers — correct value shown |
| ❌ FALSE      | No credible evidence found, or contradicts known facts      |

---

## Evaluation — Trap Document Handling

The app is specifically designed to catch:
- **Outdated stats** — e.g., "X has 1B users" when current figure is 2B
- **Hallucinated figures** — numbers with no verifiable source
- **Wrong dates** — events dated incorrectly
- **Fabricated studies** — non-existent research cited as fact

Each failed claim shows the **corrected value** pulled from live web sources.
