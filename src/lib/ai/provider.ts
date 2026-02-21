import { OllamaProvider } from "./ollama";

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIProvider {
  name: string;
  complete(messages: AIMessage[]): Promise<string>;
  completeStream(messages: AIMessage[]): AsyncGenerator<string>;
  isAvailable(): Promise<boolean>;
}

export function getAIProvider(): AIProvider {
  return new OllamaProvider();
}
