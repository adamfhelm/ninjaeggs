export interface Usage {
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  cost?: number | null;
}
