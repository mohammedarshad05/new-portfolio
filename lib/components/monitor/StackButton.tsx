"use client";

import btn from "@/lib/components/Contact/ContactForm.module.css";
import styles from "./Monitor.module.css";

type Props = {
  label: string;
  pendingLabel?: string;
  pending?: boolean;
  light?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
};

export function StackButton({
  label,
  pendingLabel = "Working...",
  pending = false,
  light = false,
  type = "button",
  onClick,
}: Props) {
  const stack = pending
    ? `${btn.submitBtnStack} ${btn.disabled} ${styles.stackBusy}`
    : btn.submitBtnStack;

  return (
    <span className={stack}>
      <span className={btn.submitBtnBacking} />
      <button
        type={type}
        disabled={pending}
        aria-busy={pending}
        onClick={onClick}
        className={light ? `${btn.submitBtn} ${styles.btnLight}` : btn.submitBtn}
      >
        {pending ? pendingLabel : label}
      </button>
    </span>
  );
}
