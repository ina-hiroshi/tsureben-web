import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FIELD_CONTROL, FIELD_CONTROL_COMPACT } from './fieldStyles';

export default function SuggestInput({
  label,
  value,
  onChange,
  suggestions = [],
  placeholder,
  disabled = false,
  maxSuggestions = 8,
  labelClassName = '',
  compact = false,
}) {
  const listId = useId();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dropdownStyle, setDropdownStyle] = useState(null);

  const query = value.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!query) return suggestions.slice(0, maxSuggestions);
    return suggestions
      .filter((item) => String(item).toLowerCase().includes(query))
      .slice(0, maxSuggestions);
  }, [suggestions, query, maxSuggestions]);

  const updateDropdownPosition = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const rect = input.getBoundingClientRect();
    setDropdownStyle({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  useEffect(() => {
    if (!open || filtered.length === 0) {
      setDropdownStyle(null);
      return undefined;
    }
    updateDropdownPosition();
    window.addEventListener('scroll', updateDropdownPosition, true);
    window.addEventListener('resize', updateDropdownPosition);
    return () => {
      window.removeEventListener('scroll', updateDropdownPosition, true);
      window.removeEventListener('resize', updateDropdownPosition);
    };
  }, [open, filtered.length, updateDropdownPosition]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const inWrapper = wrapperRef.current?.contains(e.target);
      const inDropdown = dropdownRef.current?.contains(e.target);
      if (!inWrapper && !inDropdown) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pick = (item) => {
    onChange(item);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (!open || filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? filtered.length - 1 : i - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      pick(filtered[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const dropdown =
    open && filtered.length > 0 && dropdownStyle
      ? createPortal(
          <ul
            ref={dropdownRef}
            id={listId}
            role="listbox"
            style={{
              position: 'fixed',
              top: dropdownStyle.top,
              left: dropdownStyle.left,
              width: dropdownStyle.width,
              zIndex: 120,
            }}
            className="max-h-48 overflow-auto bg-white border border-tsure-border rounded-xl shadow-lg py-1"
          >
            {filtered.map((item, index) => (
              <li key={item} role="option" aria-selected={index === activeIndex}>
                <button
                  type="button"
                  className={`w-full text-left px-3 py-2 text-sm ${
                    index === activeIndex
                      ? 'bg-tsure-surface-hover text-tsure-primary'
                      : 'text-tsure-primary hover:bg-tsure-surface-hover'
                  }`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(item)}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>,
          document.body
        )
      : null;

  return (
    <div ref={wrapperRef} className={`min-w-0 ${compact ? 'space-y-0.5' : 'space-y-1'}`}>
      {label && (
        <label
          className={`block font-medium text-tsure-primary ${compact ? 'text-xs' : 'text-sm'} ${labelClassName}`}
        >
          {label}
        </label>
      )}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        role="combobox"
        aria-expanded={open && filtered.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        className={`${compact ? FIELD_CONTROL_COMPACT : FIELD_CONTROL} disabled:opacity-50`}
        autoComplete="off"
      />
      {dropdown}
    </div>
  );
}
