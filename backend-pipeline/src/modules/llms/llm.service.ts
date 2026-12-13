import OpenAI from "openai";
import config from "../../config/env";
import { AugmentedPrompt } from "../augmentations/augmentation.type";
import { ILLMService } from "./llm.port";

export class LLMService implements ILLMService {
  private readonly openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      baseURL: config.LLM.baseURL,
      apiKey: config.LLM.apiKey,
    });
  }

  async *stream(prompt: AugmentedPrompt): AsyncGenerator<string> {
    const response = await this.openai.chat.completions.create({
      model: config.LLM.model,
      stream: true,
      temperature: 0,
      top_p: 0.95,
      max_tokens: 16384,
      messages: [
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ],
    });

    for await (const chunk of response) {
      const token = chunk.choices[0]?.delta?.content;
      if (token) yield token;
    }
  }
}