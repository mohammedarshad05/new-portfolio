export interface Env {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  MONITOR_PASSWORD?: string;
  MONITOR_PASSWORD_HASH?: string;
  MONITOR_SESSION_SECRET?: string;
  GEMINI_API_KEY?: string;
  CRON_SECRET?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  TELEGRAM_WEBHOOK_SECRET?: string;
  ADZUNA_APP_ID?: string;
  ADZUNA_APP_KEY?: string;
  FINDWORK_API_KEY?: string;
  JOOBLE_API_KEY?: string;
}

export interface EventContext<E = Env> {
  request: Request;
  env: E;
  params: Record<string, string | string[]>;
  waitUntil(promise: Promise<unknown>): void;
  next(input?: Request | string, init?: RequestInit): Promise<Response>;
}

export type PagesFunction<E = Env> = (context: EventContext<E>) => Response | Promise<Response>;
