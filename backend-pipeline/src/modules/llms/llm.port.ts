import { AugmentedPrompt } from "../augmentations/augmentation.type";

export interface ILLMService {
  stream(prompt: AugmentedPrompt): AsyncGenerator<string>;
}