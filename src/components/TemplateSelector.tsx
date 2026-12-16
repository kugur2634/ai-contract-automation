'use client';

import React from 'react';
import Image from 'next/image';
import { CONTRACT_TEMPLATES } from '@/data/contractTemplates';
import { useContractStore } from '@/store/useContractStore';
import { FileText, ShieldCheck, Briefcase, Code, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const TemplateSelector: React.FC = () => {
  const { selectTemplate } = useContractStore();

  const getIcon = (id: string) => {
    switch (id) {
      case 'nda':
        return <ShieldCheck className="w-7 h-7 text-deva-blue dark:text-blue-400" />;
      case 'b2b_service':
        return <Briefcase className="w-7 h-7 text-deva-blue dark:text-blue-400" />;
      case 'software_saas':
        return <Code className="w-7 h-7 text-deva-blue dark:text-blue-400" />;
      default:
        return <FileText className="w-7 h-7 text-deva-blue dark:text-blue-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-deva-bg dark:bg-[#0b1120]">
      {/* Sağ Üst Tema Butonu ve Üst Çubuk */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 flex justify-end">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8d8d8d] dark:text-slate-400 font-medium">Tema:</span>
          <ThemeToggle />
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6">
        {/* Deva Yazılım Kurumsal Başlık */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-transparent dark:border-slate-700">
              <Image
                src="/deva-logo.svg"
                alt="Deva Yazılım"
                width={200}
                height={50}
                priority
                className="h-10 w-auto"
              />
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold text-deva-navy dark:text-slate-100 tracking-tight">
            Sözleşme Otomasyon Sistemi
          </h1>
          <p className="mt-3 text-base text-deva-muted dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Kurumsal sözleşme süreçlerinizi otomatize edin. Şablonunuzu seçin, yapay zeka asistanı ile bilgileri tamamlayın ve resmi hukuki belgenizi saniyeler içinde oluşturun.
          </p>
        </div>

        {/* Şablon Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CONTRACT_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              role="button"
              tabIndex={0}
              onClick={() => selectTemplate(tmpl)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectTemplate(tmpl);
                }
              }}
              className="group relative bg-white dark:bg-slate-900 rounded-xl border border-deva-border dark:border-slate-800 p-7 shadow-sm hover:shadow-lg hover:border-deva-blue dark:hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-deva-blue transition-all duration-200 cursor-pointer flex flex-col justify-between text-left"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="p-3 bg-deva-light dark:bg-slate-800 rounded-lg group-hover:bg-deva-ice dark:group-hover:bg-slate-700/60 transition-colors">
                    {getIcon(tmpl.id)}
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-deva-light dark:bg-slate-800 text-deva-navy dark:text-blue-300 rounded-md group-hover:bg-deva-blue group-hover:text-white transition-colors">
                    {tmpl.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-deva-navy dark:text-slate-100 group-hover:text-deva-blue dark:group-hover:text-blue-400 transition-colors">
                  {tmpl.title}
                </h3>
                <p className="mt-2.5 text-sm text-deva-muted dark:text-slate-400 leading-relaxed">
                  {tmpl.description}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-[#f0f0f0] dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-[#8d8d8d] dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-deva-blue dark:text-blue-400" />
                  <span>{tmpl.required_fields.length} Zorunlu Alan</span>
                </div>
                <span className="inline-flex items-center text-xs font-bold text-deva-blue dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                  Başlat <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
