export type FieldType = 'string' | 'number' | 'date';

export interface TemplateField {
  key: string;
  label: string;
  placeholder?: string;
  description?: string;
  type?: FieldType;
}

export interface ContractTemplate {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  badge: string;
  required_fields: TemplateField[];
  generateDraftText: (data: Record<string, string>) => string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'interviewer' | 'system';
  text: string;
  timestamp: string;
  isDraftTrigger?: boolean;
}

export interface InterviewerApiResponse {
  reply: string;
  updatedData: Record<string, string>;
  missingFields: string[];
  isComplete: boolean;
}

export interface DrafterApiResponse {
  contractHtml: string;
  summary?: string;
  success: boolean;
  error?: string;
}

