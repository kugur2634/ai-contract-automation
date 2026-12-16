'use client';

import React, { forwardRef, useRef, useEffect, useCallback, useState } from 'react';
import { useContractStore } from '@/store/useContractStore';
import { sanitizeContractHtml } from '@/lib/sanitize';
import { cn } from '@/lib/utils';
import { Loader2, Sparkles, FileCheck, Info, ArrowUp } from 'lucide-react';

interface EditableDocumentProps {
  html: string;
  isEditable: boolean;
  onChange: (newHtml: string) => void;
}

const EditableContent: React.FC<EditableDocumentProps> = ({ html, isEditable, onChange }) => {
  const contentDivRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string>('');

  useEffect(() => {
    const cleanHtml = sanitizeContractHtml(html);
    if (contentDivRef.current && cleanHtml !== lastHtmlRef.current) {
      contentDivRef.current.innerHTML = cleanHtml;
      lastHtmlRef.current = cleanHtml;
    }
  }, [html]);

  const handleInput = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const currentHtml = e.currentTarget.innerHTML;
    lastHtmlRef.current = currentHtml;
    onChange(currentHtml);
  }, [onChange]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    const currentHtml = sanitizeContractHtml(e.currentTarget.innerHTML);
    lastHtmlRef.current = currentHtml;
    onChange(currentHtml);
  }, [onChange]);

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLDivElement>) => {
    if (!isEditable) return;
    e.preventDefault();
    const plainText = e.clipboardData.getData('text/plain');
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();
    const textNode = document.createTextNode(plainText);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);

    if (contentDivRef.current) {
      const sanitized = sanitizeContractHtml(contentDivRef.current.innerHTML);
      lastHtmlRef.current = sanitized;
      onChange(sanitized);
    }
  }, [isEditable, onChange]);

  return (
    <div
      ref={contentDivRef}
      contentEditable={isEditable}
      suppressContentEditableWarning={true}
      onInput={handleInput}
      onBlur={handleBlur}
      onPaste={handlePaste}
      className={cn(
        'min-h-[500px]',
        isEditable ? 'outline-none cursor-text select-text focus:ring-0' : 'cursor-default'
      )}
    />
  );
};

export const ContractPreview = forwardRef<HTMLDivElement>((props, ref) => {
  const {
    selectedTemplate,
    collectedData,
    generatedContractHtml,
    setGeneratedContractHtml,
    isDrafting,
    isEditingContract,
    getProgress
  } = useContractStore();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollTopBtn, setShowScrollTopBtn] = useState(false);

  const hasGeneratedContract = Boolean(generatedContractHtml && generatedContractHtml.trim() !== '');
  const { filledCount, totalCount } = getProgress();

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [generatedContractHtml, isDrafting]);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      setShowScrollTopBtn(scrollContainerRef.current.scrollTop > 300);
    }
  };

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!selectedTemplate) return null;

  const displayHtml = hasGeneratedContract
    ? generatedContractHtml
    : selectedTemplate.generateDraftText(collectedData);

  const handleHtmlChange = (newHtml: string) => {
    setGeneratedContractHtml(newHtml);
  };

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="h-full overflow-y-auto bg-deva-light dark:bg-slate-950 p-4 sm:p-8 scroll-smooth relative"
    >
      <div className="max-w-[210mm] mx-auto pb-16">
        {/* Üst Bilgi Rozeti */}
        <div className="no-print w-full mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            {hasGeneratedContract ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800 shadow-sm">
                <FileCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Resmi Hukuki Sözleşme Metni (Baskıya Hazır)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white dark:bg-slate-900 text-deva-navy dark:text-blue-300 font-semibold border border-deva-border dark:border-slate-800 shadow-sm">
                <Info className="w-3.5 h-3.5 text-deva-blue dark:text-blue-400" />
                Canlı Taslak Önizleme ({filledCount}/{totalCount} Parametre)
              </span>
            )}

            {isEditingContract && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-medium border border-amber-300 dark:border-amber-700 animate-pulse">
                ✏️ Doğrudan Düzenleme Modu Aktif
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#8d8d8d] dark:text-slate-400 hidden sm:inline">
            A4 Standart Format (210mm x 297mm)
          </span>
        </div>

        {/* Yükleme Ekranı (2. Ajan Sözleşmeyi Üretirken) */}
        {isDrafting ? (
          <div className="a4-document-preview flex flex-col items-center justify-center min-h-[500px] text-center p-12">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-full bg-deva-light border-2 border-deva-blue/20 flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-deva-blue" />
              </div>
              <Loader2 className="w-6 h-6 animate-spin text-deva-blue absolute -bottom-1 -right-1" />
            </div>
            <h3 className="text-xl font-bold text-deva-navy dark:text-slate-100 mb-2">
              Hukuk Asistanı Sözleşmeyi Hazırlıyor
            </h3>
            <p className="text-sm text-deva-muted dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Toplanan yasal parametreler Türk Borçlar Kanunu ve Türk Ticaret Kanunu terminolojisine uygun resmi maddelere dönüştürülüyor...
            </p>
          </div>
        ) : (
          /* A4 Belge Alanı */
          <div
            ref={ref}
            className={cn(
              'a4-document-preview relative',
              isEditingContract && 'ring-4 ring-amber-400/50 outline-none'
            )}
          >
            {isEditingContract && (
              <div className="no-print absolute top-2 right-2 px-2.5 py-1 bg-amber-500 text-white text-[10px] rounded font-sans font-bold uppercase tracking-wider shadow-sm z-10">
                Düzenleme Modu
              </div>
            )}

            <EditableContent
              html={displayHtml}
              isEditable={isEditingContract}
              onChange={handleHtmlChange}
            />
          </div>
        )}
      </div>

      {/* Sayfa Başına Dön Butonu */}
      {showScrollTopBtn && (
        <button
          type="button"
          onClick={scrollToTop}
          className="no-print fixed bottom-6 right-8 p-3 bg-deva-navy dark:bg-blue-600 text-white hover:bg-deva-blue dark:hover:bg-blue-500 rounded-full shadow-lg transition-all active:scale-95 z-20"
          title="Sözleşmenin En Başına Git"
          aria-label="Sözleşmenin En Başına Git"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
});

ContractPreview.displayName = 'ContractPreview';
