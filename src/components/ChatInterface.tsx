'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useContractStore } from '@/store/useContractStore';
import { cn } from '@/lib/utils';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { CollectedDataEditor } from './CollectedDataEditor';

interface ChatInterfaceProps {
  onSendMessage: (text: string) => Promise<void>;
  onTriggerDraft: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSendMessage, onTriggerDraft }) => {
  const {
    chatHistory,
    isInterviewerLoading,
    isComplete,
    isDrafting,
    generatedContractHtml
  } = useContractStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isInterviewerLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isInterviewerLoading) return;
    const currentText = input;
    setInput('');
    await onSendMessage(currentText);
  };

  const hasGeneratedContract = Boolean(generatedContractHtml && generatedContractHtml.trim() !== '');

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-deva-border dark:border-slate-800">
      {/* Sohbet Başlığı */}
      <div className="px-4 py-3 border-b border-deva-border dark:border-slate-800 bg-deva-bg dark:bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-deva-blue flex items-center justify-center text-white shadow-sm">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-deva-navy dark:text-blue-300">
              {hasGeneratedContract ? 'Hukuk Danışmanı (Revizyon Modu)' : 'Mülakat Asistanı'}
            </h3>
            <p className="text-[11px] text-[#8d8d8d] dark:text-slate-400">
              {isInterviewerLoading ? 'Yanıt hazırlanıyor...' : 'Çevrimiçi'}
            </p>
          </div>
        </div>

        {isComplete && !hasGeneratedContract && (
          <button
            type="button"
            onClick={onTriggerDraft}
            disabled={isDrafting}
            className="text-xs px-3 py-1.5 bg-deva-blue text-white rounded-md font-semibold hover:bg-deva-navy flex items-center gap-1 shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sözleşmeyi Oluştur</span>
          </button>
        )}
      </div>

      {/* Mesaj Listesi */}
      <div
        role="log"
        aria-live="polite"
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-slate-900"
      >
        {chatHistory.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={cn('flex gap-2.5', isUser ? 'justify-end' : 'justify-start')}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-lg bg-deva-light dark:bg-slate-800 border border-deva-border dark:border-slate-700 flex items-center justify-center text-deva-blue dark:text-blue-400 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={cn(
                  'max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
                  isUser
                    ? 'bg-deva-blue text-white'
                    : 'bg-deva-bg dark:bg-slate-800 text-deva-dark dark:text-slate-100 border border-deva-border dark:border-slate-700'
                )}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div
                  className={cn(
                    'text-[10px] mt-1 text-right',
                    isUser ? 'text-white/80' : 'text-[#8d8d8d] dark:text-slate-400'
                  )}
                >
                  {msg.timestamp}
                </div>
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-lg bg-deva-navy dark:bg-blue-700 flex items-center justify-center text-white shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isInterviewerLoading && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-7 h-7 rounded-lg bg-deva-light dark:bg-slate-800 border border-deva-border dark:border-slate-700 flex items-center justify-center text-deva-blue dark:text-blue-400 shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-deva-bg dark:bg-slate-800 border border-deva-border dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-deva-muted dark:text-slate-300 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-deva-blue dark:text-blue-400" />
              <span>Veriler inceleniyor ve yanıt üretiliyor...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Revizyon İpucu */}
      {hasGeneratedContract && (
        <div className="px-4 py-2 bg-deva-light dark:bg-slate-800/80 border-t border-deva-border dark:border-slate-800 text-[11px] text-deva-navy dark:text-blue-300 flex items-center justify-between">
          <span>💡 İpucu: Sözleşmede değiştirmek istediğiniz maddeleri buraya yazarak revize edebilirsiniz.</span>
        </div>
      )}

      {/* Toplanan Veriler Akordeon Editörü */}
      <CollectedDataEditor onTriggerDraft={onTriggerDraft} />

      {/* Mesaj Giriş Formu */}
      <form onSubmit={handleSubmit} className="p-3 bg-white dark:bg-slate-900 border-t border-deva-border dark:border-slate-800">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={2000}
            placeholder={
              hasGeneratedContract
                ? 'Revizyon talebinizi yazın (Örn: Fesih süresini 45 gün yap)...'
                : 'Bilgileri yanıtlayın veya soru sorun...'
            }
            disabled={isInterviewerLoading || isDrafting}
            className="flex-1 text-sm px-4 py-2.5 rounded-lg border border-deva-border dark:border-slate-700 bg-white dark:bg-slate-800 text-deva-dark dark:text-slate-100 placeholder-[#8d8d8d] dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-deva-blue focus:border-transparent disabled:bg-deva-bg dark:disabled:bg-slate-800/50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isInterviewerLoading || isDrafting}
            aria-label="Mesaj Gönder"
            className="p-2.5 bg-deva-blue text-white rounded-lg hover:bg-deva-navy disabled:bg-deva-border dark:disabled:bg-slate-800 disabled:text-[#8d8d8d] dark:disabled:text-slate-600 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
