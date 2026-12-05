import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function SelectDropdown({
  label,
  value,
  options,
  onChange,
  disabled = false,
  Icon = null,
  compact = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef(null);
  const labelId = useId();
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value) || options[0] || { value: '', label: '' };

  useEffect(() => {
    const idx = options.findIndex((opt) => opt.value === selectedOption.value);
    if (idx >= 0) setHighlightedIdx(idx);
  }, [selectedOption.value, options]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [isOpen]);

  const openMenu = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 230 && rect.top > 230);
    }
    setIsOpen(true);
  };

  const toggleOpen = () => {
    if (isOpen) setIsOpen(false);
    else openMenu();
  };

  const handleKeyDown = (e) => {
    if (disabled || options.length === 0) return;
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) openMenu();
      else setHighlightedIdx((prev) => (prev + 1) % options.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) openMenu();
      else setHighlightedIdx((prev) => (prev - 1 + options.length) % options.length);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        const chosen = options[highlightedIdx];
        if (chosen) onChange(chosen.value);
        setIsOpen(false);
      }
    }
  };

  return (
    <div className={compact ? 'ns-ctrl-group' : 'ns-language-group'}>
      {label && (
        <span id={labelId} className={compact ? 'ns-ctrl-label' : 'ns-control-label'}>
          {label}
        </span>
      )}

      <div className={`ns-dropdown ${compact ? 'is-compact' : ''}`} ref={containerRef}>
        <button
          type="button"
          className={`ns-dropdown-trigger ${compact ? 'is-compact' : ''}`}
          aria-labelledby={label ? labelId : undefined}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          disabled={disabled}
          onClick={toggleOpen}
          onKeyDown={handleKeyDown}
        >
          <span className="ns-dropdown-trigger-left">
            {Icon && (
              <Icon
                size={compact ? 16 : 18}
                strokeWidth={1.9}
                className="ns-dropdown-globe"
                aria-hidden="true"
              />
            )}
            <span className="ns-dropdown-value">{selectedOption.label}</span>
          </span>
          <ChevronDown
            size={compact ? 16 : 18}
            strokeWidth={1.9}
            className={`ns-dropdown-chevron ${isOpen ? 'is-open' : ''}`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <ul
            id={listboxId}
            role="listbox"
            aria-labelledby={label ? labelId : undefined}
            className={`ns-dropdown-menu ${openUpward ? 'is-up' : ''}`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === selectedOption.value;
              const isHighlighted = idx === highlightedIdx;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    className={`ns-dropdown-option ${isSelected ? 'is-selected' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check size={16} strokeWidth={2.2} aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
