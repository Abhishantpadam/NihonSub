import React from 'react';
import { Globe2 } from 'lucide-react';
import SelectDropdown from './SelectDropdown.jsx';

export const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English', targetLang: 'en', hindiScript: 'devanagari' },
  { value: 'hi_devanagari', label: 'Hindi (हिन्दी)', targetLang: 'hi', hindiScript: 'devanagari' },
  { value: 'hi_hinglish', label: 'Hindi — Hinglish (Roman)', targetLang: 'hi', hindiScript: 'hinglish' },
  { value: 'both_devanagari', label: 'Both (English + Hindi)', targetLang: 'both', hindiScript: 'devanagari' },
  { value: 'both_hinglish', label: 'Both (English + Hinglish)', targetLang: 'both', hindiScript: 'hinglish' }
];

export default function LanguageDropdown({ value, onChange, disabled }) {
  return (
    <SelectDropdown
      label="Subtitle Language"
      value={value}
      options={LANGUAGE_OPTIONS}
      onChange={onChange}
      disabled={disabled}
      Icon={Globe2}
    />
  );
}
