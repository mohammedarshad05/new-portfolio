"use client";

import { useInViewFade } from "@/lib/hooks/useInViewFade";
import { ContactIntro } from "./ContactIntro";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const { ref, visible } = useInViewFade<HTMLElement>();

  return (
    <section
      id="contact"
      ref={ref}
      className={`px-[16px] py-[140px] transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] min-[481px]:px-[24px] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-[40px] opacity-0"
      }`}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-[48px] min-[769px]:grid-cols-2 min-[769px]:gap-[80px]">
        <ContactIntro />
        <ContactForm />
      </div>
    </section>
  );
}
