import express from "express";
import { chat, streamChat } from "./services/ai";

const app = express();
app.use(express.json());

app.post("/chat", async (req, res) => {
  const { messages } = req.body;
  const reply = await chat(messages);
  res.json({ reply });
});

app.post("/chat/stream", async (req, res) => {
  const { messages } = req.body;
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  for await (const chunk of streamChat(messages)) {
    res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
  }
  res.write("data: [DONE]\n\n");
  res.end();
});

app.listen(3000, () => console.log("AI API on :3000"));
