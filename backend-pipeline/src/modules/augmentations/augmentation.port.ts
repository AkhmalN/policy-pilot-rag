import { AssembleInput, AugmentedPrompt } from "./augmentation.type";

export interface IAugmentationService {
  assemble(input: AssembleInput): AugmentedPrompt;
}