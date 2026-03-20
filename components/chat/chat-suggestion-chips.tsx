"use client";

import { Button } from "@/components/ui/button";

type ChatSuggestionChipsProps = {
  suggestions: string[];
  onSelect: (value: string) => void;
  disabled?: boolean;
};

export function ChatSuggestionChips({
  suggestions,
  onSelect,
  disabled,
}: ChatSuggestionChipsProps) {
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 border-t border-border/30 px-3 pt-3">
      {suggestions.slice(0, 3).map((suggestion) => (
        <Button
          key={suggestion}
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className="rounded-full border-white/10 bg-white/5 hover:bg-white/10"
          onClick={() => onSelect(suggestion)}
        >
          {suggestion}
        </Button>
      ))}
    </div>
  );
}
