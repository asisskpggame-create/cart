import React, { useState } from 'react';

const MIN = 10;
const MAX = 96;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, Math.round(n)));

/** Keeps half-typed text local so the card only receives sizes inside the allowed range. */
export const FontSizeField: React.FC<{
  value: number;
  disabled?: boolean;
  onChange: (size: number) => void;
}> = ({ value, disabled = false, onChange }) => {
  const [draft, setDraft] = useState<string | null>(null);

  const type = (raw: string) => {
    setDraft(raw);
    const n = Number(raw);
    if (Number.isInteger(n) && n >= MIN && n <= MAX) onChange(n);
  };
  const finish = () => {
    if (draft !== null && draft.trim() !== '' && Number.isFinite(Number(draft))) {
      const n = clamp(Number(draft));
      if (n !== value) onChange(n);
    }
    setDraft(null);
  };
  const step = (delta: number) => {
    setDraft(null);
    onChange(clamp(value + delta));
  };

  const button =
    'h-11 w-11 shrink-0 rounded border border-white/15 bg-black/40 text-base text-white disabled:opacity-40';

  return (
    <div dir="ltr" className="flex items-center gap-1">
      <button
        type="button"
        aria-label="کوچک‌تر کردن قلم"
        disabled={disabled || value <= MIN}
        onClick={() => step(-1)}
        className={button}
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label="اندازه قلم"
        min={MIN}
        max={MAX}
        disabled={disabled}
        value={draft ?? String(value)}
        onChange={(e) => type(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => e.key === 'Enter' && finish()}
        className="h-11 w-full min-w-0 rounded border border-white/15 bg-black/40 px-1 text-center font-mono text-base text-white"
      />
      <button
        type="button"
        aria-label="بزرگ‌تر کردن قلم"
        disabled={disabled || value >= MAX}
        onClick={() => step(1)}
        className={button}
      >
        +
      </button>
    </div>
  );
};
