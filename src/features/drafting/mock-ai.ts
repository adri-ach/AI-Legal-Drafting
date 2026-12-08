/**
 * Stand-in for the AI model calls in the drafting flow ("prepares the questionnaire",
 * "generates the draft"). Tests set `delayMs` to 0.
 */
export const mockAi = { delayMs: 1600 };

export const waitForAi = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, mockAi.delayMs));
