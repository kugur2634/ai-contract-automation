'use client';

import React, { useRef } from 'react';
import { useContractStore } from '@/store/useContractStore';
import { HeaderBar } from './HeaderBar';
import { ChatInterface } from './ChatInterface';
import { ContractPreview } from './ContractPreview';
import { useReactToPrint } from 'react-to-print';
import { InterviewerApiResponse, DrafterApiResponse } from '@/types/contract';

export const Workspace: React.FC = () => {
  const {
    selectedTemplate,
    addChatMessage,
    updateCollectedData,
    setIsComplete,
    setGeneratedContractHtml,
    setIsDrafting,
    setIsInterviewerLoading,
    generatedContractHtml
  } = useContractStore();

  const printRef = useRef<HTMLDivElement>(null);

  // react-to-print entegrasyonu
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: selectedTemplate
      ? `${selectedTemplate.shortTitle}_${new Date().toISOString().slice(0, 10)}`
      : 'Sozlesme',
  });

  // 1. Ajan (Interviewer) ile konuşma
  const handleSendMessage = async (userText: string) => {
    if (!selectedTemplate) return;

    addChatMessage({
      sender: 'user',
      text: userText,
    });

    // Eğer sözleşme zaten üretilmişse ve kullanıcı yeni bir şey yazıyorsa -> Revizyon Modu
    if (generatedContractHtml && generatedContractHtml.trim() !== '') {
      await handleRevisionRequest(userText);
      return;
    }

    setIsInterviewerLoading(true);

    try {
      const latestState = useContractStore.getState();
      const response = await fetch('/api/agent-interviewer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: selectedTemplate.id,
          currentCollectedData: latestState.collectedData,
          chatHistory: latestState.chatHistory
            .filter((m) => m.sender === 'user' || m.sender === 'interviewer')
            .slice(-20),
        })
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `API hatası: ${response.status}`);
      }

      const data: InterviewerApiResponse = await response.json();

      // Toplanan yeni verileri store'a aktar
      if (data.updatedData && Object.keys(data.updatedData).length > 0) {
        updateCollectedData(data.updatedData);
      }

      // Interviewer mesajını ekle
      addChatMessage({
        sender: 'interviewer',
        text: data.reply
      });

      if (data.isComplete) {
        setIsComplete(true);
        // En güncel store state'ini okuyarak stale closure sorununu önle (BUG-03)
        const freshCollectedData = {
          ...useContractStore.getState().collectedData,
          ...(data.updatedData || {}),
        };
        await triggerDraftGeneration(freshCollectedData);
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Bilinmeyen hata';
      console.error('Interviewer Error:', err);
      addChatMessage({
        sender: 'interviewer',
        text: `Üzgünüm, mesajınızı işlerken teknik bir sorun oluştu (${errorMessage}). Lütfen tekrar deneyin.`
      });
    } finally {
      setIsInterviewerLoading(false);
    }
  };

  // 2. Ajan (Legal Drafter) ile sözleşme üretme (Handoff)
  const triggerDraftGeneration = async (overrideData?: Record<string, string>) => {
    if (!selectedTemplate) return;

    setIsDrafting(true);
    const dataToSend = overrideData || useContractStore.getState().collectedData;

    try {
      const response = await fetch('/api/agent-drafter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate',
          templateId: selectedTemplate.id,
          templateTitle: selectedTemplate.title,
          collectedData: dataToSend
        })
      });

      const resData: DrafterApiResponse = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Sözleşme oluşturulamadı');
      }

      setGeneratedContractHtml(resData.contractHtml);
      addChatMessage({
        sender: 'interviewer',
        text: '🎉 Tebrikler! Tüm bilgiler eksiksiz toplandı ve Hukuk Ajanımız resmi sözleşmenizi başarıyla oluşturdu. Sağ panelden sözleşmenizi inceleyebilir, "Metni Düzenle" butonuyla rötuş yapabilir veya doğrudan "PDF İndir" ile belgenizi kaydedebilirsiniz.'
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Bilinmeyen hata';
      console.error('Drafter Error:', err);
      addChatMessage({
        sender: 'interviewer',
        text: `Hukuk Ajanı sözleşmeyi hazırlarken bir sorunla karşılaştı: ${errorMessage}. Üstteki "Sözleşmeyi Oluştur" butonuna basarak tekrar deneyebilirsiniz.`
      });
    } finally {
      setIsDrafting(false);
    }
  };

  // Revizyon Talebi
  const handleRevisionRequest = async (revisionPrompt: string) => {
    if (!selectedTemplate || !generatedContractHtml) return;

    setIsInterviewerLoading(true);

    try {
      const response = await fetch('/api/agent-drafter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'revise',
          templateId: selectedTemplate.id,
          templateTitle: selectedTemplate.title,
          currentContractHtml: useContractStore.getState().generatedContractHtml,
          revisionPrompt
        })
      });

      const resData: DrafterApiResponse = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Revizyon uygulanamadı');
      }

      setGeneratedContractHtml(resData.contractHtml);
      addChatMessage({
        sender: 'interviewer',
        text: `✅ İstediğiniz revizyon uygulandı: "${revisionPrompt}". Güncel sözleşmeyi sağ panelde görüntüleyebilirsiniz.`
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Bilinmeyen hata';
      console.error('Revision Error:', err);
      addChatMessage({
        sender: 'interviewer',
        text: `Revizyon uygulanırken hata oluştu: ${errorMessage}`
      });
    } finally {
      setIsInterviewerLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100 dark:bg-slate-950">
      <HeaderBar
        onPrint={() => handlePrint()}
        onTriggerDraft={() => triggerDraftGeneration()}
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Sol Panel: Sohbet ve Veri Editörü (1. Ajan) */}
        <div className="no-print lg:col-span-5 h-full overflow-hidden flex flex-col">
          <ChatInterface
            onSendMessage={handleSendMessage}
            onTriggerDraft={() => triggerDraftGeneration()}
          />
        </div>

        {/* Sağ Panel: Canlı A4 Sözleşme & PDF Önizleme (2. Ajan) */}
        <div className="lg:col-span-7 h-full overflow-hidden">
          <ContractPreview ref={printRef} />
        </div>
      </div>
    </div>
  );
};
