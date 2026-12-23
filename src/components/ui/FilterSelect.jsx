import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { ChevronDown, Check } from 'lucide-react';
import AppIcon from './AppIcon';
import { FIELD_CHROME, FIELD_CONTROL_COMPACT } from './fieldStyles';

/**
 * ネイティブ select の代わり（モバイルで位置ずれしにくい Headless UI Listbox）
 * @param {{ value: string, label: string }[]} options
 */
export default function FilterSelect({
  label,
  value,
  onChange,
  options,
  placeholder = 'すべて',
  className = '',
  disabled = false,
  optionsClassName = '',
  optionsModal = true,
  labelClassName = '',
  compact = false,
}) {
  const selected =
    value === ''
      ? { value: '', label: placeholder }
      : options.find((opt) => opt.value === value) || { value: '', label: placeholder };

  const buttonClass = compact
    ? `${FIELD_CONTROL_COMPACT} flex items-center justify-between gap-2 text-left disabled:opacity-50 disabled:cursor-not-allowed`
    : `${FIELD_CHROME} flex items-center justify-between gap-2 text-left focus:outline-none focus:ring-2 focus:ring-tsure-accent/50 disabled:opacity-50 disabled:cursor-not-allowed`;

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      <div className={`block ${compact ? 'space-y-0.5' : 'space-y-1'} ${className}`}>
        {label && (
          <Listbox.Label
            className={`font-medium text-tsure-primary ${compact ? 'text-xs' : 'text-sm'} ${labelClassName}`}
          >
            {label}
          </Listbox.Label>
        )}
        <div className="relative">
          <ListboxButton disabled={disabled} className={`group relative w-full ${buttonClass}`}>
            <span className={`truncate ${compact ? 'text-xs' : 'text-base sm:text-sm'}`}>
              {selected.label}
            </span>
            <AppIcon
              icon={ChevronDown}
              size="sm"
              className="text-tsure-muted shrink-0 transition-transform group-data-[open]:rotate-180"
            />
          </ListboxButton>
          <ListboxOptions
            anchor="bottom start"
            modal={optionsModal}
            transition
            className={`z-[120] mt-1 max-h-60 w-[var(--button-width)] overflow-auto rounded-xl border border-tsure-border bg-white py-1 shadow-tsure-raised transition duration-100 ease-out data-[closed]:scale-95 data-[closed]:opacity-0 origin-top ${optionsClassName}`}
          >
            {options.map((opt) => (
              <ListboxOption
                key={opt.value === '' ? '__all__' : opt.value}
                value={opt.value}
                className="group flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-sm text-tsure-primary data-[focus]:bg-tsure-surface-hover data-[selected]:font-semibold"
              >
                <span className="truncate">{opt.label}</span>
                <AppIcon
                  icon={Check}
                  size="sm"
                  className="text-tsure-accent shrink-0 opacity-0 group-data-[selected]:opacity-100"
                />
              </ListboxOption>
            ))}
          </ListboxOptions>
        </div>
      </div>
    </Listbox>
  );
}
