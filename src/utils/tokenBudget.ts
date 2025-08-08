import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

// Conservative estimate: 4 chars ≈ 1 token
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Truncate oldest messages so the total estimated token count stays under the
 * budget. Always keeps the system message (index 0) and the latest user turn.
 *
 * Without this, long sessions would silently exceed the model context window
 * and receive a 400 error from OpenAI.
 */
export function fitWithinBudget(
  messages: ChatCompletionMessageParam[],
  maxTokens = 120_000
): ChatCompletionMessageParam[] {
  const system = messages[0]?.role === "system" ? [messages[0]] : [];
  const rest = messages.slice(system.length);

  let total = system.reduce((s, m) => s + estimateTokens(String(m.content ?? "")), 0);
  const kept: ChatCompletionMessageParam[] = [];

  for (let i = rest.length - 1; i >= 0; i--) {
    const tokens = estimateTokens(String(rest[i].content ?? ""));
    if (total + tokens > maxTokens) break;
    kept.unshift(rest[i]);
    total += tokens;
  }

  return [...system, ...kept];
}
