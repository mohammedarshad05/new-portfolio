"use client";

import { motion } from "framer-motion";
import { useTypewriter } from "./useTypewriter";
import { useCommandHistory } from "./useCommandHistory";
import { TerminalWindow } from "./TerminalWindow";
import { ServicesCard } from "./ServicesCard";
import { ProcessSteps } from "./ProcessSteps";
import { ContactCta } from "./ContactCta";
import { ThreeHangingTag } from "@/lib/components/HangingTag";
import { useInViewFade } from "@/lib/hooks/useInViewFade";

const HINT_TEXT = "Type 'help' to see available commands.";
const EASE = [0.16, 1, 0.3, 1] as const;
const QUICK_COMMANDS = ["about", "skills", "projects", "contact"];

export function Terminal() {
  const { input, setInput, history, terminalRef, handleKeydown, runCommand } =
    useCommandHistory();
  const { ref: terminalColRef, visible: terminalColVisible } = useInViewFade<HTMLDivElement>();
  const displayedHint = useTypewriter(terminalColRef, HINT_TEXT);

  return (
    <section
      id="terminal"
      className="px-[16px] py-[50px] min-[481px]:px-[24px] min-[1281px]:py-[100px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <ThreeHangingTag label="Let's build" />
        <h2 className="mt-[12px] text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.02em] text-[var(--text)]">
          Work with me<span className="accent-dot">.</span>
        </h2>

        <div className="mt-[48px] flex flex-col items-stretch gap-[40px] min-[901px]:flex-row min-[901px]:items-start">
          <ServicesCard />
          <motion.div
            ref={terminalColRef}
            className="min-w-0 flex-1"
            initial={{ y: 60, opacity: 0 }}
            animate={terminalColVisible ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <TerminalWindow
              history={history}
              input={input}
              onInputChange={setInput}
              onKeydown={handleKeydown}
              terminalRef={terminalRef}
              hint={displayedHint}
              hintDone={displayedHint.length === HINT_TEXT.length}
            />
            <div className="mt-[16px] flex flex-wrap items-center gap-[8px]">
              <span className="mono text-[0.8rem] text-[var(--text-muted)]">Try:</span>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  className="mono rounded-full border-[1.5px] border-dashed border-[rgba(7,8,15,0.35)] bg-white px-[14px] py-[6px] text-[0.8rem] text-[#07080f] transition-[background,border-color,transform] duration-200 hover:-translate-y-[2px] hover:border-[#07080f] hover:bg-[var(--card-orange)]"
                  onClick={() => runCommand(cmd)}
                >
                  {cmd}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        <ProcessSteps />
        <ContactCta />
      </div>
    </section>
  );
}
