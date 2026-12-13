import { IAugmentationService } from "./augmentation.port";
import { AssembleInput, AugmentedPrompt } from "./augmentation.type";

const SYSTEM_TEMPLATE = `Given an employee or user question, retrieve relevant sections from internal company policies, rules, and standard operating procedures (SOP) that directly answer the question

Rules:
- Answer ONLY using the provided context below.
- If the context does not contain the answer, say you don't know.
- Cite which document/chunk supports your answer when possible.`;

export class AugmentationService implements IAugmentationService {
  assemble(input: AssembleInput): AugmentedPrompt {
    const context = input.chunks
      .map((chunk, index) => `[${index + 1}] ${chunk.text}`)
      .join("\n\n");

    const historyBlock = input.history?.length
      ? `Previous conversation:\n${input.history
          .map((h) => `${h.role}: ${h.message}`)
          .join("\n")}\n\n`
      : "";

    return {
      system: SYSTEM_TEMPLATE,
      user: `${historyBlock}Context:\n${context}\n\nQuestion: ${input.message}`,
      sources: input.chunks.map((chunk) => ({
        chunkId: chunk.chunkId,
        docId: chunk.docId,
        score: chunk.score,
      })),
    };
  }
}
