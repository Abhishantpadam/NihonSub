import React from 'react';
import { Play, LoaderCircle } from 'lucide-react';

export default function GenerateButton({ disabled, isProcessing, onClick }) {
  return (
    <button
      type="button"
      className="ns-generate-btn"
      disabled={disabled || isProcessing}
      onClick={onClick}
    >
      {isProcessing ? (
        <LoaderCircle size={18} strokeWidth={2} className="ns-spin" aria-hidden="true" />
      ) : (
        <Play size={18} strokeWidth={2} aria-hidden="true" />
      )}
      <span>{isProcessing ? 'Generating Subtitles...' : 'Generate Subtitles & Play'}</span>
    </button>
  );
}
