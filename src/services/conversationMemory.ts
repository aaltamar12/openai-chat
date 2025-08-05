import { createClient } from "redis";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

const redis = createClient({ url: process.env.REDIS_URL });
redis.connect().catch(console.error);

const MAX_MESSAGES = 40;
const SESSION_TTL = 60 * 60 * 2; // 2 hours

/**
 * Append a message to the session history stored in Redis.
 * Caps history at MAX_MESSAGES to prevent unbounded context growth.
 */
export async function appendMessage(
  sessionId: string,
  message: ChatCompletionMessageParam
): Promise<void> {
  const key = `chat:session:${sessionId}`;
  await redis.rPush(key, JSON.stringify(message));
  await redis.lTrim(key, -MAX_MESSAGES, -1);
  await redis.expire(key, SESSION_TTL);
}

/**
 * Retrieve full message history for a session, suitable for passing to OpenAI.
 */
export async function getHistory(
  sessionId: string
): Promise<ChatCompletionMessageParam[]> {
  const key = `chat:session:${sessionId}`;
  const raw = await redis.lRange(key, 0, -1);
  return raw.map((r) => JSON.parse(r) as ChatCompletionMessageParam);
}

export async function clearSession(sessionId: string): Promise<void> {
  await redis.del(`chat:session:${sessionId}`);
}
