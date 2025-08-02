import { chat } from "../services/chatService";

jest.mock("openai", () => {
  return {
    default: jest.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: jest.fn().mockResolvedValue({
            choices: [{ message: { role: "assistant", content: "Hello!" } }],
            usage: { prompt_tokens: 10, completion_tokens: 5 },
          }),
        },
      },
    })),
  };
});

describe("chatService", () => {
  describe("chat", () => {
    it("returns assistant reply", async () => {
      const result = await chat([{ role: "user", content: "Hi" }]);
      expect(result.content).toBe("Hello!");
      expect(result.role).toBe("assistant");
    });

    it("propagates OpenAI API errors", async () => {
      const openaiModule = require("openai");
      openaiModule.default.mockImplementationOnce(() => ({
        chat: {
          completions: {
            create: jest.fn().mockRejectedValue(
              Object.assign(new Error("Rate limit exceeded"), { status: 429 })
            ),
          },
        },
      }));
      await expect(chat([{ role: "user", content: "hi" }])).rejects.toMatchObject({
        status: 429,
      });
    });
  });
});
