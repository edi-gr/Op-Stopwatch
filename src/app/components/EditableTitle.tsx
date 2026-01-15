'use client';

import { useState, useRef, useEffect } from 'react';
import { Theme } from '@/lib/themes';

interface EditableTitleProps {
  value: string;
  onChange: (value: string) => void;
  theme: Theme;
  placeholder?: string;
}

export default function EditableTitle({ 
  value, 
  onChange, 
  theme,
  placeholder = 'Untitled Timer' 
}: EditableTitleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditValue(value);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(value);
  };

  const handleBlur = () => {
    setIsEditing(false);
    const trimmedValue = editValue.trim();
    if (trimmedValue !== value) {
      onChange(trimmedValue || placeholder);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setEditValue(value);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="text-center text-2xl md:text-3xl font-semibold bg-transparent 
                   border-b-2 outline-none transition-all duration-300 w-full max-w-md"
        style={{
          color: theme.colors.text,
          borderColor: theme.colors.primary,
          caretColor: theme.colors.primary,
        }}
        placeholder={placeholder}
        maxLength={50}
      />
    );
  }

  return (
    <h1
      onDoubleClick={handleDoubleClick}
      className="text-center text-2xl md:text-3xl font-semibold cursor-pointer 
                 transition-all duration-300 hover:opacity-80 px-4 py-2 rounded-lg
                 select-none"
      style={{ color: theme.colors.text }}
      title="Double-click to edit"
    >
      {value || placeholder}
      <span 
        className="block text-xs mt-1 opacity-50"
        style={{ color: theme.colors.textMuted }}
      >
        double-click to edit
      </span>
    </h1>
  );
}
