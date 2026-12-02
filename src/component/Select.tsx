import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  icon?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  fullWidth?: boolean;
}

export default function Select({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  icon,
  ariaLabel,
  className = '',
  fullWidth = false,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className={`
          h-10 px-3.5 rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-border)]
          text-[13px] font-medium text-[var(--color-text-primary)]
          flex items-center justify-between gap-2
          hover:bg-[var(--color-surface-hover)] focus:outline-none focus:border-[var(--color-accent)]
          transition-colors duration-200 cursor-pointer
          ${fullWidth ? 'w-full' : 'min-w-[130px]'}
        `}
      >
        <span className="flex items-center gap-2 truncate">
          {icon && (
            <span className="text-[var(--color-text-tertiary)] flex-shrink-0">
              {icon}
            </span>
          )}
          <span className={`truncate ${!selectedOption ? 'text-[var(--color-text-tertiary)]' : ''}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--color-text-tertiary)] flex-shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`
            absolute left-0 mt-1.5 z-50 min-w-full w-max max-w-[280px] max-h-60 overflow-y-auto
            bg-[var(--color-input-bg)] border border-[var(--color-border)]
            rounded-xl shadow-lg p-2 space-y-0.5 animate-scale-in
          `}
        >
          {options.length === 0 ? (
            <div className="px-3 py-2 text-[12.5px] text-[var(--color-text-tertiary)]">
              No options available
            </div>
          ) : (
            options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium
                    flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer
                    ${
                      isSelected
                        ? 'bg-[var(--color-accent)] text-[var(--color-text-inverse)]'
                        : 'text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
                    }
                  `}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
