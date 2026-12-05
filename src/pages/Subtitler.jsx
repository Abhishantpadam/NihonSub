import React from 'react';
import Hero from '../components/Hero.jsx';
import UploadCard from '../components/UploadCard.jsx';

export default function Subtitler({
  selectedFile,
  onSelectFile,
  onClearFile,
  languageKey,
  onLanguageChange,
  onGenerate,
  pipelineState,
  onOpenSettings
}) {
  return (
    <div className="ns-subtitler-stage">
      <div className="ns-stage-inner">
        <Hero />
        <UploadCard
          selectedFile={selectedFile}
          onSelectFile={onSelectFile}
          onClearFile={onClearFile}
          languageKey={languageKey}
          onLanguageChange={onLanguageChange}
          onGenerate={onGenerate}
          pipelineState={pipelineState}
          onOpenSettings={onOpenSettings}
        />
      </div>
    </div>
  );
}
