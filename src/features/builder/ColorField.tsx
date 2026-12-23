import React, { useState } from 'react';

/** Returns #rrggbb for #rgb or #rrggbb input (the leading # is optional), otherwise null. */
const toHex = (raw: string): string | null => {
  const m = raw.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  return `#${h.toLowerCase()}`;
};

/** Half-typed codes stay local, so the card never receives an invalid colour. */
export const ColorField: React.FC<{
  value: string;
  disabled?: boolean;
  onChange: (color: string) => void;
}> = ({ value, disabled = false, onChange }) => {
  const [draft, setDraft] = useState<string | null>(null);

  const type = (raw: string) => {
    setDraft(raw);
    // While typing accept only six digits: three may be the start of a longer code.
    if (/^#?[0-9a-f]{6}$/i.test(raw.trim())) onChange(toHex(raw)!);
  };
  const finish = () => {
    const color = draft === null ? null : toHex(draft);
    // A six-digit code was already applied while typing.
    if (color && color !== toHex(value)) onChange(color);
    setDraft(null);
  };

  return (
    <div dir="ltr" className="flex items-center gap-1.5">
      <input
        type="color"
        aria-label="انتخاب رنگ"
        disabled={disabled}
        value={toHex(value) ?? '#c5a059'}
        onChange={(e) => {
          setDraft(null);
          onChange(e.target.value);
        }}
        className="h-11 w-11 shrink-0 cursor-pointer rounded border border-white/20 bg-transparent"
      />
      <input
        type="text"
        aria-label="کد رنگ"
        spellCheck={false}
        maxLength={7}
        disabled={disabled}
        value={draft ?? value}
        onChange={(e) => type(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => e.key === 'Enter' && finish()}
        className="h-11 w-full min-w-0 rounded border border-white/15 bg-black/40 px-2 font-mono text-base text-white"
      />
    </div>
  );
};
