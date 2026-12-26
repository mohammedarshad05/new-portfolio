import { Heart } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-[1] flex shrink-0 justify-center px-[16px] py-[32px] min-[481px]:px-[24px]">
      <p className="inline-flex items-center gap-[6px] text-[0.8rem] font-bold text-[var(--text-muted)]">
        Arshad {year}
        <Heart className="text-[var(--card-orange)]" size={14} fill="currentColor" />
      </p>
    </footer>
  );
}
