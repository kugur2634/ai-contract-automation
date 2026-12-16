'use client';

import React, { useState } from 'react';
import { useContractStore } from '@/store/useContractStore';
import { ChevronDown, ChevronUp, Check, AlertCircle, Edit2, Save, X, RefreshCw } from 'lucide-react';

interface CollectedDataEditorProps {
  onTriggerDraft?: () => void;
}

export const CollectedDataEditor: React.FC<CollectedDataEditorProps> = ({ onTriggerDraft }) => {
  const {
    selectedTemplate,
    collectedData,
    setCollectedField,
    isContractOutdated,
    isDrafting,
  } = useContractStore();

  const [isOpen, setIsOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');

  if (!selectedTemplate) return null;

  const fields = selectedTemplate.required_fields;
  const filledCount = fields.filter((f) => collectedData[f.key]?.trim()).length;

  const startEdit = (key: string, currentVal: string = '') => {
    setEditingKey(key);
    setTempValue(currentVal);
  };

  const saveEdit = (key: string) => {
    setCollectedField(key, tempValue.trim());
    setEditingKey(null);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setTempValue('');
  };

  return (
    <div className="border-t border-deva-border dark:border-slate-800 bg-white dark:bg-slate-900">
      {/* Sözleşme üretildikten sonra parametre değiştiyse uyarı bandı (BUG-02) */}
      {isContractOutdated && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
            ⚠️ Parametrelerde değişiklik yaptınız. Sözleşme metnini güncellemek ister misiniz?
          </span>
          {onTriggerDraft && (
            <button
              type="button"
              onClick={onTriggerDraft}
              disabled={isDrafting}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded transition-colors shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Metni Güncelle</span>
            </button>
          )}
        </div>
      )}

      {/* Başlık / Toggle Çubuğu */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-deva-bg dark:bg-slate-900/90 hover:bg-deva-light dark:hover:bg-slate-800 flex items-center justify-between transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-deva-navy dark:text-blue-300 uppercase tracking-wider">
            Toplanan Parametreler ({filledCount}/{fields.length})
          </span>
          <span className="text-[11px] text-[#8d8d8d] dark:text-slate-400 hidden sm:inline">
            (Tıklayarak doğrudan düzenleyebilirsiniz)
          </span>
        </div>
        <div className="flex items-center gap-1 text-deva-muted dark:text-slate-400 text-xs">
          <span>{isOpen ? 'Daralt' : 'Genişlet & Düzenle'}</span>
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </div>
      </button>

      {/* Alan Listesi */}
      {isOpen && (
        <div className="p-4 max-h-72 overflow-y-auto divide-y divide-[#f0f0f0] dark:divide-slate-800 space-y-2 bg-deva-bg/70 dark:bg-slate-900/60">
          {fields.map((field) => {
            const val = collectedData[field.key] || '';
            const isFilled = Boolean(val.trim());
            const isEditing = editingKey === field.key;

            return (
              <div key={field.key} className="pt-2 first:pt-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <label className="text-xs font-semibold text-deva-dark dark:text-slate-200 flex items-center gap-1.5">
                    {isFilled ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                    <span>{field.label}</span>
                  </label>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEdit(field.key, val)}
                      className="text-[11px] text-deva-blue dark:text-blue-400 hover:text-deva-navy dark:hover:text-blue-300 inline-flex items-center gap-1 p-1 rounded hover:bg-deva-ice dark:hover:bg-slate-800"
                      title="Değeri Manuel Düzenle"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>{isFilled ? 'Düzenle' : 'Manuel Ekle'}</span>
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      maxLength={2000}
                      placeholder={field.placeholder || 'Değer girin...'}
                      className="flex-1 text-xs px-2.5 py-1.5 rounded border border-deva-blue dark:border-blue-500 bg-white dark:bg-slate-800 text-deva-dark dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-deva-blue"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(field.key);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(field.key)}
                      className="p-1.5 bg-deva-blue text-white rounded hover:bg-deva-navy"
                      title="Kaydet"
                      aria-label="Kaydet"
                    >
                      <Save className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="p-1.5 bg-deva-border dark:bg-slate-700 text-deva-dark dark:text-slate-200 rounded hover:bg-[#d0d0d0] dark:hover:bg-slate-600"
                      title="İptal"
                      aria-label="İptal"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-deva-muted dark:text-slate-400 pl-5">
                    {isFilled ? (
                      <span className="font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-deva-border dark:border-slate-700 inline-block text-deva-dark dark:text-slate-200 break-all">
                        {val}
                      </span>
                    ) : (
                      <span className="text-[#8d8d8d] dark:text-slate-400 italic">Henüz girilmedi</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
