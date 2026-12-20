import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monitor",
  robots: { index: false, follow: false, nocache: true },
};

export default function MonitorLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-[100svh] w-full items-start justify-center bg-[#f8f9fb] px-4 pt-9 pb-20 font-[var(--font-display)] sm:px-7 sm:pt-11 sm:pb-24">
      {children}
    </main>
  );
}
