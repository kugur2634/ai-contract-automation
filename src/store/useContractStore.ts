import { create } from 'zustand';
import { ContractTemplate, ChatMessage } from '../types/contract';

const isFilledValue = (val: unknown): boolean => {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string') return val.trim() !== '';
  if (typeof val === 'object') return Object.keys(val as Record<string, unknown>).length > 0;
  return Boolean(val);
};

interface ContractStoreState {
  selectedTemplate: ContractTemplate | null;
  collectedData: Record<string, string>;
  chatHistory: ChatMessage[];
  isComplete: boolean;
  generatedContractHtml: string;
  isDrafting: boolean;
  isInterviewerLoading: boolean;
  isEditingContract: boolean;
  isContractOutdated: boolean;
  
  // Actions
  selectTemplate: (template: ContractTemplate) => void;
  setCollectedField: (key: string, value: string) => void;
  updateCollectedData: (newData: Record<string, string>) => void;
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChatHistory: () => void;
  setIsComplete: (val: boolean) => void;
  setGeneratedContractHtml: (html: string) => void;
  setIsDrafting: (val: boolean) => void;
  setIsInterviewerLoading: (val: boolean) => void;
  setIsEditingContract: (val: boolean) => void;
  setIsContractOutdated: (val: boolean) => void;
  resetSession: () => void;
  getProgress: () => { filledCount: number; totalCount: number; percentage: number };
}

export const useContractStore = create<ContractStoreState>((set, get) => ({
  selectedTemplate: null,
  collectedData: {},
  chatHistory: [],
  isComplete: false,
  generatedContractHtml: '',
  isDrafting: false,
  isInterviewerLoading: false,
  isEditingContract: false,
  isContractOutdated: false,

  selectTemplate: (template) => {
    set({
      selectedTemplate: template,
      collectedData: {},
      chatHistory: [
        {
          id: 'welcome-1',
          sender: 'interviewer',
          text: `Merhaba! Ben Sözleşme Veri Toplama Asistanınızım. "${template.title}" hazırlamak için gerekli yasal parametreleri birkaç adımda birlikte toplayacağız. Başlamaya hazır mısınız? İlk olarak tarafların şirket unvanlarını belirterek başlayabiliriz.`,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        }
      ],
      isComplete: false,
      generatedContractHtml: '',
      isDrafting: false,
      isEditingContract: false,
      isContractOutdated: false,
    });
  },

  setCollectedField: (key, value) => {
    set((state) => {
      const updated = { ...state.collectedData, [key]: value };
      const totalFields = state.selectedTemplate?.required_fields.length || 0;
      const filledFields =
        state.selectedTemplate?.required_fields.filter((f) => isFilledValue(updated[f.key])).length || 0;
      const hasGenerated = Boolean(state.generatedContractHtml && state.generatedContractHtml.trim() !== '');
      return {
        collectedData: updated,
        isComplete: totalFields > 0 && filledFields >= totalFields,
        isContractOutdated: hasGenerated ? true : state.isContractOutdated,
      };
    });
  },

  updateCollectedData: (newData) => {
    set((state) => {
      const updated = { ...state.collectedData, ...newData };
      const totalFields = state.selectedTemplate?.required_fields.length || 0;
      const filledFields =
        state.selectedTemplate?.required_fields.filter((f) => isFilledValue(updated[f.key])).length || 0;
      return {
        collectedData: updated,
        isComplete: totalFields > 0 && filledFields >= totalFields,
      };
    });
  },

  addChatMessage: (msg) => {
    const newMessage: ChatMessage = {
      ...msg,
      id: 'msg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    };
    set((state) => ({
      chatHistory: [...state.chatHistory, newMessage]
    }));
  },

  clearChatHistory: () => set({ chatHistory: [] }),
  setIsComplete: (val) => set({ isComplete: val }),
  setGeneratedContractHtml: (html) => set({ generatedContractHtml: html, isContractOutdated: false }),
  setIsDrafting: (val) => set({ isDrafting: val }),
  setIsInterviewerLoading: (val) => set({ isInterviewerLoading: val }),
  setIsEditingContract: (val) => set({ isEditingContract: val }),
  setIsContractOutdated: (val) => set({ isContractOutdated: val }),

  resetSession: () => set({
    selectedTemplate: null,
    collectedData: {},
    chatHistory: [],
    isComplete: false,
    generatedContractHtml: '',
    isDrafting: false,
    isInterviewerLoading: false,
    isEditingContract: false,
    isContractOutdated: false,
  }),

  getProgress: () => {
    const state = get();
    if (!state.selectedTemplate) return { filledCount: 0, totalCount: 0, percentage: 0 };
    const totalCount = state.selectedTemplate.required_fields.length;
    const filledCount = state.selectedTemplate.required_fields.filter(
      (f) => isFilledValue(state.collectedData[f.key])
    ).length;
    const percentage = totalCount > 0 ? Math.round((filledCount / totalCount) * 100) : 0;
    return { filledCount, totalCount, percentage };
  }
}));
