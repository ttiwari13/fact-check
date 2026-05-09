const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-latest:generateContent?key=${GEMINI_API_KEY}`;


// Delay helper
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Retry wrapper with exponential backoff
async function callGeminiWithRetry(body, retries = 3, delayMs = 2000) {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (data.error) {
      const isRateLimit =
        data.error.code === 429 ||
        data.error.status === "RESOURCE_EXHAUSTED" ||
        data.error.message?.toLowerCase().includes("quota");

      if (isRateLimit && i < retries - 1) {
        console.warn(`Rate limited. Retrying in ${delayMs}ms... (attempt ${i + 1})`);
        await delay(delayMs);
        delayMs *= 2; // exponential backoff
        continue;
      }

      console.error("Gemini API Error:", data.error);
      throw new Error(data.error.message);
    }

    const parts = data.candidates?.[0]?.content?.parts || [];
    return parts.map((p) => p.text || "").join("");
  }
}

async function callGemini(prompt, useGrounding = false) {
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 512, // reduced from 1024 to save quota
    },
  };

  if (useGrounding) {
    body.tools = [{ google_search: {} }];
  }

  return callGeminiWithRetry(body);
}

function parseJSON(text, fallback) {
  try {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch {
    console.warn("JSON parse failed, raw text:", text);
    return fallback;
  }
}

// Step 1: Extract claims (trimmed prompt to save tokens)
export async function extractClaims(documentText) {
  const prompt = `Extract 5 verifiable factual claims (stats, dates, figures) from this document.
Respond ONLY with a valid JSON array, no markdown:
[{"id":1,"claim":"exact claim","category":"statistic|date|financial|technical|market_data","context":"brief context"}]

Document:
${documentText.slice(0, 4000)}`; // reduced from 8000

  const text = await callGemini(prompt, false);
  return parseJSON(text, []);
}

// Step 2: Verify claims sequentially with delay to avoid rate limits
export async function verifyClaim(claim) {
  await delay(1500); // wait 1.5s between each verification call

  const prompt = `Fact-check this claim with web search.
Respond ONLY with JSON, no markdown:
{"verdict":"VERIFIED","confidence":85,"explanation":"finding","correct_value":null,"source":"source"}
Verdict: VERIFIED, INACCURATE, or FALSE.
Claim: "${claim.claim}"
Context: ${claim.context}`;

  const text = await callGemini(prompt, true);
  return parseJSON(text, {
    verdict: "FALSE",
    confidence: 0,
    explanation: "Could not verify.",
    correct_value: null,
    source: null,
  });
}

// Step 3: Summary
export async function generateSummary(claims, results) {
  await delay(1000);

  const combined = claims.map((c, i) => ({
    claim: c.claim,
    verdict: results[i]?.verdict,
  }));

  const prompt = `Summarize these fact-check results as JSON only, no markdown:
{"overall_trust_score":75,"risk_level":"MEDIUM","headline":"one sentence","key_issues":["issue1"],"recommendation":"2-3 sentences"}
risk_level: LOW, MEDIUM, HIGH, or CRITICAL.
Results: ${JSON.stringify(combined)}`;

  const text = await callGemini(prompt, false);
  return parseJSON(text, {
    overall_trust_score: 50,
    risk_level: "MEDIUM",
    headline: "Analysis complete.",
    key_issues: [],
    recommendation: "Review flagged claims manually.",
  });
}