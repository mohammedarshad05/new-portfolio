import type { Env } from "./cf-types";

export type MatchNotification = {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  url: string;
  kind: "job" | "freelance";
  budget?: string | null;
  score: number;
  reason: string;
  pitch?: string | null;
  contactEmail?: string | null;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Sends a Telegram alert with Open, Mark Applied, Skip buttons and a tailored pitch/proposal.
 */
export async function notifyTelegramMatches(
  env: Env,
  matches: MatchNotification[],
): Promise<{ sent: number; error?: string }> {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;
  if (!token || !chatId || matches.length === 0) {
    return { sent: 0 };
  }

  let sent = 0;
  let lastError: string | undefined;

  for (const job of matches.slice(0, 6)) {
    const isFreelance = job.kind === "freelance";
    const header = isFreelance
      ? `⚡ <b>New Freelance Project (${job.score}/100)</b>`
      : `🚀 <b>New Job Match (${job.score}/100)</b>`;

    const company = job.company ? ` @ <b>${escapeHtml(job.company)}</b>` : "";
    const metaLine = isFreelance
      ? job.budget
        ? `\n💰 ${escapeHtml(job.budget)}`
        : "\n💼 Remote Contract"
      : job.location
        ? `\n📍 ${escapeHtml(job.location)}`
        : "";
    const emailLine = job.contactEmail
      ? `\n✉️ <code>${escapeHtml(job.contactEmail)}</code>`
      : "";
    const pitchLabel = isFreelance ? "Client Proposal" : "Quick Pitch";
    const pitchBlock = job.pitch
      ? `\n\n📝 <b>${pitchLabel}:</b>\n<i>${escapeHtml(job.pitch)}</i>`
      : "";

    const text =
      [
        header,
        `<b>${escapeHtml(job.title)}</b>${company}${metaLine}${emailLine}`,
        "",
        `💡 ${escapeHtml(job.reason)}`,
      ].join("\n") + pitchBlock;

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
          reply_markup: {
            inline_keyboard: [
              [{ text: isFreelance ? "🔗 Open Project" : "🔗 Open Job", url: job.url }],
              [
                { text: "✅ Mark Applied", callback_data: `apply:${job.id}` },
                { text: "⏭️ Skip", callback_data: `skip:${job.id}` },
              ],
            ],
          },
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        lastError = `Telegram -> ${res.status}`;
      } else {
        sent++;
      }
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }

  return { sent, error: lastError };
}
