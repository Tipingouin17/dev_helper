import { invokeLLM, type Message } from "./_core/llm";

export async function generateAIResponse(
  messages: Message[],
  modelProvider?: string
): Promise<string> {
  try {
    const response = await invokeLLM({
      messages,
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content) return "";
    
    if (typeof content === "string") {
      return content;
    }
    
    // Handle array content (extract text from TextContent parts)
    return content
      .filter(part => part.type === "text")
      .map(part => (part as { type: "text"; text: string }).text)
      .join("\n");
  } catch (error: unknown) {
    const err = error as { message?: string };
    console.error("[AI Service] Error generating response:", err);
    throw new Error(`AI generation failed: ${err.message || "Unknown error"}`);
  }
}

export function formatMessagesForAI(
  conversationHistory: Array<{ role: "user" | "assistant" | "system"; content: string }>
): Message[] {
  return conversationHistory.map(msg => ({
    role: msg.role,
    content: msg.content,
  }));
}
