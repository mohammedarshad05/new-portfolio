"use client";

import { useState } from "react";
import { Check } from "lucide-react";

type Props = {
  id: string;
  applied: boolean;
  title: string;
  onToggle: (id: string, applied: boolean) => Promise<void>;
};

export function AppliedToggle({ id, applied, title, onToggle }: Props) {
  const [busy, setBusy] = useState(false);

  const handleChange = async () => {
    setBusy(true);
    try {
      await onToggle(id, !applied);
    } finally {
      setBusy(false);
    }
  };

  return (
    <label
      className={`relative mx-auto inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors ${
        busy ? "cursor-not-allowed opacity-55" : "cursor-pointer"
      } ${
        applied
          ? "border-[#F29A4A] bg-[#F29A4A] text-white"
          : "border-zinc-300 bg-white text-transparent hover:border-[#F29A4A]"
      }`}
    >
      <input
        type="checkbox"
        checked={applied}
        disabled={busy}
        aria-label={`Mark ${title} as applied`}
        onChange={handleChange}
        className="sr-only"
      />
      <Check size={12} strokeWidth={3} aria-hidden="true" />
    </label>
  );
}
