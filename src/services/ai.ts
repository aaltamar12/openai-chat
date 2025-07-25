import OpenAI from "openai";
import { createClient } from "redis";
import crypto from "crypto";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const redis = createClient({ url: process.env.REDIS_URL });
redis.connect();

interface Message { role: "user" | "assistant" | "system"; content: string }

function cacheKey(messages: Message[]): string {
  return `ai:cache:${crypto.createHash("sha256").update(JSON.stringify(messages)).digest("hex")}`;
}

export async function chat(messages: Message[], useCache = true): Promise<string> {
  if (useCache) {
    const cached = await redis.get(cacheKey(messages));
    if (cached) return cached;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 1000,
    temperature: 0.7,
  });

  const reply = response.choices[0].message.content ?? "";
  if (useCache) await redis.set(cacheKey(messages), reply, { EX: 3600 });
  return reply;
}

export async function* streamChat(messages: Message[]): AsyncGenerator<string> {
  const stream = openai.chat.completions.stream({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 1000,
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}

export async function embed(text: string): Promise<number[]> {
  const res = await openai.embeddings.create({ model: "text-embedding-3-small", input: text });
  return res.data[0].embedding;
}
