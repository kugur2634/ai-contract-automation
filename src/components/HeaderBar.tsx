'use client';

import React from 'react';
import Image from 'next/image';
import { useContractStore } from '@/store/useContractStore';
import { cn } from '@/lib/utils';
import { FileDown, Sparkles, ArrowLeft, Loader2, Edit3, Eye } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface HeaderBarProps {
  onPrint: () => void;
  onTriggerDraft: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ onPrint, onTriggerDraft }) => {
  const {
    selectedTemplate,
    resetSession,
    isComplete,
    isDrafting,
    generatedContractHtml,
    isEditingContract,
    setIsEditingContract,
    isContractOutdated,
    getProgress
  } = useContractStore();

  const { filledCount, totalCount, percentage } = getProgress();

  if (!selectedTemplate) return null;

  const hasGeneratedContract = Boolean(generatedContractHtml && generatedContractHtml.trim() !== '');

  return (
    <header className="no-print sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-deva-border dark:border-slate-800 shadow-sm px-4 lg:px-8 py-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Sol: Deva Yazılım Logo & Şablon Başlığı */}
        <div className="flex items-center gap-3">
          <button
            onClick={resetSession}
            type="button"
            className="p-2 text-deva-muted dark:text-slate-400 hover:text-deva-navy dark:hover:text-blue-400 hover:bg-deva-light dark:hover:bg-slate-800 rounded-lg transition-colors"
            title="Şablon Değiştir"
            aria-label="Şablon Değiştir"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-1 bg-white dark:bg-slate-800 rounded border border-transparent dark:border-slate-700 hidden sm:block border-r dark:border-r-slate-700 pr-3">
              <Image
                src="/deva-logo.svg"
                alt="Deva Yazılım"
                width={120}
                height={30}
                className="h-6 w-auto"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-deva-navy dark:text-slate-100 tracking-tight">
                  {selectedTemplate.shortTitle}
                </h2>
                <span
                  className={cn(
                    'text-[11px] px-2 py-0.5 rounded font-semibold border',
                    hasGeneratedContract && !isContractOutdated
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : isContractOutdated
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : isComplete
                      ? 'bg-deva-ice dark:bg-blue-950/60 text-deva-blue dark:text-blue-300 border-deva-blue/30 dark:border-blue-800'
                      : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                  )}
                >
                  {hasGeneratedContract && !isContractOutdated
                    ? 'Sözleşme Hazır'
                    : isContractOutdated
                    ? 'Güncelleme Bekliyor'
                    : isComplete
                    ? 'Veriler Tamamlandı'
                    : 'Bilgi Toplanıyor'}
                </span>
              </div>
              <p className="text-[11px] text-[#8d8d8d] dark:text-slate-400 hidden md:block">
                {selectedTemplate.title}
              </p>
            </div>
          </div>
        </div>

        {/* Orta: İlerleme Çubuğu */}
        <div className="flex-1 max-w-xs md:max-w-sm px-2">
          <div className="flex justify-between items-center text-xs font-semibold text-deva-muted dark:text-slate-300 mb-1">
            <span>Doldurulan Alanlar: {filledCount} / {totalCount}</span>
            <span className="text-deva-blue dark:text-blue-400">%{percentage}</span>
          </div>
          <div className="w-full h-2 bg-deva-light dark:bg-slate-800 rounded-full overflow-hidden border border-deva-border dark:border-slate-700">
            <div
              className={cn(
                'h-full transition-all duration-300 rounded-full',
                percentage === 100 ? 'bg-emerald-600' : 'bg-deva-blue'
              )}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Sağ: Aksiyon Butonları + Açık/Koyu Tema Butonu */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            type="button"
            onClick={() => setIsEditingContract(!isEditingContract)}
            disabled={!hasGeneratedContract || isDrafting}
            title={
              !hasGeneratedContract
                ? 'Metni doğrudan düzenlemek için önce sözleşmeyi oluşturmalısınız'
                : 'Sözleşme metnini doğrudan belge üzerinde düzenle'
            }
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-all',
              !hasGeneratedContract || isDrafting
                ? 'bg-slate-100 dark:bg-slate-800/60 border-deva-border dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : isEditingContract
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-100 ring-2 ring-amber-400/30'
                : 'bg-white dark:bg-slate-800 border-deva-border dark:border-slate-700 text-deva-muted dark:text-slate-300 hover:bg-deva-light dark:hover:bg-slate-700 hover:text-deva-navy dark:hover:text-blue-400'
            )}
          >
            {isEditingContract ? (
              <>
                <Eye className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Önizleme Modu</span>
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4" />
                <span>Metni Düzenle</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onTriggerDraft}
            disabled={isDrafting || filledCount === 0}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg shadow-sm transition-all',
              isDrafting
                ? 'bg-deva-ice dark:bg-blue-950 text-deva-blue cursor-not-allowed'
                : filledCount === 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : isContractOutdated
                ? 'bg-amber-500 text-white hover:bg-amber-600 ring-2 ring-amber-400/40 active:scale-95'
                : hasGeneratedContract
                ? 'bg-deva-light dark:bg-slate-800 border border-deva-blue/30 dark:border-blue-700 text-deva-blue dark:text-blue-300 hover:bg-deva-ice'
                : 'bg-deva-blue text-white hover:bg-deva-navy active:scale-95'
            )}
          >
            {isDrafting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-deva-blue" />
                <span>Hazırlanıyor...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  {isContractOutdated
                    ? 'Sözleşmeyi Güncelle'
                    : hasGeneratedContract
                    ? 'Yeniden Üret'
                    : 'Sözleşmeyi Oluştur'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-deva-navy hover:bg-[#0f2847] dark:bg-blue-700 dark:hover:bg-blue-600 text-white shadow-sm transition-all active:scale-95"
            title="A4 standartlarında PDF olarak yazdır veya indir"
          >
            <FileDown className="w-4 h-4" />
            <span>PDF İndir</span>
          </button>

          {/* Açık / Koyu Tema Butonu */}
          <div className="border-l border-deva-border dark:border-slate-700 pl-2 ml-1">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
};
