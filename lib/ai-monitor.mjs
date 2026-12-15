// Server-side only. No scheduler or public endpoint is installed.
export async function analyzeHealth(metrics, {apiKey, model, enabled = false, fetchImpl = fetch} = {}) {
  if (!enabled) return {status: "disabled"};
  if (!apiKey || !model) throw new Error("Missing AI configuration");
  const safe = {};
  for (const key of ["activeDeals", "failedRequests", "openDisputes", "staleShipments"]) {
    const value = metrics?.[key];
    if (!Number.isSafeInteger(value) || value < 0) throw new Error("Invalid aggregate metric: " + key);
    safe[key] = value;
  }
  const response = await fetchImpl("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {"Authorization": "Bearer " + apiKey, "Content-Type": "application/json"},
    body: JSON.stringify({model, store: false, max_output_tokens: 500,
      instructions: "Analyze aggregate DealSure health metrics. Report anomalies and suggested human checks in Thai. Never authorize payments or modify records. Counts alone do not prove fraud.",
      input: JSON.stringify(safe)})
  });
  if (!response.ok) throw new Error("AI request failed: " + response.status);
  const data = await response.json();
  return {status: "review_required", report: (data.output || []).flatMap(item => item.content || []).filter(item => item.type === "output_text").map(item => item.text).join("\n")};
}
