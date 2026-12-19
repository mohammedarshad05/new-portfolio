import type { Env, PagesFunction } from "../../_lib/cf-types";
import { db } from "../../_lib/db";

type TelegramUpdate = {
  callback_query?: {
    id: string;
    data?: string;
    message?: {
      message_id: number;
      chat?: { id: number | string };
      text?: string;
    };
  };
};

async function telegramPost(token: string, method: string, payload: Record<string, unknown>) {
  await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => {});
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return new Response("Telegram not configured", { status: 200 });
  }

  // Optional webhook secret header verification
  if (
    env.TELEGRAM_WEBHOOK_SECRET &&
    request.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET
  ) {
    return new Response("Forbidden", { status: 403 });
  }

  const update = (await request.json().catch(() => ({}))) as TelegramUpdate;
  const cq = update.callback_query;
  if (!cq?.data || !cq.message?.chat?.id) {
    return Response.json({ ok: true });
  }

  const chatId = String(cq.message.chat.id);
  if (env.TELEGRAM_CHAT_ID && chatId !== String(env.TELEGRAM_CHAT_ID)) {
    return new Response("Forbidden", { status: 403 });
  }

  const [action, jobId] = cq.data.split(":");
  if (!jobId || (action !== "apply" && action !== "skip")) {
    return Response.json({ ok: true });
  }

  const supabase = db(env);
  const patch =
    action === "apply"
      ? { status: "applied", applied_at: new Date().toISOString() }
      : { status: "skipped" };

  const { error } = await supabase.from("jobs").update(patch).eq("id", jobId);

  const confirmText = error
    ? `Update failed: ${error.message}`
    : action === "apply"
      ? "✅ Marked as Applied"
      : "⏭️ Marked as Skipped";

  await telegramPost(token, "answerCallbackQuery", {
    callback_query_id: cq.id,
    text: confirmText,
  });

  if (!error) {
    await telegramPost(token, "editMessageReplyMarkup", {
      chat_id: chatId,
      message_id: cq.message.message_id,
      reply_markup: {
        inline_keyboard: [[{ text: confirmText, callback_data: "noop" }]],
      },
    });
  }

  return Response.json({ ok: true });
};
