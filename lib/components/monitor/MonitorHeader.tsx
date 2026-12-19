"use client";

import { StackButton } from "./StackButton";
import styles from "./Monitor.module.css";

type Props = {
  onRun: () => void;
  onLogout: () => void;
  running: boolean;
  loggingOut: boolean;
};

export function MonitorHeader({ onRun, onLogout, running, loggingOut }: Props) {
  return (
    <header className={styles.header}>
      <div>
        <p className="section-label">Private</p>
        <h1 className={styles.title}>
          Monitor<span className="accent-dot">.</span>
        </h1>
      </div>
      <div className={styles.headerActions}>
        <StackButton
          label="Run"
          pendingLabel="Running…"
          pending={running}
          onClick={onRun}
        />
        <StackButton
          label="Log out"
          pendingLabel="Logging out…"
          pending={loggingOut}
          light
          onClick={onLogout}
        />
      </div>
    </header>
  );
}
