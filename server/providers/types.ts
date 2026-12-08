import type { QuantaContextBundle } from "../quantaKnowledge.ts";

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface ProviderSwitchInfo {
  previousProvider: string;
  newProvider: string;
  modelId: string;
  reason?: string;
  hadPartialOutput: boolean;
}

export interface ProviderRequestOptions {
  signal?: AbortSignal;
  enableWebGrounding?: boolean;
  onProviderSwitch?: (switchInfo: ProviderSwitchInfo) => Promise<void> | void;
  timeoutConfig?: {
    connectMs?: number;
    firstTokenMs?: number;
    idleStreamMs?: number;
    totalMs?: number;
  };
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ProviderResponse {
  reply: string;
  followUps?: string[];
  groundingSources?: GroundingSource[];
  sourceMode?: "corpus_only" | "corpus_plus_web";
  providerMeta: {
    providerName: string;
    modelId: string;
    keyId?: string;
  };
}

export interface AIProviderAdapter {
  id: string;
  name: string;
  isConfigured(): boolean;
  discoverModels(): Promise<string[]>;
  generate(
    message: string,
    history: ChatTurn[],
    context: QuantaContextBundle,
    options?: ProviderRequestOptions
  ): Promise<ProviderResponse>;
  stream(
    message: string,
    history: ChatTurn[],
    context: QuantaContextBundle,
    onChunk: (text: string) => void,
    options?: ProviderRequestOptions
  ): Promise<ProviderResponse>;
}

export interface ProviderHealthState {
  providerId: string;
  isAvailable: boolean;
  cooldownUntil: number;
  retryAfterSec: number | null;
  consecutiveFailures: number;
  lastError?: string;
  authFailed: boolean; // 401
}
