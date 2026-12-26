"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useContactForm } from "./useContactForm";
import { useInViewFade } from "@/lib/hooks/useInViewFade";

const EASE = [0.16, 1, 0.3, 1] as const;

const INPUT_CLASS =
  "bg-transparent border-[1.5px] border-dashed border-[rgba(7,8,15,0.35)] rounded-[8px] px-[16px] py-[12px] text-[var(--text)] font-[var(--font-display)] text-[16px] outline-none transition-[border-color] duration-200 resize-none focus:border-[var(--accent)] focus-visible:outline-none aria-[invalid=true]:border-[#f87171] placeholder:text-[var(--text-dim)] disabled:opacity-50 [&:-webkit-autofill]:[box-shadow:0_0_0_1000px_var(--bg)_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:var(--text)]";

export function ContactForm() {
  const {
    name,
    setName,
    email,
    setEmail,
    message,
    setMessage,
    status,
    toast,
    errors,
    clearError,
    handleSubmit,
  } = useContactForm();
  const { ref, visible } = useInViewFade<HTMLDivElement>();

  return (
    <motion.div
      ref={ref}
      className="relative mr-[14px] mb-[14px]"
      initial={{ y: 60, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <motion.div
        className="absolute inset-0 -z-[1] rounded-[20px] border border-[rgba(7,8,15,0.1)] bg-[var(--card-orange)]"
        initial={{ x: 0, y: 0 }}
        animate={{
          x: visible ? 14 : 0,
          y: visible ? 14 : 0,
          backgroundColor: toast?.type === "error" ? "#ef4444" : "#e8964f",
        }}
        transition={{
          x: { duration: 0.5, ease: EASE, delay: 0.7 },
          y: { duration: 0.5, ease: EASE, delay: 0.7 },
          backgroundColor: { duration: 0.3, ease: EASE },
        }}
      />
      <div className="relative rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white p-[36px]">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[20px]">
          <div className="flex flex-col gap-[8px]">
            <label
              htmlFor="name"
              className="text-[0.8rem] font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError("name");
              }}
              placeholder="Your name"
              required
              disabled={status === "sending"}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={INPUT_CLASS}
            />
            {errors.name && (
              <p className="text-[0.78rem] leading-[1.4] text-[#dc2626]" id="name-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[8px]">
            <label
              htmlFor="email"
              className="text-[0.8rem] font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
              placeholder="your@email.com"
              required
              disabled={status === "sending"}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={INPUT_CLASS}
            />
            {errors.email && (
              <p className="text-[0.78rem] leading-[1.4] text-[#dc2626]" id="email-error">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[8px]">
            <label
              htmlFor="message"
              className="text-[0.8rem] font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase"
            >
              Message
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearError("message");
              }}
              placeholder="Tell me about your project..."
              rows={5}
              required
              disabled={status === "sending"}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              className={INPUT_CLASS}
            />
            {errors.message && (
              <p className="text-[0.78rem] leading-[1.4] text-[#dc2626]" id="message-error">
                {errors.message}
              </p>
            )}
          </div>

          <span
            className={`group relative z-0 inline-block self-start ${
              status === "sending" ? "cursor-not-allowed" : "cursor-pointer"
            }`}
          >
            <span className="absolute inset-0 -z-[1] translate-x-[8px] translate-y-[8px] rounded-[6px] bg-[rgba(7,8,15,0.08)] transition-[background] duration-200 group-hover:bg-[#07080f]" />
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex w-fit cursor-pointer items-center justify-center gap-[8px] rounded-[6px] border-2 border-dashed border-[#07080f] bg-[var(--card-orange)] px-[28px] py-[12px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] text-white disabled:cursor-not-allowed"
            >
              {status === "sending" ? (
                "Sending..."
              ) : (
                <>
                  Get In Touch
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </span>
        </form>

        <AnimatePresence>
          {toast && toast.type === "success" && (
            <motion.div
              className="absolute right-[18px] -bottom-[14px] rounded-[8px] border-2 border-dashed border-[#07080f] bg-[#22c55e] px-[14px] py-[6px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] whitespace-nowrap text-white"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: -6 }}
              exit={{ opacity: 0, scale: 0, rotate: -6 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
