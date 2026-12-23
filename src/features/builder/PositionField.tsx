import React, { useState } from 'react';

/** A half-typed coordinate ("" or "-") stays local, so the layer does not jump to 0. */
export const PositionField: React.FC<{
  label: string;
  value: number;
  disabled?: boolean;
  onChange: (position: number) => void;
}> = ({ label, value, disabled = false, onChange }) => {
  const [draft, setDraft] = useState<string | null>(null);

  const type = (raw: string) => {
    setDraft(raw);
    if (/^-?\d+$/.test(raw)) onChange(Number(raw));
  };
  const step = (delta: number) => {
    setDraft(null);
    onChange(Math.round(value) + delta);
  };

  const button =
    'h-11 w-11 shrink-0 rounded border border-white/15 bg-black/40 text-base text-white disabled:opacity-40';

  return (
    <div dir="ltr" className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`${label}: یک پیکسل کمتر`}
        disabled={disabled}
        onClick={() => step(-1)}
        className={button}
      >
        −
      </button>
      <input
        type="number"
        aria-label={label}
        disabled={disabled}
        value={draft ?? String(value)}
        onChange={(e) => type(e.target.value)}
        onBlur={() => setDraft(null)}
        className="h-11 w-full min-w-0 rounded border border-white/15 bg-black/40 px-1 text-center font-mono text-base text-white"
      />
      <button
        type="button"
        aria-label={`${label}: یک پیکسل بیشتر`}
        disabled={disabled}
        onClick={() => step(1)}
        className={button}
      >
        +
      </button>
    </div>
  );
};
