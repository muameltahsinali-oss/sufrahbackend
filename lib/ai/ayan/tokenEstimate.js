/**
 * Rough token estimate from text length (for observability only).
 * @param {unknown} value
 */
export function estimateTokens(value) {
  const text = typeof value === "string" ? value : JSON.stringify(value ?? "");
  return Math.ceil(text.length / 4);
}

/**
 * @param {Array<{ role?: string, parts?: Array<{ text?: string }> }>} contents
 */
export function estimateContentsTokens(contents) {
  if (!Array.isArray(contents)) return 0;
  let total = 0;
  for (const block of contents) {
    const parts = block?.parts;
    if (!Array.isArray(parts)) continue;
    for (const part of parts) {
      if (typeof part?.text === "string") total += estimateTokens(part.text);
      if (part?.functionResponse) total += estimateTokens(part.functionResponse);
      if (part?.functionCall) total += estimateTokens(part.functionCall);
    }
  }
  return total;
}
