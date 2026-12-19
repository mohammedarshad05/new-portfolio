"use client";

import { useState } from "react";
import styles from "./Monitor.module.css";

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
    <input
      type="checkbox"
      checked={applied}
      disabled={busy}
      aria-label={`Mark ${title} as applied`}
      className={styles.appliedBox}
      onChange={handleChange}
    />
  );
}
