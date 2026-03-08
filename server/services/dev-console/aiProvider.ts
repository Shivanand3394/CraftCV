type ChatMessage = {
  role: "system" | "user";
  content: string;
};

export async function runOpenRouterChat(
  messages: ChatMessage[],
  modelOverride?: string
) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY");
  }

  const baseUrl =
    process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";

  const primaryModel =
    modelOverride ||
    process.env.OPENROUTER_CODING_MODEL ||
    "qwen/qwen3-coder:free";

  const fallbackModel =
    process.env.OPENROUTER_CODING_FALLBACK ||
    "openrouter/free";

  async function callModel(model: string) {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://craftcv.dev-console",
        "X-Title": "CraftCV Dev Console",
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 2000,
        messages,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OpenRouter error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "";
  }

  try {
    return await callModel(primaryModel);
  } catch (err) {
    console.warn("Primary model failed, trying fallback...", err);
    return await callModel(fallbackModel);
  }
}