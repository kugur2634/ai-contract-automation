'use client';

import React from 'react';
import { useContractStore } from '@/store/useContractStore';
import { TemplateSelector } from '@/components/TemplateSelector';
import { Workspace } from '@/components/Workspace';

export default function Home() {
  const { selectedTemplate } = useContractStore();

  return (
    <main className="min-h-screen">
      {!selectedTemplate ? (
        <TemplateSelector />
      ) : (
        <Workspace />
      )}
    </main>
  );
}
