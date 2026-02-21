import { Ollama } from "ollama";
import type { AIProvider, AIMessage } from "./provider";

export class OllamaProvider implements AIProvider {
  name = "ollama";
  private client: Ollama;
  private model = "llama3.2";

  constructor() {
    this.client = new Ollama({
      host: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
    });
  }

  async complete(messages: AIMessage[]): Promise<string> {
    const response = await this.client.chat({
      model: this.model,
      messages,
      stream: false,
    });
    return response.message.content;
  }

  async *completeStream(messages: AIMessage[]): AsyncGenerator<string> {
    const response = await this.client.chat({
      model: this.model,
      messages,
      stream: true,
    });
    for await (const part of response) {
      yield part.message.content;
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      await this.client.list();
      return true;
    } catch {
      return false;
    }
  }
}
