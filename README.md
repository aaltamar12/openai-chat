# openai-chat

OpenAI chat completion service with streaming, function calling, embeddings, and Redis response cache.

## Setup

```bash
npm install
cp .env.example .env
```

## Environment Variables

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | OpenAI API key |
| `OPENAI_MODEL` | Model ID (default: gpt-4o) |
| `REDIS_URL` | Redis for response caching |
| `CACHE_TTL_SECONDS` | Cache TTL in seconds (default: 3600) |

## Usage

```ts
import { chat, chatStream } from "./src/services/chatService";

// Standard completion
const reply = await chat([{ role: "user", content: "Hello!" }]);

// Streaming
for await (const chunk of chatStream([{ role: "user", content: "Tell me a story" }])) {
  process.stdout.write(chunk);
}
```
