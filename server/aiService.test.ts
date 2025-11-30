import { describe, expect, it } from "vitest";
import { generateAIResponse, formatMessagesForAI } from "./aiService";

describe("AI Service", () => {
  describe("formatMessagesForAI", () => {
    it("should format conversation history correctly", () => {
      const history = [
        { role: "system" as const, content: "You are a helpful assistant" },
        { role: "user" as const, content: "Hello" },
        { role: "assistant" as const, content: "Hi there!" },
      ];

      const formatted = formatMessagesForAI(history);

      expect(formatted).toHaveLength(3);
      expect(formatted[0]).toEqual({ role: "system", content: "You are a helpful assistant" });
      expect(formatted[1]).toEqual({ role: "user", content: "Hello" });
      expect(formatted[2]).toEqual({ role: "assistant", content: "Hi there!" });
    });

    it("should handle empty conversation history", () => {
      const formatted = formatMessagesForAI([]);
      expect(formatted).toHaveLength(0);
    });
  });

  describe("generateAIResponse", () => {
    it("should generate a response from AI", async () => {
      const messages = [
        { role: "user" as const, content: "Say 'test successful' and nothing else" },
      ];

      const response = await generateAIResponse(messages);

      expect(response).toBeDefined();
      expect(typeof response).toBe("string");
      expect(response.length).toBeGreaterThan(0);
    }, 30000);

    it("should handle conversation context", async () => {
      const messages = [
        { role: "system" as const, content: "You are a math tutor" },
        { role: "user" as const, content: "What is 2 + 2?" },
      ];

      const response = await generateAIResponse(messages);

      expect(response).toBeDefined();
      expect(typeof response).toBe("string");
      expect(response.length).toBeGreaterThan(0);
    }, 30000);
  });
});
