"use client";

import { motion } from "framer-motion";
import { useInViewFade } from "@/lib/hooks/useInViewFade";

const ITEM_STAGGER = 0.06;

const SERVICES = [
  "Frontend Engineering",
  "Full Stack Web Applications",
  "REST API Integration",
  "Performance Optimization",
  "UI Animations & Responsive Design",
];

export function ServicesCard() {
  const { ref, visible } = useInViewFade<HTMLDivElement>();

  return (
    <div ref={ref} className="max-w-[420px]">
      <motion.div
        className="relative mr-[14px] mb-[14px] w-[calc(100%-14px)]"
        initial={{ rotate: 0 }}
        animate={{ rotate: visible ? -2 : 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          className="absolute inset-0 -z-[1] translate-x-[14px] translate-y-[14px] rounded-[20px] border border-[rgba(7,8,15,0.1)] bg-[var(--card-orange)]"
          initial={{ x: 0, y: 0, rotate: 0 }}
          animate={visible ? { x: 14, y: 14, rotate: 3 } : { x: 0, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
        <div className="relative rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white px-[14px] pt-[32px] pb-[24px]">
          <span className="absolute -top-[14px] left-[18px] -rotate-6 rounded-[8px] border-2 border-dashed border-[var(--card-orange)] bg-[#07080f] px-[14px] py-[6px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] whitespace-nowrap text-white">
            Services
          </span>
          <div className="flex flex-col items-start gap-[10px]">
            {SERVICES.map((service, i) => (
              <span key={service} className="block w-fit max-w-full overflow-hidden">
                <motion.div
                  className="w-fit max-w-full rounded-[10px] border-b-2 border-[var(--card-orange)] px-[14px] py-[10px] text-[0.85rem] font-medium text-[#07080f] will-change-transform"
                  initial={{ y: "100%" }}
                  animate={{ y: visible ? 0 : "100%" }}
                  transition={{
                    delay: i * ITEM_STAGGER,
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    mass: 0.6,
                  }}
                >
                  {service}
                </motion.div>
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
