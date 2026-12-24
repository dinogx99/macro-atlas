export interface Macro {
  id: string;
  name: string;
  description?: string; // Optional description for the macro
  code: string;
  createdAt: string;
  lastRanAt?: string;
  executionCount: number;
}

export interface ExecutionResult {
  message: string;
  logs?: string[];
  error?: string;
  durationMs?: number;
}

export interface ProcessField {
  id: string;
  name: string;
  assignedMacroId: string | null;
}

export interface Process {
  id: string;
  name: string;
  description?: string; // Optional description for the process
  jobCategory?: string; // Added to group processes by job categories
  priority?: number; // Added to order processes within a job
  fields: ProcessField[];
  createdAt: string;
  updatedAt: string;
}
