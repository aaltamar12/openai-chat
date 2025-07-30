import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const tools: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "Get current weather for a city",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "City name" },
          unit: { type: "string", enum: ["celsius", "fahrenheit"] },
        },
        required: ["city"],
      },
    },
  },
];

async function getWeather(city: string, unit = "celsius"): Promise<string> {
  // In production: call a real weather API
  return `${city}: 22°${unit === "celsius" ? "C" : "F"}, partly cloudy`;
}

export async function chatWithTools(userMessage: string): Promise<string> {
  const messages: OpenAI.ChatCompletionMessageParam[] = [{ role: "user", content: userMessage }];
  const response = await openai.chat.completions.create({ model: "gpt-4o-mini", messages, tools });
  const msg = response.choices[0].message;

  if (!msg.tool_calls?.length) return msg.content ?? "";

  const toolCall = msg.tool_calls[0];
  const args = JSON.parse(toolCall.function.arguments) as { city: string; unit?: string };
  const result = await getWeather(args.city, args.unit);

  const finalResponse = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      ...messages,
      msg,
      { role: "tool", tool_call_id: toolCall.id, content: result },
    ],
  });
  return finalResponse.choices[0].message.content ?? "";
}
