import ollama from "ollama";

const MODEL = "gemma4:31b-cloud";

export async function callModel(messages) {
  try {
    const response = await ollama.chat({
      model: MODEL,
      messages,
      options: {
        temperature: 0.2,
        num_ctx: 16384
      }
    });
    return response;
  } catch (err) {
    console.log("\n⚠️  Model error, retrying in 3s...\n", err.message);
    await new Promise(r => setTimeout(r, 3000));
    return await ollama.chat({
      model: MODEL,
      messages,
      options: { temperature: 0.1 }
    });
  }
}
